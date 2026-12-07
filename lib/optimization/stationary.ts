// Chapter "Optimality Conditions", second-order conditions at the stationary point 0
// (StationaryClassifier). Each preset has ∇f(0) = 0. The verdict of SONC and SOSC
// comes from the Hessian alone; the true behaviour is known analytically and is
// stored separately, so the figure can show where the two disagree.
// No React here. tests/stationary.test.mjs checks it.

import { dot, eigSym, mul, norm, type M2, type V2 } from "./linalg.ts";

export type Truth = "strict local minimizer" | "strict local maximizer" | "neither";

export type StationaryPreset = {
  id: string;
  /** f in LaTeX, in the chapter's variables x_1, x_2 */
  tex: string;
  f: (x: V2) => number;
  grad: (x: V2) => V2;
  hess: (x: V2) => M2;
  truth: Truth;
  /** why the true behaviour holds, as LaTeX */
  reason: string;
  /** for "neither": a curve s ↦ x(s) through 0 with f(x(s)) < 0 for s ≠ 0 small */
  descent?: (s: number) => V2;
  /** contour levels for the figure; zero marks the level set f = 0 where it is a curve */
  levels: number[];
  zero: boolean;
};

export const BOWL: StationaryPreset = {
  id: "bowl",
  tex: "x_1^2+x_2^2",
  f: ([a, b]) => a * a + b * b,
  grad: ([a, b]) => [2 * a, 2 * b],
  hess: () => [
    [2, 0],
    [0, 2],
  ],
  truth: "strict local minimizer",
  reason: "f(x)>0=f(0)\\text{ for }x\\ne0",
  levels: [0.1, 0.3, 0.6, 1, 1.5, 2.2],
  zero: false,
};

export const CAP: StationaryPreset = {
  id: "cap",
  tex: "-x_1^2-x_2^2",
  f: ([a, b]) => -a * a - b * b,
  grad: ([a, b]) => [-2 * a, -2 * b],
  hess: () => [
    [-2, 0],
    [0, -2],
  ],
  truth: "strict local maximizer",
  reason: "f(x)<0=f(0)\\text{ for }x\\ne0",
  levels: [-0.1, -0.3, -0.6, -1, -1.5, -2.2],
  zero: false,
};

export const SADDLE: StationaryPreset = {
  id: "saddle",
  tex: "x_1^2-x_2^2",
  f: ([a, b]) => a * a - b * b,
  grad: ([a, b]) => [2 * a, -2 * b],
  hess: () => [
    [2, 0],
    [0, -2],
  ],
  truth: "neither",
  reason: "f(0,s)=-s^2<0<s^2=f(s,0)",
  descent: (s) => [0, s],
  levels: [-1.5, -0.8, -0.3, -0.05, 0.05, 0.3, 0.8, 1.5],
  zero: true,
};

export const QUARTIC_MIN: StationaryPreset = {
  id: "quarticMin",
  tex: "x_1^2+x_2^4",
  f: ([a, b]) => a * a + b ** 4,
  grad: ([a, b]) => [2 * a, 4 * b ** 3],
  hess: ([, b]) => [
    [2, 0],
    [0, 12 * b * b],
  ],
  truth: "strict local minimizer",
  reason: "f(x)>0=f(0)\\text{ for }x\\ne0",
  levels: [0.05, 0.2, 0.5, 1, 1.5, 2.5],
  zero: false,
};

export const QUARTIC_SADDLE: StationaryPreset = {
  id: "quarticSaddle",
  tex: "x_1^2-x_2^4",
  f: ([a, b]) => a * a - b ** 4,
  grad: ([a, b]) => [2 * a, -4 * b ** 3],
  hess: ([, b]) => [
    [2, 0],
    [0, -12 * b * b],
  ],
  truth: "neither",
  reason: "f(0,s)=-s^4<0<s^2=f(s,0)",
  descent: (s) => [0, s],
  levels: [-2, -1, -0.3, -0.05, 0.05, 0.3, 1, 2],
  zero: true,
};

/** The chapter's counterexample (x2 − x1²)(x2 − 2x1²): a minimum on every line, yet not a local minimizer. */
export const PARABOLAS: StationaryPreset = {
  id: "parabolas",
  tex: "(x_2-x_1^2)(x_2-2x_1^2)",
  f: ([a, b]) => b * b - 3 * a * a * b + 2 * a ** 4,
  grad: ([a, b]) => [-6 * a * b + 8 * a ** 3, 2 * b - 3 * a * a],
  hess: ([a, b]) => [
    [-6 * b + 24 * a * a, -6 * a],
    [-6 * a, 2],
  ],
  truth: "neither",
  reason: "f(s,\\tfrac32s^2)=-\\tfrac14s^4<0<s^2=f(0,s)",
  descent: (s) => [s, 1.5 * s * s],
  levels: [-0.2, -0.08, -0.02, 0.02, 0.1, 0.4, 1, 2, 4],
  zero: true,
};

export const STATIONARY_PRESETS = [BOWL, CAP, SADDLE, QUARTIC_MIN, QUARTIC_SADDLE, PARABOLAS];

export type Verdict = {
  /** the outcome of the second-order test for a minimizer */
  kind: "not stationary" | "SOSC holds" | "SONC holds, inconclusive" | "SONC fails";
  /** what the test concludes, in words */
  conclusion: string;
  values: V2;
  vectors: [V2, V2];
};

/**
 * The second-order test at a point with gradient g and Hessian H, as the chapter
 * states it. Positive definite → strict local minimizer (SOSC). Not positive
 * semidefinite → not a minimizer (SONC fails); negative definite → strict local
 * maximizer, indefinite → saddle point. Positive semidefinite and singular → no verdict.
 */
export function secondOrderVerdict(g: V2, H: M2, tol = 1e-9): Verdict {
  const { values, vectors } = eigSym(H);
  const [l1, l2] = values;
  const base = { values, vectors };
  if (norm(g) > tol) return { ...base, kind: "not stationary", conclusion: "not a local extremum" };
  if (l1 > tol) return { ...base, kind: "SOSC holds", conclusion: "strict local minimizer" };
  if (l1 < -tol) {
    if (l2 < -tol) return { ...base, kind: "SONC fails", conclusion: "strict local maximizer" };
    if (l2 > tol) return { ...base, kind: "SONC fails", conclusion: "saddle point" };
    return { ...base, kind: "SONC fails", conclusion: "not a minimizer, maximizer undecided" };
  }
  return { ...base, kind: "SONC holds, inconclusive", conclusion: "no verdict" };
}

/** The verdict at the stationary point 0 of a preset. */
export const verdictAtZero = (p: StationaryPreset) => secondOrderVerdict(p.grad([0, 0]), p.hess([0, 0]));

/** The cross-section φ(t) = f(td) through 0 along d. */
export const section = (p: StationaryPreset, d: V2, t: number) => p.f([t * d[0], t * d[1]]);

/** φ''(0) = dᵀH(0)d, the curvature the second-order term sees along d. */
export const curvatureAlong = (p: StationaryPreset, d: V2) => dot(d, mul(p.hess([0, 0]), d));
