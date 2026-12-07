// Chapter 8. Bisection and Newton's method on one equation, in the chapter's notation.
// Bisection works on the sign of g = f' over [a_1, b_1] with g(a_1) < 0 < g(b_1)
// and keeps [a_k, c_k] when g(c_k) > 0, otherwise [c_k, b_k]. Newton's method is
// x_{k+1} = x_k − g(x_k)/g'(x_k), defined while g'(x_k) ≠ 0.
// No React here. tests/rootFinding.test.mjs checks it.

export type Equation = {
  g: (x: number) => number;
  dg: (x: number) => number;
  d2g: (x: number) => number;
  /** the root the figure measures errors against */
  root: number;
};

/**
 * The chapter's equation g(x) = x² − 2, which is f'(x) for f(x) = x³/3 − 2x.
 * The chapter runs bisection on [0, 2] and Newton's method from x_0 = 2 on it,
 * and both target x* = √2.
 */
export const SQRT2_EQ: Equation = { g: (x) => x * x - 2, dg: (x) => 2 * x, d2g: () => 2, root: Math.SQRT2 };
export const BRACKET: [number, number] = [0, 2];

/** Newton starts used by the figure: the chapter's start and two bad ones. */
export const STARTS = {
  /** the chapter's start, quadratic convergence from the first step */
  good: 2,
  /** close to the critical point x = 0 of g, where the tangent is almost flat */
  nearFlat: 0.1,
  /** a negative start, which converges to the other root −√2 */
  negative: -0.5,
} as const;

export type BisectionStep = { k: number; a: number; b: number; c: number; gc: number };

/**
 * n halvings of [a1, b1]. Entry k − 1 (k = 1, …, n + 1) holds a_k, b_k, the midpoint
 * c_k and g(c_k), so the last entry is the interval after n halvings and its
 * midpoint c_{n+1}, the algorithm's output.
 */
export function bisection(g: (x: number) => number, a1: number, b1: number, n: number): BisectionStep[] {
  if (!(g(a1) < 0 && g(b1) > 0)) throw new Error("bisection needs g(a_1) < 0 < g(b_1)");
  const out: BisectionStep[] = [];
  let a = a1;
  let b = b1;
  for (let k = 1; k <= n + 1; k++) {
    const c = 0.5 * (a + b);
    const gc = g(c);
    out.push({ k, a, b, c, gc });
    if (gc > 0) b = c;
    else a = c;
  }
  return out;
}

export type NewtonRun = {
  /** x_0, x_1, … as far as the method is defined */
  xs: number[];
  /** why the run ended early, if it did */
  stopped: null | "flat tangent" | "not finite";
};

/** n Newton steps from x0, stopping if g'(x_k) = 0 or an iterate is not finite. */
export function newton(E: Equation, x0: number, n: number): NewtonRun {
  const xs = [x0];
  let x = x0;
  for (let k = 0; k < n; k++) {
    const d = E.dg(x);
    if (d === 0) return { xs, stopped: "flat tangent" };
    const next = x - E.g(x) / d;
    if (!Number.isFinite(next)) return { xs, stopped: "not finite" };
    xs.push(next);
    x = next;
  }
  return { xs, stopped: null };
}

/** |x − x*| for a list of iterates. */
export const errors = (xs: readonly number[], root: number) => xs.map((x) => Math.abs(x - root));

/** The bisection bound |c_k − x*| ≤ (b_1 − a_1)/2^k. */
export const bisectionBound = (a1: number, b1: number, k: number) => (b1 - a1) / 2 ** k;

/** The limit of e_{k+1}/e_k² at a simple root, |g''(x*)| / (2|g'(x*)|). */
export const newtonRate = (E: Equation, root = E.root) => Math.abs(E.d2g(root)) / (2 * Math.abs(E.dg(root)));

/** log10 of an error, floored so that an exact hit stays on the plot. */
export const logErr = (e: number, floor = -15) => (e > 0 ? Math.max(floor, Math.log10(e)) : floor);
