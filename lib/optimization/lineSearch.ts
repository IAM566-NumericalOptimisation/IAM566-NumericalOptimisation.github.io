// Chapter 9. The step-length conditions as independent predicates on φ(α) = f(x + αp),
// in the lecture's notation with 0 < µ < η < 1 and the lines φ_µ(α) = φ(0) + µαφ'(0),
// φ_η(α) = φ(0) + ηαφ'(0).
//   Armijo         φ(α) ≤ φ_µ(α)
//   Goldstein      φ_η(α) ≤ φ(α) ≤ φ_µ(α)
//   Wolfe          Armijo and φ'(α) ≥ ηφ'(0)
//   two-sided Wolfe  Armijo and |φ'(α)| ≤ η|φ'(0)|  (strong Wolfe in Nocedal and Wright)

import { intervalsWhere } from "../convex/levels.ts";

export type Line = { phi: (a: number) => number; dphi: (a: number) => number };
export type Params = { mu: number; eta: number };

/**
 * The figure's line, φ(α) = f(x0 + αp) for f(x) = x⁴/4 − x at x0 = 0 with
 * p = −f'(0) = 1. So φ(α) = α⁴/4 − α, φ(0) = 0, φ'(0) = −1 and the exact
 * minimizer along the line is α = 1.
 */
export const QUARTIC: Line = { phi: (a) => a ** 4 / 4 - a, dphi: (a) => a ** 3 - 1 };

export type Verdict = {
  decrease: boolean; // φ(α) < φ(0)
  armijo: boolean;
  goldstein: boolean;
  curvature: boolean; // φ'(α) ≥ ηφ'(0) on its own
  wolfe: boolean;
  twoSided: boolean;
};

/** Each condition is tested on its own, with the same α, φ and φ'. */
export function verdict(L: Line, a: number, { mu, eta }: Params): Verdict {
  const f0 = L.phi(0);
  const s0 = L.dphi(0);
  const fa = L.phi(a);
  const sa = L.dphi(a);
  const armijo = fa <= f0 + mu * a * s0;
  const curvature = sa >= eta * s0;
  return {
    decrease: fa < f0,
    armijo,
    goldstein: armijo && fa >= f0 + eta * a * s0,
    curvature,
    wolfe: armijo && curvature,
    twoSided: armijo && Math.abs(sa) <= eta * Math.abs(s0),
  };
}

/**
 * The sets of α in [lo, hi] where each condition holds, as intervals. Every
 * condition holds with equality at α = 0, so pieces of zero length there are dropped.
 */
export function acceptedIntervals(L: Line, { mu, eta }: Params, lo: number, hi: number) {
  const f0 = L.phi(0);
  const s0 = L.dphi(0);
  const armijo = (a: number) => f0 + mu * a * s0 - L.phi(a);
  const lower = (a: number) => L.phi(a) - (f0 + eta * a * s0);
  const curv = (a: number) => L.dphi(a) - eta * s0;
  const two = (a: number) => eta * Math.abs(s0) - Math.abs(L.dphi(a));
  const both = (g: (a: number) => number, h: (a: number) => number) => (a: number) => Math.min(g(a), h(a));
  const where = (g: (a: number) => number) => intervalsWhere(g, lo, hi).filter(([a, b]) => b - a > 1e-9);
  return {
    armijo: where(armijo),
    goldstein: where(both(armijo, lower)),
    wolfe: where(both(armijo, curv)),
    twoSided: where(both(armijo, two)),
  };
}

/** Backtracking from α = 1 by α ← ρα until Armijo holds. Returns every trial. */
export function backtrack(L: Line, mu: number, rho = 0.5, a0 = 1, maxIter = 60): number[] {
  const trials = [a0];
  let a = a0;
  for (let k = 0; k < maxIter && !(L.phi(a) <= L.phi(0) + mu * a * L.dphi(0)); k++) {
    a *= rho;
    trials.push(a);
  }
  return trials;
}
