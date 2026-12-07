// Chapter 13. The SR1, DFP and BFGS updates in two dimensions, in the chapter's letters.
//   H_k  approximates the Hessian, secant condition       H_{k+1} δ_k = γ_k
//   B_k  approximates the inverse Hessian, B_k = H_k^{-1}, B_{k+1} γ_k = δ_k
//   δ_k = x_{k+1} − x_k,  γ_k = ∇f(x_{k+1}) − ∇f(x_k),  curvature condition γ_kᵀδ_k > 0.
// (Nocedal and Wright swap B and H and write s, y for δ, γ.)
// No React here. tests/quasiNewton.test.mjs checks it.

import { dot, eigSym, mul, type M2, type V2 } from "./linalg.ts";

export const I2: M2 = [
  [1, 0],
  [0, 1],
];
export const outer = (u: V2, v: V2): M2 => [
  [u[0] * v[0], u[0] * v[1]],
  [u[1] * v[0], u[1] * v[1]],
];
export const addM = (...As: M2[]): M2 => As.reduce<M2>((S, A) => [
  [S[0][0] + A[0][0], S[0][1] + A[0][1]],
  [S[1][0] + A[1][0], S[1][1] + A[1][1]],
], [
  [0, 0],
  [0, 0],
]);
export const scaleM = (s: number, A: M2): M2 => [
  [s * A[0][0], s * A[0][1]],
  [s * A[1][0], s * A[1][1]],
];
export const matmul = (A: M2, B: M2): M2 => [
  [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
];
export const transpose = (A: M2): M2 => [
  [A[0][0], A[1][0]],
  [A[0][1], A[1][1]],
];
export function inv2(A: M2): M2 | null {
  const d = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (d === 0 || !Number.isFinite(d)) return null;
  return [
    [A[1][1] / d, -A[0][1] / d],
    [-A[1][0] / d, A[0][0] / d],
  ];
}
const sub2 = (u: V2, v: V2): V2 => [u[0] - v[0], u[1] - v[1]];

/** A denominator counts as zero below this fraction of the size of its factors. */
const TINY = 1e-10;

/**
 * SR1 in the B form, B_{k+1} = B_k + uuᵀ/(uᵀγ_k) with u = δ_k − B_kγ_k.
 * Returns B_k when u = 0 and null when u ≠ 0 but uᵀγ_k = 0 (no SR1 update exists).
 */
export function sr1B(B: M2, delta: V2, gamma: V2): M2 | null {
  const u = sub2(delta, mul(B, gamma));
  const den = dot(u, gamma);
  const size = Math.hypot(...u) * Math.hypot(...gamma);
  if (size === 0) return B;
  if (Math.abs(den) <= TINY * size) return null;
  return addM(B, scaleM(1 / den, outer(u, u)));
}

/** SR1 in the H form, H_{k+1} = H_k + wwᵀ/(wᵀδ_k) with w = γ_k − H_kδ_k. */
export function sr1H(H: M2, delta: V2, gamma: V2): M2 | null {
  return sr1B(H, gamma, delta); // the same formula with δ ↔ γ and B ↔ H
}

/** The SR1 denominator (δ_k − B_kγ_k)ᵀγ_k of the B form. */
export const sr1Denominator = (B: M2, delta: V2, gamma: V2) => dot(sub2(delta, mul(B, gamma)), gamma);

/** DFP, an inverse Hessian update, B + δδᵀ/(δᵀγ) − BγγᵀB/(γᵀBγ). */
export function dfpB(B: M2, delta: V2, gamma: V2): M2 | null {
  const dg = dot(delta, gamma);
  const Bg = mul(B, gamma);
  const gBg = dot(gamma, Bg);
  if (dg === 0 || gBg === 0) return null;
  return addM(B, scaleM(1 / dg, outer(delta, delta)), scaleM(-1 / gBg, outer(Bg, Bg)));
}

/** BFGS, a Hessian update, H + γγᵀ/(γᵀδ) − Hδδᵀ/(δᵀHδ). The letter swap of DFP. */
export function bfgsH(H: M2, delta: V2, gamma: V2): M2 | null {
  return dfpB(H, gamma, delta);
}

/**
 * The BFGS inverse update,
 * B + (1 + γᵀBγ/δᵀγ) δδᵀ/δᵀγ − (δγᵀB + Bγδᵀ)/δᵀγ.
 */
export function bfgsB(B: M2, delta: V2, gamma: V2): M2 | null {
  const dg = dot(delta, gamma);
  if (dg === 0) return null;
  const Bg = mul(B, gamma);
  const c = (1 + dot(gamma, Bg) / dg) / dg;
  return addM(B, scaleM(c, outer(delta, delta)), scaleM(-1 / dg, addM(outer(delta, Bg), outer(Bg, delta))));
}

/** The DFP Hessian form, the inverse of dfpB: the letter swap of bfgsB. */
export function dfpH(H: M2, delta: V2, gamma: V2): M2 | null {
  return bfgsB(H, gamma, delta);
}

/** The BFGS inverse update in product form, (I − δγᵀ/δᵀγ) B (I − γδᵀ/δᵀγ) + δδᵀ/δᵀγ. */
export function bfgsBProduct(B: M2, delta: V2, gamma: V2): M2 | null {
  const dg = dot(delta, gamma);
  if (dg === 0) return null;
  const L = addM(I2, scaleM(-1 / dg, outer(delta, gamma)));
  return addM(matmul(matmul(L, B), transpose(L)), scaleM(1 / dg, outer(delta, delta)));
}

export type Method = "SR1" | "DFP" | "BFGS";

/**
 * One update of the pair (B_k, H_k = B_k^{-1}) by a method: B_{k+1} from the method's
 * inverse Hessian formula and H_{k+1} from its own Hessian formula, so that the two
 * should be inverses of each other. null where a formula is undefined.
 */
export function update(method: Method, B: M2, delta: V2, gamma: V2): { B: M2 | null; H: M2 | null } {
  const H = inv2(B);
  if (!H) return { B: null, H: null };
  if (method === "SR1") return { B: sr1B(B, delta, gamma), H: sr1H(H, delta, gamma) };
  if (method === "DFP") return { B: dfpB(B, delta, gamma), H: dfpH(H, delta, gamma) };
  return { B: bfgsB(B, delta, gamma), H: bfgsH(H, delta, gamma) };
}

/** ‖B_{k+1}γ_k − δ_k‖, the residual of the inverse secant condition. */
export const inverseSecantResidual = (B: M2, delta: V2, gamma: V2) => Math.hypot(...sub2(mul(B, gamma), delta));
/** ‖H_{k+1}δ_k − γ_k‖, the residual of the secant condition. */
export const secantResidual = (H: M2, delta: V2, gamma: V2) => Math.hypot(...sub2(mul(H, delta), gamma));

/* chapter fixtures --------------------------------------------------------- */

/** The SR1 counterexample, B_k = I, δ_k = (2, 0), γ_k = (1, 2), γᵀδ = 2 > 0 but B_{k+1} indefinite. */
export const SR1_COUNTER = { delta: [2, 0] as V2, gamma: [1, 2] as V2 };
/** The SR1 example, B_k = H_k = I, δ_k = (1, 1), γ_k = (2, 3). */
export const SR1_EXAMPLE = { delta: [1, 1] as V2, gamma: [2, 3] as V2 };
/** The rank two example, B_k = H_k = I, δ_k = (1, 0), γ_k = (1, −1). */
export const RANK2_EXAMPLE = { delta: [1, 0] as V2, gamma: [1, -1] as V2 };

/**
 * The figure's path for γ_k with δ_k = (2, 0) and B_k = I, a circle through the
 * SR1 counterexample (1, 2) at t = π/2. It crosses the circle where the SR1
 * denominator vanishes, passes through the disc where it is positive, and enters
 * the half-plane γ₁ < 0 where the curvature condition fails.
 */
export const gammaPath = (t: number): V2 => [1 + 1.2 * Math.cos(t), 0.8 + 1.2 * Math.sin(t)];

/* the level set {z : zᵀMz = 1} --------------------------------------------- */

export type Conic = {
  kind: "ellipse" | "hyperbola" | "parallel lines" | "empty";
  /** parametric pieces, each a curve on its own domain */
  pieces: { xy: (t: number) => V2; domain: V2 }[];
};

/**
 * The level set zᵀMz = 1 of a symmetric 2×2 matrix, as parametric curves that reach
 * at least distance `reach` from the origin where the set is unbounded.
 */
export function levelSet(M: M2, reach = 8, tol = 1e-9): Conic {
  const { values, vectors } = eigSym(M);
  const [l1, l2] = values;
  const [v1, v2] = vectors;
  const at = (a: number, b: number): V2 => [a * v2[0] + b * v1[0], a * v2[1] + b * v1[1]]; // z = a v2 + b v1
  if (l2 <= tol) return { kind: "empty", pieces: [] };
  const a2 = 1 / Math.sqrt(l2);
  if (l1 > tol) {
    const b1 = 1 / Math.sqrt(l1);
    return { kind: "ellipse", pieces: [{ xy: (t) => at(a2 * Math.cos(t), b1 * Math.sin(t)), domain: [0, 2 * Math.PI] }] };
  }
  if (l1 >= -tol) {
    return {
      kind: "parallel lines",
      pieces: [1, -1].map((s) => ({ xy: (t: number) => at(s * a2, t), domain: [-reach, reach] as V2 })),
    };
  }
  const b1 = 1 / Math.sqrt(-l1);
  const S = Math.asinh(reach / b1) + 0.1;
  return {
    kind: "hyperbola",
    pieces: [1, -1].map((s) => ({ xy: (t: number) => at(s * a2 * Math.cosh(t), b1 * Math.sinh(t)), domain: [-S, S] as V2 })),
  };
}
