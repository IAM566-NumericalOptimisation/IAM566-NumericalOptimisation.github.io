// Chapter "Separation and Farkas". The Farkas lemma in the plane (FarkasAlternatives).
// Notation of the chapter: A ∈ R^{m×2} has rows a_1, …, a_m and c ∈ R^2.
//   System 1   Ax ≤ 0 and cᵀx > 0 for some x.
//   System 2   Aᵀy = c and y ≥ 0 for some y, that is c ∈ cone{a_i}.
// Exactly one of them holds. This module returns the witness of whichever holds.
// No React here. tests/farkas.test.mjs checks it.

import { add, dot, norm, scale, solve, sub, type V2 } from "./linalg.ts";

/** A set of rows of A. `note` is LaTeX describing the cone. */
export type FarkasPreset = { id: string; label: string; rows: V2[]; note: string };

/** The lecture's worked example, rows a1 = (2,1), a2 = (−1,1), a3 = (1,1) with a3 = ⅔a1 + ⅓a2. */
export const LECTURE: FarkasPreset = {
  id: "lecture",
  label: "lecture example",
  rows: [
    [2, 1],
    [-1, 1],
    [1, 1],
  ],
  note: "\\text{a pointed wedge with edges } a_1, a_2",
};
/** Rows (1,0), (−1,0), (0,1). The cone is the closed upper half plane. */
export const HALF_PLANE: FarkasPreset = {
  id: "half",
  label: "half plane",
  rows: [
    [1, 0],
    [-1, 0],
    [0, 1],
  ],
  note: "\\text{the cone is the half plane } x_2\\ge0",
};
/** Rows (1,0), (−1,1), (−1,−1). The cone is all of R², so system 1 never holds. */
export const WHOLE_PLANE: FarkasPreset = {
  id: "whole",
  label: "whole plane",
  rows: [
    [1, 0],
    [-1, 1],
    [-1, -1],
  ],
  note: "\\text{the cone is all of } \\mathbb R^2",
};
/** Rows (1,1), (−1,−1). The cone is a line and has empty interior. */
export const LINE: FarkasPreset = {
  id: "line",
  label: "line",
  rows: [
    [1, 1],
    [-1, -1],
  ],
  note: "\\text{the cone is the line through } a_1",
};
export const FARKAS_PRESETS = [LECTURE, HALF_PLANE, WHOLE_PLANE, LINE];

/** Aᵀy = Σ y_i a_i. */
export const combine = (rows: V2[], y: number[]): V2 => rows.reduce<V2>((s, a, i) => add(s, scale(y[i], a)), [0, 0]);
/** Ax, the vector of a_iᵀx. */
export const applyA = (rows: V2[], x: V2) => rows.map((a) => dot(a, x));

/**
 * System 2. Nonnegative weights y with Aᵀy = c, or null when none exist.
 * In the plane a vector of a finitely generated cone is a nonnegative
 * combination of one generator or of two linearly independent generators
 * (Carathéodory for cones), so trying single generators and pairs is complete.
 * Weights above −tol are accepted and clamped to 0.
 */
export function coneWeights(rows: V2[], c: V2, tol = 1e-9): number[] | null {
  const m = rows.length;
  const scaleC = Math.max(1, norm(c));
  if (norm(c) <= tol) return new Array(m).fill(0);
  const ok = (y: number[]) => norm(sub(combine(rows, y), c)) <= 1e-7 * scaleC;
  for (let i = 0; i < m; i++) {
    const a = rows[i];
    const aa = dot(a, a);
    if (aa <= tol) continue;
    const t = dot(a, c) / aa;
    const y = new Array(m).fill(0);
    y[i] = Math.max(0, t);
    if (t >= -tol && ok(y)) return y;
  }
  for (let i = 0; i < m; i++)
    for (let j = i + 1; j < m; j++) {
      const ai = rows[i];
      const aj = rows[j];
      const s = solve(
        [
          [ai[0], aj[0]],
          [ai[1], aj[1]],
        ],
        c,
      );
      if (!s || s[0] < -tol || s[1] < -tol) continue;
      const y = new Array(m).fill(0);
      y[i] = Math.max(0, s[0]);
      y[j] = Math.max(0, s[1]);
      if (ok(y)) return y;
    }
  return null;
}

/**
 * The projection x0 of c onto cone{a_i}. When c is outside the cone, its
 * projection lies on the boundary, and in the plane the boundary is a union
 * of generator rays and the origin, so the nearest of these candidates is the
 * projection. When c is in the cone the projection is c itself.
 */
export function projectOntoCone(rows: V2[], c: V2): V2 {
  if (coneWeights(rows, c)) return c;
  let best: V2 = [0, 0];
  let bestD = norm(c);
  for (const a of rows) {
    const aa = dot(a, a);
    if (aa === 0) continue;
    const p = scale(Math.max(0, dot(a, c) / aa), a);
    const d = norm(sub(c, p));
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

export type FarkasResult =
  | { system: 2; y: number[]; residual: number }
  | { system: 1; x: V2; x0: V2; Ax: number[]; cx: number };

/**
 * Decide which alternative holds. System 2 comes with its weights y. Otherwise
 * the certificate is the chapter's x = c − x0 with x0 the projection of c onto
 * the cone, as in the remark after the proof, so Ax ≤ 0 and cᵀx > 0.
 */
export function farkas(rows: V2[], c: V2): FarkasResult {
  const y = coneWeights(rows, c);
  if (y) return { system: 2, y, residual: norm(sub(combine(rows, y), c)) };
  const x0 = projectOntoCone(rows, c);
  const x = sub(c, x0);
  return { system: 1, x, x0, Ax: applyA(rows, x), cx: dot(c, x) };
}

/* drawing ------------------------------------------------------------------- */

const TAU = 2 * Math.PI;
const ang = (v: V2) => ((Math.atan2(v[1], v[0]) % TAU) + TAU) % TAU;

/**
 * The cone as angular sectors [start, end] (radians, end > start, measured
 * counterclockwise), for shading. Between two angularly consecutive generators
 * the open sector belongs to the cone exactly when the gap is below π. A cone
 * with empty interior (a ray or a line) returns no sector; its rays are the
 * generators themselves. A full turn is returned as [0, 2π].
 */
export function coneSectors(rows: V2[], tol = 1e-9): [number, number][] {
  const angles = rows
    .filter((a) => norm(a) > tol)
    .map(ang)
    .sort((p, q) => p - q);
  const u = angles.filter((t, i) => i === 0 || t - angles[i - 1] > tol);
  if (u.length < 2) return [];
  const out: [number, number][] = [];
  for (let i = 0; i < u.length; i++) {
    const s = u[i];
    const e = i + 1 < u.length ? u[i + 1] : u[0] + TAU;
    if (e - s < Math.PI - tol) out.push([s, e]);
  }
  if (out.length === u.length) return [[0, TAU]];
  return out;
}

/** The vector at angle θ with length r. */
export const polar = (r: number, theta: number): V2 => [r * Math.cos(theta), r * Math.sin(theta)];
