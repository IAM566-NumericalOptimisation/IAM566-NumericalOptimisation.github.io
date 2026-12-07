// The homepage figure. Rosenbrock's function f(x, y) = (1 − x)² + 100(y − x²)²
// from x0 = (−1.2, 1), with two methods of the course that share one line search.
// Both backtrack α = 1, ½, ¼, ... until the Armijo condition with c1 = 10⁻⁴ holds.
// Only the direction differs. Steepest descent takes p = −∇f. Newton solves
// ∇²f p = −∇f (and would fall back to −∇f if that p were not a descent
// direction, which never happens from x0, see tests/optimization.test.mjs).

import { add, dot, scale, solve, type M2, type V2 } from "./linalg.ts";

export const rosen = ([x, y]: V2) => (1 - x) ** 2 + 100 * (y - x * x) ** 2;
export const rosenGrad = ([x, y]: V2): V2 => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)];
export const rosenHess = ([x, y]: V2): M2 => [
  [2 - 400 * (y - 3 * x * x), -400 * x],
  [-400 * x, 200],
];

export const START: V2 = [-1.2, 1];

export type Path = { xs: V2[]; alphas: number[]; fallbacks: number };

function descend(direction: (x: V2, g: V2) => V2 | null, x0: V2, n: number, c1: number): Path {
  const xs: V2[] = [x0];
  const alphas: number[] = [];
  let fallbacks = 0;
  let x = x0;
  for (let k = 0; k < n; k++) {
    const g = rosenGrad(x);
    if (Math.hypot(g[0], g[1]) <= 1e-10) break;
    let p = direction(x, g);
    if (!p || dot(g, p) >= 0) {
      p = scale(-1, g);
      fallbacks++;
    }
    const f0 = rosen(x);
    const slope = dot(g, p);
    let a = 1;
    while (rosen(add(x, scale(a, p))) > f0 + c1 * a * slope && a > 1e-16) a /= 2;
    x = add(x, scale(a, p));
    xs.push(x);
    alphas.push(a);
  }
  return { xs, alphas, fallbacks };
}

export const newtonPath = (x0: V2 = START, n = 40, c1 = 1e-4) => descend((x, g) => solve(rosenHess(x), scale(-1, g)), x0, n, c1);
export const steepestPath = (x0: V2 = START, n = 400, c1 = 1e-4) => descend((_x, g) => scale(-1, g), x0, n, c1);

/** The starts the homepage loop cycles through; tests check that both paths stay in its window [−3, 3] × [−0.6, 2.4]. */
export const HOME_STARTS: V2[] = [
  [-1.2, 1],
  [-1.5, 2.2],
  [0.3, 1.45],
  [-0.6, -0.3],
  [1.5, -0.3],
];
