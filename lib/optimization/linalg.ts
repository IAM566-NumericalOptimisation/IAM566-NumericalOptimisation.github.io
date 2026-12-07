// Small exact tools in two dimensions, shared by the optimization figures.
// No React here. tests/optimization.test.mjs checks them.

export type V2 = [number, number];
/** A symmetric or general 2×2 matrix, row by row: [[a, b], [c, d]]. */
export type M2 = [[number, number], [number, number]];

export const dot = (u: V2, v: V2) => u[0] * v[0] + u[1] * v[1];
export const add = (u: V2, v: V2): V2 => [u[0] + v[0], u[1] + v[1]];
export const sub = (u: V2, v: V2): V2 => [u[0] - v[0], u[1] - v[1]];
export const scale = (s: number, v: V2): V2 => [s * v[0], s * v[1]];
export const norm = (v: V2) => Math.hypot(v[0], v[1]);
export const mul = (A: M2, v: V2): V2 => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
export const quadForm = (A: M2, v: V2) => dot(v, mul(A, v));
export const det = (A: M2) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
export const shift = (A: M2, l: number): M2 => [
  [A[0][0] + l, A[0][1]],
  [A[1][0], A[1][1] + l],
];

/** Equality with both an absolute and a relative tolerance. */
export const near = (a: number, b: number, abs = 1e-9, rel = 1e-9) => Math.abs(a - b) <= Math.max(abs, rel * Math.max(Math.abs(a), Math.abs(b)));

/** Solve A x = b by Cramer's rule; null when A is singular to tolerance. */
export function solve(A: M2, b: V2, tol = 1e-12): V2 | null {
  const d = det(A);
  const s = Math.max(1, Math.abs(A[0][0]), Math.abs(A[0][1]), Math.abs(A[1][0]), Math.abs(A[1][1])) ** 2;
  if (Math.abs(d) <= tol * s) return null;
  return [(b[0] * A[1][1] - A[0][1] * b[1]) / d, (A[0][0] * b[1] - b[0] * A[1][0]) / d];
}

/** Eigenvalues (ascending) and unit eigenvectors of a symmetric 2×2 matrix. */
export function eigSym(A: M2): { values: V2; vectors: [V2, V2] } {
  const a = A[0][0];
  const b = (A[0][1] + A[1][0]) / 2;
  const d = A[1][1];
  const m = (a + d) / 2;
  const r = Math.hypot((a - d) / 2, b);
  const l1 = m - r;
  const l2 = m + r;
  // angle of the eigenvector of the larger eigenvalue
  const th = 0.5 * Math.atan2(2 * b, a - d);
  const v2: V2 = [Math.cos(th), Math.sin(th)];
  const v1: V2 = [-Math.sin(th), Math.cos(th)];
  return { values: [l1, l2], vectors: [v1, v2] };
}

export type Definiteness = "positive definite" | "positive semidefinite" | "indefinite" | "negative semidefinite" | "negative definite";
export function definiteness(A: M2, tol = 1e-10): Definiteness {
  const [l1, l2] = eigSym(A).values;
  if (l1 > tol) return "positive definite";
  if (l1 >= -tol && l2 > tol) return "positive semidefinite";
  if (l2 < -tol) return "negative definite";
  if (l2 <= tol && l1 < -tol) return "negative semidefinite";
  if (l1 < -tol && l2 > tol) return "indefinite";
  return "positive semidefinite"; // the zero matrix, both eigenvalues ≈ 0
}

/** Rotation by θ applied to diag(l1, l2): R diag R^T. */
export function rotatedDiag(l1: number, l2: number, theta: number): M2 {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return [
    [l1 * c * c + l2 * s * s, (l1 - l2) * c * s],
    [(l1 - l2) * c * s, l1 * s * s + l2 * c * c],
  ];
}

/**
 * Level sets of f on a box by marching squares, as segments in math coordinates.
 * Used for contours of non-quadratic functions (Rosenbrock, nonlinear least squares).
 */
export function contourSegments(f: (x: number, y: number) => number, xr: V2, yr: V2, levels: number[], n = 120): [V2, V2][][] {
  const xs = (i: number) => xr[0] + ((xr[1] - xr[0]) * i) / n;
  const ys = (j: number) => yr[0] + ((yr[1] - yr[0]) * j) / n;
  const val = new Float64Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) val[j * (n + 1) + i] = f(xs(i), ys(j));
  return levels.map((L) => {
    const segs: [V2, V2][] = [];
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const a = val[j * (n + 1) + i];
        const b = val[j * (n + 1) + i + 1];
        const d = val[(j + 1) * (n + 1) + i + 1];
        const e = val[(j + 1) * (n + 1) + i];
        const pts: V2[] = [];
        const edge = (p: number, q: number, x0: number, y0: number, x1: number, y1: number) => {
          if (Number.isFinite(p) && Number.isFinite(q) && (p < L) !== (q < L)) {
            const t = (L - p) / (q - p);
            pts.push([xs(x0 + (x1 - x0) * t), ys(y0 + (y1 - y0) * t)]);
          }
        };
        edge(a, b, i, j, i + 1, j);
        edge(b, d, i + 1, j, i + 1, j + 1);
        edge(e, d, i, j + 1, i + 1, j + 1);
        edge(a, e, i, j, i, j + 1);
        for (let k = 0; k + 1 < pts.length; k += 2) segs.push([pts[k], pts[k + 1]]);
      }
    }
    return segs;
  });
}
