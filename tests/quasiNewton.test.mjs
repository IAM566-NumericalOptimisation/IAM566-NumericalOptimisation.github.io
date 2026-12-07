// Chapter 13, the SR1, DFP and BFGS updates in the chapter's letters (H approximates the
// Hessian, B = H^{-1} the inverse Hessian, δ the step, γ the gradient change), checked
// against lib/optimization/quasiNewton.ts. Fixtures are the chapter's worked examples.
// Run: npm run test:math
import assert from "node:assert/strict";
import test from "node:test";
import { definiteness, dot, eigSym, mul, near, rotatedDiag } from "../lib/optimization/linalg.ts";
import {
  I2, RANK2_EXAMPLE, SR1_COUNTER, SR1_EXAMPLE, bfgsB, bfgsBProduct, bfgsH, dfpB, dfpH, gammaPath, inv2, inverseSecantResidual,
  levelSet, matmul, secantResidual, sr1B, sr1Denominator, sr1H, update,
} from "../lib/optimization/quasiNewton.ts";

const close = (a, b, tol = 1e-10, msg) => assert.ok(near(a, b, tol, tol), msg ?? `${a} ≉ ${b}`);
const closeM = (A, B, tol = 1e-10) => A.forEach((r, i) => r.forEach((x, j) => close(x, B[i][j], tol, `${JSON.stringify(A)} ≉ ${JSON.stringify(B)}`)));
const sym = (A, tol = 1e-12) => close(A[0][1], A[1][0], tol, `not symmetric ${JSON.stringify(A)}`);

// a deterministic family of test data: SPD B_k, and pairs (δ, γ) in all directions
const SPD = [I2, rotatedDiag(0.5, 3, 0.4), rotatedDiag(2, 9, -1.1), [[2, 1], [1, 1]]];
const PAIRS = [];
for (let i = 0; i < 12; i++)
  for (let j = 0; j < 12; j++) {
    const a = (2 * Math.PI * i) / 12 + 0.1;
    const b = (2 * Math.PI * j) / 12 + 0.37;
    PAIRS.push([[1.3 * Math.cos(a), 1.3 * Math.sin(a)], [0.8 * Math.cos(b) + 0.2, 1.7 * Math.sin(b)]]);
  }

test("every update is symmetric and satisfies its secant condition", () => {
  let checked = 0;
  for (const B of SPD)
    for (const [d, g] of PAIRS) {
      if (Math.abs(dot(d, g)) < 1e-3) continue;
      for (const m of ["SR1", "DFP", "BFGS"]) {
        const { B: B1, H: H1 } = update(m, B, d, g);
        if (B1) {
          sym(B1);
          assert.ok(inverseSecantResidual(B1, d, g) < 1e-9, `${m}: B_{k+1}γ ≠ δ`);
          checked++;
        }
        if (H1) {
          sym(H1);
          assert.ok(secantResidual(H1, d, g) < 1e-9, `${m}: H_{k+1}δ ≠ γ`);
        }
      }
    }
  assert.ok(checked > 1000);
});

test("BFGS and DFP keep positive definiteness when γᵀδ > 0, and can lose it when γᵀδ < 0", () => {
  let pd = 0;
  for (const B of SPD)
    for (const [d, g] of PAIRS) {
      if (!(dot(d, g) > 1e-3)) continue;
      for (const M of [bfgsB(B, d, g), bfgsH(inv2(B), d, g), dfpB(B, d, g), dfpH(inv2(B), d, g)]) {
        assert.equal(definiteness(M), "positive definite");
        pd++;
      }
    }
  assert.ok(pd > 500);
  // γᵀδ < 0: then no SPD matrix satisfies the secant condition, and indeed BFGS is not PD
  for (const [d, g] of PAIRS) if (dot(d, g) < -1e-3) assert.notEqual(definiteness(bfgsB(I2, d, g)), "positive definite");
});

test("the BFGS product form equals the expanded inverse update", () => {
  for (const B of SPD) for (const [d, g] of PAIRS) if (Math.abs(dot(d, g)) > 1e-3) closeM(bfgsBProduct(B, d, g), bfgsB(B, d, g), 1e-9);
});

test("the chapter's SR1 counterexample has γᵀδ = 2 > 0 and an indefinite B_{k+1}", () => {
  const { delta, gamma } = SR1_COUNTER;
  close(dot(gamma, delta), 2);
  close(sr1Denominator(I2, delta, gamma), -3);
  const B1 = sr1B(I2, delta, gamma);
  closeM(B1, [[2 / 3, 2 / 3], [2 / 3, -1 / 3]]);
  close(B1[0][0] * B1[1][1] - B1[0][1] ** 2, -2 / 3);
  assert.equal(definiteness(B1), "indefinite");
  assert.ok(inverseSecantResidual(B1, delta, gamma) < 1e-12);
  // the data come from the convex quadratic with Q = [[1/2, 1], [1, 4]]
  const Q = [[0.5, 1], [1, 4]];
  assert.equal(definiteness(Q), "positive definite");
  close(mul(Q, delta)[0], gamma[0]);
  close(mul(Q, delta)[1], gamma[1]);
  // BFGS on the same data stays positive definite
  assert.equal(definiteness(bfgsB(I2, delta, gamma)), "positive definite");
});

