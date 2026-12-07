// Second-order conditions at a stationary point (StationaryClassifier), checked against
// lib/optimization/stationary.ts. The last preset is the chapter's counterexample.
// Run: npm run test:math
import assert from "node:assert/strict";
import test from "node:test";
import { definiteness, near } from "../lib/optimization/linalg.ts";
import {
  BOWL,
  CAP,
  PARABOLAS,
  QUARTIC_MIN,
  QUARTIC_SADDLE,
  SADDLE,
  STATIONARY_PRESETS,
  curvatureAlong,
  section,
  secondOrderVerdict,
  verdictAtZero,
} from "../lib/optimization/stationary.ts";

const close = (a, b, tol = 1e-9, msg) => assert.ok(near(a, b, tol, tol), msg ?? `${a} ≉ ${b}`);
const POINTS = [
  [0, 0],
  [0.3, -0.7],
  [-1.1, 0.4],
  [0.8, 1.2],
];
const dirs = Array.from({ length: 720 }, (_, k) => [Math.cos((2 * Math.PI * k) / 720), Math.sin((2 * Math.PI * k) / 720)]);

test("every preset is stationary at 0 with f(0) = 0", () => {
  for (const p of STATIONARY_PRESETS) {
    assert.deepEqual(p.grad([0, 0]).map(Math.abs), [0, 0], p.id);
    close(p.f([0, 0]), 0);
  }
});

test("gradients and Hessians match central finite differences", () => {
  const h = 1e-5;
  for (const p of STATIONARY_PRESETS)
    for (const [a, b] of POINTS) {
      const g = p.grad([a, b]);
      close(g[0], (p.f([a + h, b]) - p.f([a - h, b])) / (2 * h), 1e-6, `${p.id} ∂1f at ${a},${b}`);
      close(g[1], (p.f([a, b + h]) - p.f([a, b - h])) / (2 * h), 1e-6, `${p.id} ∂2f at ${a},${b}`);
      const H = p.hess([a, b]);
      // second differences of f itself, not of the analytic gradient
      const k = 1e-4;
      const fxx = (p.f([a + k, b]) - 2 * p.f([a, b]) + p.f([a - k, b])) / (k * k);
      const fyy = (p.f([a, b + k]) - 2 * p.f([a, b]) + p.f([a, b - k])) / (k * k);
      const fxy = (p.f([a + k, b + k]) - p.f([a + k, b - k]) - p.f([a - k, b + k]) + p.f([a - k, b - k])) / (4 * k * k);
      close(H[0][0], fxx, 1e-4, `${p.id} H11`);
      close(H[1][1], fyy, 1e-4, `${p.id} H22`);
      close(H[0][1], fxy, 1e-4, `${p.id} H12`);
      close(H[0][1], H[1][0]);
    }
});

test("the second-order test gives the chapter's verdict for each preset", () => {
  const expect = {
    bowl: ["SOSC holds", "strict local minimizer", "positive definite"],
    cap: ["SONC fails", "strict local maximizer", "negative definite"],
    saddle: ["SONC fails", "saddle point", "indefinite"],
    quarticMin: ["SONC holds, inconclusive", "no verdict", "positive semidefinite"],
    quarticSaddle: ["SONC holds, inconclusive", "no verdict", "positive semidefinite"],
    parabolas: ["SONC holds, inconclusive", "no verdict", "positive semidefinite"],
  };
  for (const p of STATIONARY_PRESETS) {
    const v = verdictAtZero(p);
    assert.equal(v.kind, expect[p.id][0], p.id);
    assert.equal(v.conclusion, expect[p.id][1], p.id);
    assert.equal(definiteness(p.hess([0, 0])), expect[p.id][2], p.id);
  }
  assert.equal(secondOrderVerdict([0.1, 0], [[2, 0], [0, 2]]).kind, "not stationary");
  assert.equal(secondOrderVerdict([0, 0], [[0, 0], [0, -1]]).conclusion, "not a minimizer, maximizer undecided");
});

