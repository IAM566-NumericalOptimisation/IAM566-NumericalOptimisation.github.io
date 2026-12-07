// Chapters 3 and 4. Quadratic level sets with a direction (GradientLevelCurves),
// and convex, affine and conic combinations of three points (CombinationExplorer).

import { add, dot, mul, norm, quadForm, scale, sub, type M2, type V2 } from "./linalg.ts";

/* chapter 3 ------------------------------------------------------------------- */

/** f(x) = ½ xᵀQx + bᵀx + c with Q symmetric. */
export type Quad = { id: string; tex: string; Q: M2; b: V2; c: number };

/** The lecture example x1² − 2x1 + x2² + 4x2 = (x1−1)² + (x2+2)² − 5. */
export const CIRCLES: Quad = { id: "circles", tex: "x_1^2-2x_1+x_2^2+4x_2", Q: [[2, 0], [0, 2]], b: [-2, 4], c: 0 };
/** An additional example with the same centre, (x1−1)² + 4(x2+2)² − 5. */
export const ELLIPSES: Quad = { id: "ellipses", tex: "x_1^2-2x_1+4x_2^2+16x_2+12", Q: [[2, 0], [0, 8]], b: [-2, 16], c: 12 };

export const qval = (q: Quad, x: V2) => 0.5 * quadForm(q.Q, x) + dot(q.b, x) + q.c;
export const qgrad = (q: Quad, x: V2): V2 => add(mul(q.Q, x), q.b);

/** Unit direction at angle θ. */
export const unit = (theta: number): V2 => [Math.cos(theta), Math.sin(theta)];

/** The two unit tangents to the level set through x (perpendicular to ∇f), or null at a stationary point. */
export function tangents(g: V2, tol = 1e-12): [V2, V2] | null {
  const n = norm(g);
  if (n <= tol) return null;
  const t: V2 = [-g[1] / n, g[0] / n];
  return [t, scale(-1, t)];
}

export type DirectionReport = {
  g: V2;
  slope: number; // ∇f(x)ᵀp, the first-order rate of change along p
  curvature: number; // pᵀQp, the second derivative of t ↦ f(x+tp)
  change: number; // f(x+tp) − f(x) for the finite step t
  firstOrder: "descent" | "ascent" | "zero to first order";
};

/** Everything the figure reads out for a point x, a unit direction p and a step t. */
export function directionReport(q: Quad, x: V2, p: V2, t: number, tol = 1e-9): DirectionReport {
  const g = qgrad(q, x);
  const slope = dot(g, p);
  return {
    g,
    slope,
    curvature: quadForm(q.Q, p),
    change: qval(q, add(x, scale(t, p))) - qval(q, x),
    firstOrder: slope < -tol ? "descent" : slope > tol ? "ascent" : "zero to first order",
  };
}

/**
 * For a quadratic, f(x+tp) − f(x) = t gᵀp + ½ t² pᵀQp exactly. When gᵀp < 0 and
 * pᵀQp > 0 the change is negative exactly for 0 < t < −2gᵀp / pᵀQp.
 */
export function decreaseInterval(q: Quad, x: V2, p: V2): [number, number] | null {
  const s = dot(qgrad(q, x), p);
  const k = quadForm(q.Q, p);
  if (s >= 0) return null;
  return [0, k > 0 ? (-2 * s) / k : Infinity];
}

/* chapter 4 ------------------------------------------------------------------- */

export type Mode = "convex" | "affine" | "conic";

/** z = λ1 a1 + λ2 a2 + λ3 a3. */
export const combine = (pts: [V2, V2, V2], lam: [number, number, number]): V2 =>
  pts.reduce<V2>((acc, a, i) => add(acc, scale(lam[i], a)), [0, 0]);

/** Which restrictions on the coefficients each kind of combination imposes, and whether λ meets them. */
export function admissible(mode: Mode, lam: [number, number, number], tol = 1e-9) {
  const sum = lam[0] + lam[1] + lam[2];
  const sumOne = Math.abs(sum - 1) <= tol;
  const nonneg = lam.every((l) => l >= -tol);
  const ok = mode === "convex" ? sumOne && nonneg : mode === "affine" ? sumOne : nonneg;
  return { sum, sumOne, nonneg, ok };
}

/** Points a1, a2, a3 are affinely independent iff a2 − a1 and a3 − a1 are linearly independent. */
export function affinelyIndependent(pts: [V2, V2, V2], tol = 1e-9) {
  const u = sub(pts[1], pts[0]);
  const v = sub(pts[2], pts[0]);
  return Math.abs(u[0] * v[1] - u[1] * v[0]) > tol;
}

/**
 * The conic hull of finitely many vectors in the plane. Sorting the nonzero
 * vectors by angle, the hull is the whole plane when every angular gap is below π,
 * a closed half-plane when the largest gap is exactly π (and the vectors are not
 * on one line), and otherwise the wedge outside the largest gap.
 */
export type Cone =
  | { kind: "origin" }
  | { kind: "ray"; dir: number }
  | { kind: "line"; dir: number }
  | { kind: "wedge"; from: number; to: number } // counter-clockwise from `from` to `to`, opening below π
  | { kind: "halfplane"; from: number }
  | { kind: "plane" };

export function conicHull(vs: V2[], tol = 1e-9): Cone {
  const angles = vs.filter((v) => norm(v) > tol).map((v) => Math.atan2(v[1], v[0]));
  if (angles.length === 0) return { kind: "origin" };
  angles.sort((a, b) => a - b);
  const uniq: number[] = [];
  for (const a of angles) if (!uniq.length || a - uniq[uniq.length - 1] > tol) uniq.push(a);
  if (uniq.length > 1 && uniq[0] + 2 * Math.PI - uniq[uniq.length - 1] <= tol) uniq.pop();
  if (uniq.length === 1) return { kind: "ray", dir: uniq[0] };
  // gaps between consecutive angles, going counter-clockwise
  let maxGap = -1;
  let at = 0;
  for (let i = 0; i < uniq.length; i++) {
    const a = uniq[i];
    const b = i + 1 < uniq.length ? uniq[i + 1] : uniq[0] + 2 * Math.PI;
    if (b - a > maxGap) {
      maxGap = b - a;
      at = i;
    }
  }
  const to = uniq[at]; // the wedge ends where the gap begins
  const from = uniq[(at + 1) % uniq.length];
  if (maxGap < Math.PI - tol) return { kind: "plane" };
  if (Math.abs(maxGap - Math.PI) <= tol) {
    // all vectors on a line through the origin in both directions, or spread over a half-plane
    const onLine = uniq.every((a) => {
      const d = Math.abs(Math.sin(a - from));
      return d <= tol;
    });
    return onLine ? { kind: "line", dir: from } : { kind: "halfplane", from };
  }
  return { kind: "wedge", from, to: to < from ? to + 2 * Math.PI : to };
}
