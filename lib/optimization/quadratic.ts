// Chapter 10. Steepest descent with exact line search on f(x) = ½ xᵀQx, Q symmetric positive definite.

import { dot, eigSym, mul, quadForm, scale, sub, type M2, type V2 } from "./linalg.ts";

export type SDStep = { x: V2; g: V2; alpha: number; f: number };

/** Exact step along −g for an SPD quadratic: α = gᵀg / gᵀQg. */
export const exactAlpha = (Q: M2, g: V2) => dot(g, g) / quadForm(Q, g);

/** Iterates x0, x1, ..., each with its gradient, the step taken from it and f. */
export function steepestDescent(Q: M2, x0: V2, n: number, tol = 1e-14): SDStep[] {
  const out: SDStep[] = [];
  let x = x0;
  for (let k = 0; k <= n; k++) {
    const g = mul(Q, x);
    const f = 0.5 * quadForm(Q, x);
    const gg = dot(g, g);
    const alpha = gg > tol ? exactAlpha(Q, g) : 0;
    out.push({ x, g, alpha, f });
    if (gg <= tol) break;
    x = sub(x, scale(alpha, g));
  }
  return out;
}

/** κ = λmax / λmin and the Kantorovich factor ((κ − 1)/(κ + 1))² that bounds f(x_{k+1}) / f(x_k). */
export function conditioning(Q: M2) {
  const [l1, l2] = eigSym(Q).values;
  const kappa = l2 / l1;
  return { l1, l2, kappa, bound: ((kappa - 1) / (kappa + 1)) ** 2 };
}
