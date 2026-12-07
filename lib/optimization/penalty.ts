// Chapter 2, "Why Lasso sets parameters to zero". Two parameters α = (a, b) and
// the constrained form
//
//   minimize ℓ(α) = ½‖y − Xα‖²  subject to ‖α‖ ≤ B,
//
// with the 2-norm (Ridge picture, a disc) or the 1-norm (Lasso picture, a diamond).
// Writing Q = XᵀX and g = Xᵀy, ℓ(α) = ½αᵀQα − gᵀα + ½yᵀy.
// No React here. tests/penalty.test.mjs checks it.

import { add, dot, mul, norm, quadForm, scale, solve, sub, type M2, type V2 } from "./linalg.ts";
import { solveTR } from "./trustRegion.ts";

export type LSQ = { X: [number, number][]; y: number[] };
export type Quad2 = { Q: M2; g: V2; c: number }; // ℓ(α) = ½αᵀQα − gᵀα + c

/**
 * The figure's data, an additional example (not from the lecture):
 * X has rows (1, 0), (1, 1), (0, 1) and y = (5/2, 2, 1). Then Q = [[2, 1], [1, 2]],
 * g = (9/2, 3), the least-squares solution is α* = (2, 1/2) and ℓ(α*) = 3/8.
 * Under ‖α‖₁ ≤ B the solution is (B, 0) for 0 < B ≤ 3/2.
 */
export const FIGURE_DATA: LSQ = {
  X: [
    [1, 0],
    [1, 1],
    [0, 1],
  ],
  y: [2.5, 2, 1],
};
/** The B range on which the 1-norm solution for FIGURE_DATA is exactly (B, 0). */
export const L1_ZERO_RANGE: V2 = [0, 1.5];

export function quadOf({ X, y }: LSQ): Quad2 {
  const Q: M2 = [
    [0, 0],
    [0, 0],
  ];
  const g: V2 = [0, 0];
  let c = 0;
  X.forEach((r, i) => {
    for (let j = 0; j < 2; j++) {
      g[j] += r[j] * y[i];
      for (let k = 0; k < 2; k++) Q[j][k] += r[j] * r[k];
    }
    c += 0.5 * y[i] * y[i];
  });
  return { Q, g, c };
}

export const loss = (q: Quad2, al: V2) => 0.5 * quadForm(q.Q, al) - dot(q.g, al) + q.c;
export const lossGrad = (q: Quad2, al: V2): V2 => sub(mul(q.Q, al), q.g);
/** The unconstrained minimizer, solving the normal equations Qα = g (Q assumed positive definite). */
export const lsSolution = (q: Quad2): V2 => solve(q.Q, q.g)!;

export const norm1 = (v: V2) => Math.abs(v[0]) + Math.abs(v[1]);

export type Constrained = { alpha: V2; mu: number; boundary: boolean };

/**
 * Exact minimizer over the disc ‖α‖₂ ≤ B. This is the trust-region subproblem with
 * gradient −g and Hessian Q, so the solution satisfies (Q + μI)α = g, μ ≥ 0, μ(B − ‖α‖₂) = 0.
 */
export function minL2(q: Quad2, B: number): Constrained {
  const s = solveTR(scale(-1, q.g), q.Q, B);
  return { alpha: s.p, mu: s.lambda, boundary: s.boundary };
}

/** Minimizer of the convex quadratic along the segment from u to v. */
function onSegment(q: Quad2, u: V2, v: V2): V2 {
  const d = sub(v, u);
  const curv = quadForm(q.Q, d);
  const slope = dot(lossGrad(q, u), d);
  const tau = curv > 0 ? Math.min(1, Math.max(0, -slope / curv)) : slope < 0 ? 1 : 0;
  return add(u, scale(tau, d));
}

/**
 * Exact minimizer over the diamond |a| + |b| ≤ B. Inside when the least-squares
 * solution is feasible; otherwise the best point of the four edges (each a 1D
 * convex quadratic, clamped to its segment, so the vertices are included).
 * The multiplier μ ≥ 0 satisfies −∇ℓ(α) ∈ μ ∂‖α‖₁.
 */
export function minL1(q: Quad2, B: number): Constrained {
  const star = lsSolution(q);
  if (norm1(star) <= B) return { alpha: star, mu: 0, boundary: false };
  const V: V2[] = [
    [B, 0],
    [0, B],
    [-B, 0],
    [0, -B],
  ];
  let best: V2 = V[0];
  let bestVal = Infinity;
  for (let i = 0; i < 4; i++) {
    const p = onSegment(q, V[i], V[(i + 1) % 4]);
    const val = loss(q, p);
    if (val < bestVal) {
      bestVal = val;
      best = p;
    }
  }
  // snap round-off to exact zeros, so a vertex reports an exact zero coefficient
  const tol = 1e-12 * Math.max(1, B);
  best = best.map((x) => (Math.abs(x) <= tol ? 0 : x)) as V2;
  const gr = lossGrad(q, best);
  // on the boundary some α_i ≠ 0, and there −∂ℓ/∂α_i = μ sign(α_i)
  const i = best[0] !== 0 ? 0 : 1;
  const mu = -gr[i] * Math.sign(best[i]);
  return { alpha: best, mu, boundary: true };
}

/** KKT residuals for the 2-norm problem. */
export function kktL2(q: Quad2, B: number, s: Constrained) {
  const r = add(lossGrad(q, s.alpha), scale(s.mu, s.alpha));
  return { stationarity: norm(r), feasible: norm(s.alpha) <= B * (1 + 1e-9), complementarity: Math.abs(s.mu * (B - norm(s.alpha))), dual: s.mu >= 0 };
}

/**
 * KKT residuals for the 1-norm problem: 0 ∈ ∇ℓ(α) + μ ∂‖α‖₁, where the
 * subdifferential is sign(α_i) for α_i ≠ 0 and [−1, 1] for α_i = 0.
 */
export function kktL1(q: Quad2, B: number, s: Constrained) {
  const gr = lossGrad(q, s.alpha);
  let stationarity = 0;
  for (let i = 0; i < 2; i++) {
    const a = s.alpha[i];
    const res = a !== 0 ? Math.abs(gr[i] + s.mu * Math.sign(a)) : Math.max(0, Math.abs(gr[i]) - s.mu);
    stationarity = Math.max(stationarity, res);
  }
  return { stationarity, feasible: norm1(s.alpha) <= B * (1 + 1e-9), complementarity: Math.abs(s.mu * (B - norm1(s.alpha))), dual: s.mu >= 0 };
}
