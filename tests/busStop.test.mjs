// Chapter 1, "Bus stop on a highway": lib/optimization/busStop.ts against the lecture's
// closed forms and worked examples. Run: npm run test:math
import assert from "node:assert/strict";
import test from "node:test";
import { near } from "../lib/optimization/linalg.ts";
import { LECTURE_TOWNS, cosines, distA, distB, distMinimizer, distMinimum, sqMinimizer, sumDist, sumDistDeriv, sumSq, sumSqDeriv } from "../lib/optimization/busStop.ts";

const close = (a, b, tol = 1e-9, msg) => assert.ok(near(a, b, tol, tol), msg ?? `${a} ≉ ${b}`);
const fd = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);
const CASES = [LECTURE_TOWNS, { a: 6, b: 6, L: 12 }, { a: 1, b: 6, L: 12 }, { a: 9, b: 6, L: 12 }, { a: 0.5, b: 2, L: 3 }, { a: 6, b: 9, L: 20 }];
const grid = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n);

test("lecture example A=(0,3), B=(12,6): stop at 4, total way 15 = 5 + 10, cosines 4/5 = 8/10", () => {
  const t = LECTURE_TOWNS;
  close(distMinimizer(t), 4);
  close(sumDist(t, 4), 15);
  close(distA(t, 4), 5);
  close(distB(t, 4), 10);
  close(distMinimum(t), 15);
  const [c1, c2] = cosines(t, 4);
  close(c1, 0.8);
  close(c2, 0.8);
});

test("squared distances: minimizer L/2 = 6 and f(6) = √45 + √72 ≈ 15.19 > 15", () => {
  const t = LECTURE_TOWNS;
  close(sqMinimizer(t), 6);
  close(sumSqDeriv(t, 6), 0);
  close(sumDist(t, 6), Math.sqrt(45) + Math.sqrt(72));
  assert.ok(sumDist(t, 6) > 15.19 && sumDist(t, 6) < 15.2);
});

test("railway example x=2, A=(−4,0), B=(11,20) is the same problem with a=6, b=9, L=20: y=8, f=25", () => {
  const t = { a: 6, b: 9, L: 20 };
  close(distMinimizer(t), 8);
  close(sumDist(t, 8), 25);
  close(distMinimum(t), 25);
});

test("derivatives match central finite differences", () => {
  for (const t of CASES)
    for (const x of grid(-3, t.L + 3, 37)) {
      close(sumDistDeriv(t, x), fd((s) => sumDist(t, s), x), 1e-6);
      close(sumSqDeriv(t, x), fd((s) => sumSq(t, s), x), 1e-5);
    }
});

test("x* = aL/(a+b) is stationary, has the mirror value ((a+b)²+L²)^½ and is the global minimizer of f", () => {
  for (const t of CASES) {
    const xs = distMinimizer(t);
    close(sumDistDeriv(t, xs), 0, 1e-12);
    close(sumDist(t, xs), distMinimum(t));
    // equal angles: the two cosines agree at x*
    const [c1, c2] = cosines(t, xs);
    close(c1, c2);
    // f' changes sign from negative to positive at x* (f is convex, a sum of norms of affine maps)
    assert.ok(sumDistDeriv(t, xs - 1e-3) < 0 && sumDistDeriv(t, xs + 1e-3) > 0);
    for (const x of grid(-50, 50, 2000)) assert.ok(sumDist(t, x) >= distMinimum(t) - 1e-12);
  }
});

test("L/2 is the global minimizer of h, independent of a and b, and h(x) − h(L/2) = 2(x − L/2)²", () => {
  for (const t of CASES) {
    const m = sqMinimizer(t);
    close(m, t.L / 2);
    for (const x of grid(-10, t.L + 10, 200)) close(sumSq(t, x) - sumSq(t, m), 2 * (x - m) ** 2, 1e-9);
  }
});

test("the two stops agree exactly when a = b", () => {
  for (const t of CASES) assert.equal(near(distMinimizer(t), sqMinimizer(t), 1e-12, 1e-12), t.a === t.b);
});
