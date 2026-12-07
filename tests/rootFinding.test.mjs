// Chapter 8, bisection and Newton's method on g(x) = x² − 2, checked against
// lib/optimization/rootFinding.ts. Fixtures are the chapter's worked examples.
// Run: npm run test:math
import assert from "node:assert/strict";
import test from "node:test";
import { BRACKET, SQRT2_EQ, STARTS, bisection, bisectionBound, errors, newton, newtonRate } from "../lib/optimization/rootFinding.ts";

const E = SQRT2_EQ;
const R = Math.SQRT2;
const close = (a, b, tol = 1e-12, msg) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), msg ?? `${a} ≉ ${b}`);

test("bisection reproduces the chapter's table on [0, 2]", () => {
  const run = bisection(E.g, 0, 2, 4);
  assert.deepEqual(run.map((s) => s.c), [1, 3 / 2, 5 / 4, 11 / 8, 23 / 16]);
  assert.deepEqual([run[4].a, run[4].b], [11 / 8, 3 / 2]);
  close(run.map((s) => s.gc)[3], -7 / 64);
  // the output c_5 = 23/16 is about 0.023 from √2, below ℓ/2 = 1/16
  assert.ok(Math.abs(run[4].c - R) < 1 / 16);
  close(Math.abs(run[4].c - R), 0.0233, 1e-3);
  // c_3 is farther from x* than c_2: the error is not monotone
  assert.ok(Math.abs(run[2].c - R) > Math.abs(run[1].c - R));
});

test("bisection keeps a sign change and halves the bracket at every step", () => {
  const [a1, b1] = BRACKET;
  const run = bisection(E.g, a1, b1, 45);
  run.forEach((s, i) => {
    assert.ok(E.g(s.a) <= 0 && E.g(s.b) > 0, `sign change lost at k = ${s.k}`);
    assert.ok(s.a <= R && R <= s.b, `x* left the bracket at k = ${s.k}`);
    // b_k − a_k = (b_1 − a_1)/2^{k−1}, exact in binary arithmetic on [0, 2]
    assert.equal(s.b - s.a, (b1 - a1) / 2 ** i);
    if (i > 0) assert.equal(s.b - s.a, (run[i - 1].b - run[i - 1].a) / 2);
  });
  assert.throws(() => bisection(E.g, 2, 3, 3));
});

test("the bisection error bound |c_k − x*| ≤ (b_1 − a_1)/2^k holds", () => {
  const [a1, b1] = BRACKET;
  for (const s of bisection(E.g, a1, b1, 45)) assert.ok(Math.abs(s.c - R) <= bisectionBound(a1, b1, s.k) + 1e-16, `bound fails at k = ${s.k}`);
  // the bound is linear with rate 1/2
  close(bisectionBound(a1, b1, 11) / bisectionBound(a1, b1, 10), 0.5);
});

test("Newton from x_0 = 2 gives 3/2, 17/12, 577/408 and doubles its digits", () => {
  const { xs, stopped } = newton(E, STARTS.good, 3);
  assert.equal(stopped, null);
  close(xs[1], 3 / 2);
  close(xs[2], 17 / 12);
  close(xs[3], 577 / 408);
  const e = errors(xs, R);
  [5.9e-1, 8.6e-2, 2.5e-3, 2.1e-6].forEach((v, i) => assert.ok(Math.abs(e[i] - v) / v < 0.03, `e_${i} = ${e[i]}`));
  // three Newton steps beat four bisection steps on the same equation
  assert.ok(e[3] < 0.023);
});

test("Newton's ratio e_{k+1}/e_k² approaches g''(x*)/(2g'(x*)) = 1/(2√2)", () => {
  const beta = newtonRate(E);
  close(beta, 1 / (2 * Math.SQRT2));
  const { xs } = newton(E, STARTS.good, 4);
  const e = xs.map((x) => x - R); // signed, all positive after k = 0
  const ratios = [0, 1, 2, 3].map((k) => e[k + 1] / e[k] ** 2);
  [1 / 4, 1 / 3, 6 / 17].forEach((r, i) => close(ratios[i], r, 1e-9));
  // e_4 ≈ 1.6e-12 carries rounding of order 1e-16, so the fourth ratio is only good to about 1e-4
  close(ratios[3], 204 / 577, 1e-4);
  // monotone approach from below, ever closer to β
  for (let i = 1; i < 3; i++) assert.ok(ratios[i] > ratios[i - 1] && ratios[i] < beta);
  assert.ok(Math.abs(ratios[3] - beta) < 1e-4);
  // the exact identity e_{k+1} = e_k²/(2x_k) from the chapter
  for (let k = 0; k < 3; k++) close(e[k + 1], e[k] ** 2 / (2 * xs[k]), 1e-9);
});

test("near the flat tangent at x = 0 Newton leaves the bracket and is first only linear", () => {
  const { xs } = newton(E, STARTS.nearFlat, 12);
  const e = errors(xs, R);
  close(xs[1], 10.05);
  assert.ok(xs[1] > BRACKET[1] && e[1] > e[0], "the first step should overshoot far out of [0, 2]");
  // while x_k is far from √2, x_{k+1} ≈ x_k/2 and e_{k+1}/e_k stays between 0.3 and 1/2,
  // no faster than bisection; from x_0 = 2 the first ratio is already below 0.15
  for (const k of [1, 2]) {
    close(xs[k + 1] / xs[k], 0.5, 0.05);
    assert.ok(e[k + 1] / e[k] > 0.3 && e[k + 1] / e[k] < 0.5, `ratio ${e[k + 1] / e[k]} at k = ${k}`);
  }
  // and it does converge in the end, from the right of √2
  assert.ok(e[12] < 1e-14);
  // exactly at the critical point the tangent is flat and the method stops
  assert.deepEqual(newton(E, 0, 5), { xs: [0], stopped: "flat tangent" });
});

test("from x_0 = −0.5 Newton converges to −√2, while bisection on [0, 2] finds √2", () => {
  const { xs } = newton(E, STARTS.negative, 12);
  close(xs[12], -R, 1e-14);
  // the error against x* = √2 stalls at 2√2
  close(errors(xs, R)[12], 2 * R, 1e-14);
  // −√2 is a stationary point of f(x) = x³/3 − 2x, but f'' = 2x < 0 there: a local maximizer
  assert.ok(2 * xs[12] < 0);
  const run = bisection(E.g, ...BRACKET, 50);
  assert.ok(Math.abs(run.at(-1).c - R) < 1e-14);
});
