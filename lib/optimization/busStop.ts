// Chapter 1, "Bus stop on a highway". The highway is the x-axis, the towns are
// A = (0, a) and B = (L, b) with a, b, L > 0, and the stop is P = (x, 0).
//
//   f(x) = (x² + a²)^{1/2} + ((L − x)² + b²)^{1/2}     sum of distances
//   h(x) = (x² + a²) + ((L − x)² + b²)                 sum of squared distances
//
// f is minimized at x* = aL/(a + b) with f(x*) = ((a + b)² + L²)^{1/2}, the
// distance from B to the mirror image (0, −a) of A. h is minimized at L/2.
// No React here. tests/busStop.test.mjs checks it.

export type Towns = { a: number; b: number; L: number };

/** The lecture example A = (0, 3), B = (12, 6). */
export const LECTURE_TOWNS: Towns = { a: 3, b: 6, L: 12 };

export const distA = ({ a }: Towns, x: number) => Math.hypot(x, a);
export const distB = ({ b, L }: Towns, x: number) => Math.hypot(L - x, b);

/** Sum of distances f(x) = d(A, P) + d(P, B). */
export const sumDist = (t: Towns, x: number) => distA(t, x) + distB(t, x);
/** f'(x) = x/d(A, P) − (L − x)/d(P, B). */
export const sumDistDeriv = (t: Towns, x: number) => x / distA(t, x) - (t.L - x) / distB(t, x);

/** Sum of squared distances h(x) = d(A, P)² + d(P, B)². */
export const sumSq = ({ a, b, L }: Towns, x: number) => x * x + a * a + (L - x) ** 2 + b * b;
/** h'(x) = 4x − 2L. */
export const sumSqDeriv = ({ L }: Towns, x: number) => 4 * x - 2 * L;

/** Minimizer of f, x* = aL/(a + b). */
export const distMinimizer = ({ a, b, L }: Towns) => (a * L) / (a + b);
/** Minimum of f, ((a + b)² + L²)^{1/2}. */
export const distMinimum = ({ a, b, L }: Towns) => Math.hypot(a + b, L);
/** Minimizer of h, the midpoint L/2, independent of a and b. */
export const sqMinimizer = ({ L }: Towns) => L / 2;

/** Cosines of the angles the roads AP and PB make with the highway. */
export const cosines = (t: Towns, x: number): [number, number] => [x / distA(t, x), (t.L - x) / distB(t, x)];
