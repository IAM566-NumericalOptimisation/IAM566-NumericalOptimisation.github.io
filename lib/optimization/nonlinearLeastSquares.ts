// Chapter 12. f(x) = ½‖F(x)‖² for the lecture's model m(x; t) = x1 / (1 + x2 t)
// fitted to (0, 4), (1, 2), (2, 1), with residuals F_j = y_j − m(x; t_j) as in the notes.
//
//   ∇f = JᵀF,   ∇²f = JᵀJ + Σ_j F_j ∇²F_j.
//
// Newton uses the whole Hessian, Gauss–Newton drops the second sum, and
// Levenberg–Marquardt adds λI to JᵀJ.

import { add, dot, scale, shift, solve, type M2, type V2 } from "./linalg.ts";

export const DATA: V2[] = [
  [0, 4],
  [1, 2],
  [2, 1],
];
export const X0: V2 = [1, 0];

/** The model is defined when every 1 + x2 t_j is positive; for these t_j that is x2 > −½. */
export const defined = (x: V2) => DATA.every(([t]) => 1 + x[1] * t > 0);

export const residuals = (x: V2) => DATA.map(([t, y]) => y - x[0] / (1 + x[1] * t));
export const jacobian = (x: V2): V2[] => DATA.map(([t]) => [-1 / (1 + x[1] * t), (x[0] * t) / (1 + x[1] * t) ** 2]);
/** ∇²F_j, from the notes. */
export const residualHessian = (x: V2, t: number): M2 => {
  const d = 1 + x[1] * t;
  return [
    [0, t / d ** 2],
    [t / d ** 2, (-2 * x[0] * t * t) / d ** 3],
  ];
};

export const value = (x: V2) => 0.5 * residuals(x).reduce((s, r) => s + r * r, 0);

export function parts(x: V2) {
  const F = residuals(x);
  const J = jacobian(x);
  const grad: V2 = [0, 1].map((i) => J.reduce((s, row, j) => s + row[i] * F[j], 0)) as V2;
  const JTJ: M2 = [
    [J.reduce((s, r) => s + r[0] * r[0], 0), J.reduce((s, r) => s + r[0] * r[1], 0)],
    [J.reduce((s, r) => s + r[1] * r[0], 0), J.reduce((s, r) => s + r[1] * r[1], 0)],
  ];
  const S: M2 = DATA.reduce<M2>(
    (acc, [t], j) => {
      const h = residualHessian(x, t);
      return [
        [acc[0][0] + F[j] * h[0][0], acc[0][1] + F[j] * h[0][1]],
        [acc[1][0] + F[j] * h[1][0], acc[1][1] + F[j] * h[1][1]],
      ];
    },
    [
      [0, 0],
      [0, 0],
    ],
  );
  const H: M2 = [
    [JTJ[0][0] + S[0][0], JTJ[0][1] + S[0][1]],
    [JTJ[1][0] + S[1][0], JTJ[1][1] + S[1][1]],
  ];
  return { F, J, grad, JTJ, S, H };
}

export type Steps = { newton: V2 | null; gn: V2 | null; lm: V2 | null };

/** Newton: Hp = −∇f. Gauss–Newton: JᵀJ p = −∇f. Levenberg–Marquardt: (JᵀJ + λI) p = −∇f. */
export function steps(x: V2, lambda: number): Steps {
  const { grad, JTJ, H } = parts(x);
  const m = scale(-1, grad);
  return { newton: solve(H, m), gn: solve(JTJ, m), lm: solve(shift(JTJ, lambda), m) };
}

/** The value predicted by a quadratic model with matrix B: f + ∇fᵀp + ½ pᵀBp. */
export function predicted(x: V2, B: M2, p: V2) {
  const { grad } = parts(x);
  const Bp: V2 = [B[0][0] * p[0] + B[0][1] * p[1], B[1][0] * p[0] + B[1][1] * p[1]];
  return value(x) + dot(grad, p) + 0.5 * dot(p, Bp);
}

export const after = (x: V2, p: V2 | null) => (p && defined(add(x, p)) ? value(add(x, p)) : NaN);
