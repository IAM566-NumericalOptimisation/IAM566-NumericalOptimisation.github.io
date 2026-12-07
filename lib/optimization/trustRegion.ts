// Chapter 11. The trust-region subproblem in the plane, solved exactly, and the
// ratio test with the lecture's update rule.
//
//   minimize m(p) = gᵀp + ½ pᵀHp  subject to ‖p‖ ≤ Δ.
//
// p* is a global minimizer iff there is λ ≥ 0 with (H + λI)p* = −g,
// λ(Δ − ‖p*‖) = 0 and H + λI positive semidefinite.

import { add, dot, eigSym, mul, norm, quadForm, scale, shift, type M2, type V2 } from "./linalg.ts";

export type TRSolution = { p: V2; lambda: number; boundary: boolean; hard: boolean };

export const model = (g: V2, H: M2, p: V2) => dot(g, p) + 0.5 * quadForm(H, p);

export function solveTR(g: V2, H: M2, delta: number, tol = 1e-12): TRSolution {
  const { values: [l1, l2], vectors: [q1, q2] } = eigSym(H);
  const a1 = dot(q1, g);
  const a2 = dot(q2, g);
  // p(λ) = −Σ a_i/(λ_i + λ) q_i, defined for λ > −λ1
  const p = (lam: number): V2 => add(scale(-a1 / (l1 + lam), q1), scale(-a2 / (l2 + lam), q2));
  const lo = Math.max(0, -l1);

  // interior solution: H positive definite and the Newton step fits
  if (l1 > tol) {
    const pn = p(0);
    if (norm(pn) <= delta) return { p: pn, lambda: 0, boundary: false, hard: false };
  }

  const gScale = Math.max(1, norm(g));
  // hard case: g has (almost) no component along q1 and the remaining step is short
  if (Math.abs(a1) <= 1e-10 * gScale && l1 <= tol) {
    const rest: V2 = Math.abs(l2 + lo) > tol ? scale(-a2 / (l2 + lo), q2) : [0, 0];
    const r = norm(rest);
    if (r <= delta) {
      const tau = Math.sqrt(Math.max(0, delta * delta - r * r));
      // either sign of τ gives the same model value; pick the one with gᵀ(τq1) ≤ 0
      const s = dot(g, q1) > 0 ? -1 : 1;
      return { p: add(rest, scale(s * tau, q1)), lambda: lo, boundary: true, hard: true };
    }
  }

  // boundary solution: ‖p(λ)‖ = Δ, with ‖p(λ)‖ strictly decreasing on (lo, ∞)
  let a = lo;
  let b = lo + norm(g) / delta + Math.abs(l1) + Math.abs(l2) + 1;
  for (let k = 0; k < 200; k++) {
    const m = (a + b) / 2;
    const n = norm(p(m));
    if (n > delta) a = m;
    else b = m;
  }
  const lam = (a + b) / 2;
  return { p: p(lam), lambda: lam, boundary: true, hard: false };
}

/** The optimality conditions, as residuals and booleans, for a candidate (p, λ). */
export function trChecks(g: V2, H: M2, delta: number, s: TRSolution, tol = 1e-7) {
  const r = add(mul(shift(H, s.lambda), s.p), g);
  const shifted = eigSym(shift(H, s.lambda)).values[0];
  return {
    stationarity: norm(r),
    feasible: norm(s.p) <= delta * (1 + tol),
    dualFeasible: s.lambda >= -tol,
    complementarity: Math.abs(s.lambda * (delta - norm(s.p))),
    psd: shifted >= -tol,
    minEigShifted: shifted,
  };
}

export type Problem = { f: (x: V2) => number; g: (x: V2) => V2; H: (x: V2) => M2 };
export type RatioRule = { rl: number; ru: number; shrink: number; grow: number };
/** The lecture's rule: reject and halve when r ≤ ¼, accept when r > ¼, double when r ≥ ¾ on the boundary. */
export const LECTURE_RULE: RatioRule = { rl: 0.25, ru: 0.75, shrink: 0.5, grow: 2 };

export type TRIteration = {
  x: V2;
  delta: number;
  p: V2;
  lambda: number;
  pred: number; // m(0) − m(p) = −m(p)
  ared: number; // f(x) − f(x + p)
  r: number; // ared / pred
  accepted: boolean;
  next: V2; // x_{k+1}
  nextDelta: number;
  boundary: boolean;
  converged: boolean; // ‖∇f(x)‖ ≤ 10⁻⁶: no step is taken, since below that pred and ared are at round-off level
};

/** One iteration. A rejected trial leaves x unchanged. */
export function trIterate(P: Problem, x: V2, delta: number, rule: RatioRule = LECTURE_RULE, gtol = 1e-6): TRIteration {
  const g = P.g(x);
  if (norm(g) <= gtol) return { x, delta, p: [0, 0], lambda: 0, pred: 0, ared: 0, r: NaN, accepted: false, next: x, nextDelta: delta, boundary: false, converged: true };
  const H = P.H(x);
  const s = solveTR(g, H, delta);
  const pred = -model(g, H, s.p);
  const ared = P.f(x) - P.f(add(x, s.p));
  const r = pred > 0 ? ared / pred : NaN;
  const onBoundary = Math.abs(norm(s.p) - delta) <= 1e-9 * Math.max(1, delta);
  let accepted = false;
  let nextDelta = delta;
  if (!(r > rule.rl)) nextDelta = rule.shrink * delta;
  else {
    accepted = true;
    if (r >= rule.ru && onBoundary) nextDelta = rule.grow * delta;
  }
  return { x, delta, p: s.p, lambda: s.lambda, pred, ared, r, accepted, next: accepted ? add(x, s.p) : x, nextDelta, boundary: onBoundary, converged: false };
}

/**
 * The figure's function, an additional example built from the lecture's
 * one-variable f(x) = ¼x⁴ − ½x²: f(x1, x2) = ¼x1⁴ − ½x1² + (x2 − ½x1)².
 * det H = 6x1² − 2, so the Hessian is indefinite for x1² < 1/3. The stationary
 * points are the saddle (0, 0) and the minimizers (1, ½) and (−1, −½).
 */
export const DOUBLE_WELL: Problem = {
  f: ([x, y]) => x ** 4 / 4 - x ** 2 / 2 + (y - x / 2) ** 2,
  g: ([x, y]) => [x ** 3 - x - (y - x / 2), 2 * (y - x / 2)],
  H: ([x]) => [
    [3 * x * x - 1 + 0.5, -1],
    [-1, 2],
  ],
};