test("the SR1 denominator vanishes on the circle the figure draws, and SR1 is then undefined", () => {
  // with B_k = I and δ = (2, 0): (δ − γ)ᵀγ = 1 − (γ₁ − 1)² − γ₂²
  const d = [2, 0];
  for (const g of [[0.3, -1.7], [1.4, 0.2], [-0.5, 2], gammaPath(1.234)]) close(sr1Denominator(I2, d, g), 1 - (g[0] - 1) ** 2 - g[1] ** 2);
  assert.equal(sr1B(I2, d, [1, 1]), null);
  assert.equal(sr1B(I2, d, [1 + Math.cos(0.7), Math.sin(0.7)]), null);
  // δ = Bγ already: no correction
  assert.deepEqual(sr1B(I2, [1, 2], [1, 2]), I2);
  // inside the disc the denominator is positive and SR1 keeps positive definiteness
  assert.equal(definiteness(sr1B(I2, d, [1.2, 0.3])), "positive definite");
  // the figure's path starts at the counterexample
  close(gammaPath(Math.PI / 2)[0], 1);
  close(gammaPath(Math.PI / 2)[1], 2);
});

test("the chapter's SR1 example, and the B and H forms of SR1 are inverses", () => {
  const { delta, gamma } = SR1_EXAMPLE;
  const B1 = sr1B(I2, delta, gamma);
  const H1 = sr1H(I2, delta, gamma);
  closeM(B1, [[7 / 8, -1 / 4], [-1 / 4, 1 / 2]]);
  closeM(H1, [[4 / 3, 2 / 3], [2 / 3, 7 / 3]]);
  closeM(matmul(B1, H1), I2);
  for (const B of SPD)
    for (const [d, g] of PAIRS) {
      const { B: Bn, H: Hn } = update("SR1", B, d, g);
      if (Bn && Hn && Math.abs(sr1Denominator(B, d, g)) > 1e-2) closeM(matmul(Bn, Hn), I2, 1e-7);
    }
});

test("the chapter's rank two example: the letter swap changes the method, the inverse keeps it", () => {
  const { delta, gamma } = RANK2_EXAMPLE;
  const Bd = dfpB(I2, delta, gamma);
  const Hb = bfgsH(I2, delta, gamma);
  const Bb = bfgsB(I2, delta, gamma);
  const Hd = dfpH(I2, delta, gamma);
  closeM(Bd, [[3 / 2, 1 / 2], [1 / 2, 1 / 2]]);
  closeM(Hb, [[1, -1], [-1, 2]]);
  closeM(Bb, [[2, 1], [1, 1]]);
  closeM(Hd, [[1, -1], [-1, 3]]);
  closeM(matmul(Bd, Hb), [[1, -1 / 2], [0, 1 / 2]]);
  closeM(matmul(Bb, Hb), I2);
  closeM(matmul(Bd, Hd), I2);
});

test("Sherman–Morrison–Woodbury: B^BFGS_{k+1} H^BFGS_{k+1} = I and likewise for DFP whenever B_k = H_k^{-1}", () => {
  let n = 0;
  for (const B of SPD)
    for (const [d, g] of PAIRS) {
      if (Math.abs(dot(d, g)) < 1e-2) continue;
      for (const m of ["BFGS", "DFP"]) {
        const { B: Bn, H: Hn } = update(m, B, d, g);
        closeM(matmul(Bn, Hn), I2, 1e-7);
        closeM(inv2(Bn), Hn, 1e-6);
        n++;
      }
    }
  assert.ok(n > 500);
});

test("BFGS with exact line search reproduces the chapter's run, B_2 = Q^{-1}", () => {
  const B1 = bfgsB(I2, [-1, 0], [-2, 2]);
  closeM(B1, [[3 / 2, 1], [1, 1]]);
  const B2 = bfgsB(B1, [-1, -1], [0, -2]);
  closeM(B2, [[1, 1 / 2], [1 / 2, 1 / 2]]);
  closeM(B2, inv2([[2, -2], [-2, 4]]));
});

test("levelSet traces {z : zᵀMz = 1} as an ellipse or a hyperbola", () => {
  const cases = [
    [I2, "ellipse"],
    [rotatedDiag(0.5, 3, 0.4), "ellipse"],
    [sr1B(I2, SR1_COUNTER.delta, SR1_COUNTER.gamma), "hyperbola"],
    [[[1, 0], [0, 0]], "parallel lines"],
    [[[-1, 0], [0, -2]], "empty"],
  ];
  for (const [M, kind] of cases) {
    const c = levelSet(M);
    assert.equal(c.kind, kind);
    for (const p of c.pieces)
      for (let i = 0; i <= 20; i++) {
        const t = p.domain[0] + ((p.domain[1] - p.domain[0]) * i) / 20;
        const z = p.xy(t);
        close(dot(z, mul(M, z)), 1, 1e-8);
      }
  }
  // the hyperbola reaches the edge of the view
  const h = levelSet(sr1B(I2, SR1_COUNTER.delta, SR1_COUNTER.gamma), 8);
  const far = h.pieces[0].xy(h.pieces[0].domain[1]);
  assert.ok(Math.hypot(...far) >= 8);
  // and the eigenvalues used are those of B_{k+1}
  const [l1, l2] = eigSym(sr1B(I2, SR1_COUNTER.delta, SR1_COUNTER.gamma)).values;
  close(l1 + l2, 1 / 3);
  close(l1 * l2, -2 / 3);
});