test("when the test gives a verdict, the verdict agrees with the true behaviour", () => {
  for (const p of STATIONARY_PRESETS) {
    const v = verdictAtZero(p);
    if (v.kind === "SOSC holds") assert.equal(p.truth, "strict local minimizer");
    if (v.conclusion === "strict local maximizer") assert.equal(p.truth, "strict local maximizer");
    if (v.conclusion === "saddle point") assert.equal(p.truth, "neither");
  }
});

test("the stored true behaviour holds near 0", () => {
  for (const p of STATIONARY_PRESETS)
    for (const r of [1e-3, 1e-2, 0.1, 0.4])
      for (const d of dirs.filter((_, k) => k % 8 === 0)) {
        const v = p.f([r * d[0], r * d[1]]);
        if (p.truth === "strict local minimizer") assert.ok(v > 0, `${p.id} f=${v}`);
        if (p.truth === "strict local maximizer") assert.ok(v < 0, `${p.id} f=${v}`);
      }
  for (const p of STATIONARY_PRESETS.filter((q) => q.truth === "neither"))
    for (const s of [1e-3, -1e-3, 1e-2, 0.1, -0.3]) {
      assert.ok(p.f(p.descent(s)) < 0, `${p.id} descent curve at ${s}`);
      assert.ok(p.f([0, s]) > 0 || p.f([s, 0]) > 0, `${p.id} no higher point at ${s}`);
    }
});

test("a positive semidefinite Hessian alone does not decide: x1²+x2⁴ and x1²−x2⁴ share H(0) but differ", () => {
  const [A, B] = [QUARTIC_MIN.hess([0, 0]), QUARTIC_SADDLE.hess([0, 0])];
  for (const i of [0, 1]) for (const j of [0, 1]) close(A[i][j], B[i][j]); // equal up to the sign of zero
  assert.equal(QUARTIC_MIN.truth, "strict local minimizer");
  assert.equal(QUARTIC_SADDLE.truth, "neither");
  // x1² − x2⁴ along d = (0,1): zero curvature, yet f strictly decreases away from 0
  const d = [0, 1];
  close(curvatureAlong(QUARTIC_SADDLE, d), 0);
  for (const t of [1e-3, -1e-3, 0.2, -0.5]) {
    assert.ok(section(QUARTIC_SADDLE, d, t) < 0);
    close(section(QUARTIC_SADDLE, d, t), -(t ** 4));
  }
  // the quadratic model ½t²dᵀHd is 0 along d for both, so it cannot see the difference
  close(curvatureAlong(QUARTIC_MIN, d), 0);
  for (const t of [1e-3, 0.5]) assert.ok(section(QUARTIC_MIN, d, t) > 0);
});

test("the chapter's (x2−x1²)(x2−2x1²) has a strict minimum at t=0 on every line through 0", () => {
  close(PARABOLAS.f([0.7, -0.4]), (-0.4 - 0.49) * (-0.4 - 0.98));
  for (const d of dirs) for (const t of [1e-4, -1e-4]) assert.ok(section(PARABOLAS, d, t) > 0, `line ${d} t=${t}`);
  // yet it is negative on the parabola x2 = 3/2 x1², as −x1⁴/4
  for (const s of [0.01, 0.2, -0.5]) close(PARABOLAS.f(PARABOLAS.descent(s)), -(s ** 4) / 4);
});

test("curvature along d equals φ''(0) and the definite cases match their eigenvalues", () => {
  for (const p of [BOWL, CAP, SADDLE])
    for (const d of dirs.filter((_, k) => k % 30 === 0)) {
      const k = 1e-4;
      const phi2 = (section(p, d, k) - 2 * section(p, d, 0) + section(p, d, -k)) / (k * k);
      close(curvatureAlong(p, d), phi2, 1e-5);
      const [l1, l2] = verdictAtZero(p).values;
      assert.ok(curvatureAlong(p, d) >= l1 - 1e-12 && curvatureAlong(p, d) <= l2 + 1e-12);
    }
});
