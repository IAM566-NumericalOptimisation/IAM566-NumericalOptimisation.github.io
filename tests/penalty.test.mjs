// Chapter 2, "Why Lasso sets parameters to zero": the exact minimizer of a least-squares
// loss over the 2-norm disc and the 1-norm diamond in lib/optimization/penalty.ts.
// Run: npm run test:math
import assert from "node:assert/strict";
import test from "node:test";
import { near, norm } from "../lib/optimization/linalg.ts";
import { FIGURE_DATA, L1_ZERO_RANGE, kktL1, kktL2, lossGrad, loss, lsSolution, minL1, minL2, norm1, quadOf } from "../lib/optimization/penalty.ts";

const close = (a, b, tol = 1e-9, msg) => assert.ok(near(a, b, tol, tol), msg ?? `${a} ≉ ${b}`);
const closeV = (u, v, tol = 1e-9) => u.forEach((x, i) => close(x, v[i], tol, `${u} ≉ ${v}`));
const q = quadOf(FIGURE_DATA);
const Bs = Array.from({ length: 60 }, (_, i) => 0.05 + 0.05 * i); // 0.05 … 3

// a small deterministic generator, so the random checks are reproducible
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (1664525 * s + 1013904223) >>> 0) / 2 ** 32);
}

test("figure data: Q = XᵀX = [[2,1],[1,2]], g = Xᵀy = (9/2, 3), α* = (2, 1/2), ℓ(α*) = 3/8", () => {
  closeV(q.Q.flat(), [2, 1, 1, 2]);
  closeV(q.g, [4.5, 3]);
  closeV(lsSolution(q), [2, 0.5]);
  closeV(lossGrad(q, [2, 0.5]), [0, 0]);
  close(loss(q, [2, 0.5]), 3 / 8);
  // ℓ agrees with ½‖y − Xα‖² directly
  for (const al of [[0, 0], [1, -1], [2.5, 0.3]]) {
    const r = FIGURE_DATA.X.map((row, i) => FIGURE_DATA.y[i] - row[0] * al[0] - row[1] * al[1]);
    close(loss(q, al), 0.5 * r.reduce((s, v) => s + v * v, 0));
  }
});

test("2-norm: KKT (Q+μI)α = g, μ ≥ 0, μ(B − ‖α‖₂) = 0, and the boundary is active iff α* lies outside", () => {
  const out = norm(lsSolution(q));
  for (const B of Bs) {
    const s = minL2(q, B);
    const k = kktL2(q, B, s);
    assert.ok(k.stationarity < 1e-9, `stationarity ${k.stationarity} at B=${B}`);
    assert.ok(k.feasible && k.dual);
    assert.ok(k.complementarity < 1e-9);
    if (B < out) {
      close(norm(s.alpha), B, 1e-9);
      assert.ok(s.mu > 0);
      // Ridge never gives an exact zero for these data
      assert.ok(s.alpha[0] > 0 && s.alpha[1] > 0);
    } else closeV(s.alpha, lsSolution(q));
  }
});

test("1-norm: KKT 0 ∈ ∇ℓ(α) + μ∂‖α‖₁ with μ ≥ 0 and complementarity, boundary active iff ‖α*‖₁ > B", () => {
  const out = norm1(lsSolution(q));
  for (const B of Bs) {
    const s = minL1(q, B);
    const k = kktL1(q, B, s);
    assert.ok(k.stationarity < 1e-9, `stationarity ${k.stationarity} at B=${B}`);
    assert.ok(k.feasible && k.dual);
    assert.ok(k.complementarity < 1e-9);
    if (B < out) {
      close(norm1(s.alpha), B, 1e-9);
      assert.ok(s.mu > 0);
    } else closeV(s.alpha, lsSolution(q));
  }
});

test("1-norm: the solution is exactly (B, 0) for 0 < B ≤ 3/2 and has b > 0 for 3/2 < B < 5/2", () => {
  for (const B of Bs) {
    const s = minL1(q, B);
    if (B > L1_ZERO_RANGE[0] && B <= L1_ZERO_RANGE[1]) {
      assert.equal(s.alpha[1], 0, `b should be exactly 0 at B=${B}`);
      close(s.alpha[0], B);
      // by hand, ∇ℓ(B,0) = (2B − 9/2, B − 3), μ = 9/2 − 2B, and |B − 3| ≤ μ iff B ≤ 3/2
      close(s.mu, 4.5 - 2 * B);
    } else if (B > 1.5 + 1e-9 && B < 2.5) {
      // on the edge a + b = B, minimizing over that edge gives b = (B − 3/2)/2, a = (B + 3/2)/2
      assert.ok(s.alpha[1] > 0);
      closeV(s.alpha, [(B + 1.5) / 2, (B - 1.5) / 2], 1e-9);
    }
  }
});

test("both solutions beat many random feasible points", () => {
  const r = rng(566);
  for (const B of [0.3, 1, 1.5, 1.8, 2.2, 3]) {
    const s1 = minL1(q, B);
    const s2 = minL2(q, B);
    for (let i = 0; i < 4000; i++) {
      const p = [(2 * r() - 1) * B, (2 * r() - 1) * B];
      if (norm1(p) <= B) assert.ok(loss(q, s1.alpha) <= loss(q, p) + 1e-12);
      if (norm(p) <= B) assert.ok(loss(q, s2.alpha) <= loss(q, p) + 1e-12);
    }
    // and points on the boundaries, where the constrained minimizers live
    for (let i = 0; i < 2000; i++) {
      const th = 2 * Math.PI * r();
      const c = [B * Math.cos(th), B * Math.sin(th)];
      assert.ok(loss(q, s2.alpha) <= loss(q, c) + 1e-12);
      const d = [c[0] / norm1(c) * B, c[1] / norm1(c) * B];
      assert.ok(loss(q, s1.alpha) <= loss(q, d) + 1e-12);
    }
  }
});
