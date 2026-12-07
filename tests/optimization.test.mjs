// Invariants of the optimization figures (chapters 3, 4, 9, 10, 11, 12 and the homepage),
// checked against lib/optimization/*.ts. Exact fixtures come from the lecture notes.
// Run: npm run test:math
import assert from "node:assert/strict";
import test from "node:test";
import { definiteness, eigSym, mul, near, norm, rotatedDiag, solve, dot, sub, add, scale } from "../lib/optimization/linalg.ts";
import { CIRCLES, ELLIPSES, admissible, affinelyIndependent, combine, conicHull, decreaseInterval, directionReport, qgrad, qval, tangents, unit } from "../lib/optimization/geometry.ts";
import { QUARTIC, acceptedIntervals, backtrack, verdict } from "../lib/optimization/lineSearch.ts";
import { conditioning, exactAlpha, steepestDescent } from "../lib/optimization/quadratic.ts";
import { DOUBLE_WELL, model, solveTR, trChecks, trIterate } from "../lib/optimization/trustRegion.ts";
import { X0, after, jacobian, parts, residuals, steps, value } from "../lib/optimization/nonlinearLeastSquares.ts";
import { HOME_STARTS, START, newtonPath, rosen, rosenGrad, steepestPath } from "../lib/optimization/homePaths.ts";

const close = (a, b, tol = 1e-9, msg) => assert.ok(near(a, b, tol, tol), msg ?? `${a} ≉ ${b}`);
const closeV = (u, v, tol = 1e-9) => u.forEach((x, i) => close(x, v[i], tol, `${u} ≉ ${v}`));

/* linear algebra ----------------------------------------------------------- */

test("eigSym returns eigenpairs of a symmetric 2×2 matrix", () => {
  for (const A of [rotatedDiag(1, 9, 0.7), [[3, -3], [-3, 5]], [[0, 1], [1, -2]], [[2, 0], [0, 2]]]) {
    const { values, vectors } = eigSym(A);
    assert.ok(values[0] <= values[1]);
    vectors.forEach((v, i) => {
      close(norm(v), 1);
      closeV(mul(A, v), scale(values[i], v), 1e-9);
    });
  }
  assert.equal(definiteness([[1, 0], [0, 0]]), "positive semidefinite");
  assert.equal(definiteness([[1, 0], [0, -1]]), "indefinite");
});

/* chapter 3: gradient and level sets --------------------------------------- */

test("the lecture quadratic is (x1−1)² + (x2+2)² − 5 with minimizer (1, −2)", () => {
  for (const x of [[0, 0], [3, -2], [-1.5, 4]]) close(qval(CIRCLES, x), (x[0] - 1) ** 2 + (x[1] + 2) ** 2 - 5);
  for (const x of [[0, 0], [2, 1]]) close(qval(ELLIPSES, x), (x[0] - 1) ** 2 + 4 * (x[1] + 2) ** 2 - 5);
  closeV(qgrad(CIRCLES, [1, -2]), [0, 0]);
  closeV(qgrad(ELLIPSES, [1, -2]), [0, 0]);
});

test("gᵀp equals the finite-difference directional derivative", () => {
  const h = 1e-6;
  for (const q of [CIRCLES, ELLIPSES])
    for (const x of [[0, 0], [2.5, -1], [-1, -3]])
      for (const th of [0, 1, 2.5, 4]) {
        const p = unit(th);
        const r = directionReport(q, x, p, 0);
        const fd = (qval(q, add(x, scale(h, p))) - qval(q, add(x, scale(-h, p)))) / (2 * h);
        close(r.slope, fd, 1e-6);
      }
});

test("a tangent direction has zero slope but still increases a convex quadratic", () => {
  const x = [3, -2];
  const [t] = tangents(qgrad(CIRCLES, x));
  const r = directionReport(CIRCLES, x, t, 0.5);
  assert.equal(r.firstOrder, "zero to first order");
  assert.ok(r.change > 0, "f(x+tp) > f(x): first order zero is not descent");
  assert.equal(tangents([0, 0]), null);
});

test("a descent direction decreases f only for small enough steps", () => {
  const x = [3, -1];
  const p = scale(1 / norm(qgrad(ELLIPSES, x)), scale(-1, qgrad(ELLIPSES, x)));
  const [, hi] = decreaseInterval(ELLIPSES, x, p);
  assert.ok(directionReport(ELLIPSES, x, p, hi / 2).change < 0);
  close(directionReport(ELLIPSES, x, p, hi).change, 0, 1e-9);
  assert.ok(directionReport(ELLIPSES, x, p, hi * 1.5).change > 0);
});

/* chapter 4: combinations --------------------------------------------------- */

test("coefficient rules for convex, affine and conic combinations", () => {
  assert.equal(admissible("convex", [0.2, 0.3, 0.5]).ok, true);
  assert.equal(admissible("convex", [-0.2, 0.7, 0.5]).ok, false);
  assert.equal(admissible("affine", [-0.2, 0.7, 0.5]).ok, true);
  assert.equal(admissible("affine", [0.2, 0.3, 0.6]).ok, false);
  assert.equal(admissible("conic", [2, 0, 3]).ok, true);
  assert.equal(admissible("conic", [2, -0.1, 3]).ok, false);
});

test("every point is reachable from itself, and z is the weighted sum", () => {
  const P = [[1, 0], [0, 2], [-1, -1]];
  for (let i = 0; i < 3; i++) {
    const lam = [0, 0, 0];
    lam[i] = 1;
    closeV(combine(P, lam), P[i]);
    for (const m of ["convex", "affine", "conic"]) assert.ok(admissible(m, lam).ok);
  }
  closeV(combine(P, [0.5, 0.25, 0.25]), [0.25, 0.25]);
  assert.ok(affinelyIndependent(P));
  assert.ok(!affinelyIndependent([[0, 0], [1, 1], [2, 2]]));
});

test("conic hulls in the plane", () => {
  assert.equal(conicHull([[1, 0], [0, 1]]).kind, "wedge");
  assert.equal(conicHull([[1, 0], [0, 1], [-1, 0]]).kind, "halfplane");
  assert.equal(conicHull([[1, 0], [-1, 0]]).kind, "line");
  assert.equal(conicHull([[1, 0], [-1, 1], [-1, -1]]).kind, "plane");
  assert.equal(conicHull([[2, 0], [1, 0]]).kind, "ray");
  assert.equal(conicHull([[0, 0]]).kind, "origin");
  const w = conicHull([[0, 1], [1, 0]]);
  close(w.from, 0);
  close(w.to, Math.PI / 2);
});

/* chapter 9: line search ----------------------------------------------------- */

const P = { mu: 0.1, eta: 0.9 };

test("φ(α) = α⁴/4 − α has φ'(0) = −1 and exact minimizer α = 1", () => {
  close(QUARTIC.dphi(0), -1);
  close(QUARTIC.dphi(1), 0);
});

test("Armijo can hold while Wolfe fails, so Armijo does not imply Wolfe", () => {
  const v = verdict(QUARTIC, 0.2, P);
  assert.equal(v.armijo, true);
  assert.equal(v.wolfe, false);
  assert.equal(v.twoSided, false);
});

test("the accepted α sets agree with closed forms", () => {
  // Armijo: α⁴/4 ≤ (1 − µ)α  ⇔  α ≤ (4(1 − µ))^{1/3}
  const I = acceptedIntervals(QUARTIC, P, 0, 2);
  close(I.armijo[0][1], Math.cbrt(4 * 0.9), 1e-9);
  // Goldstein left side: α⁴/4 ≥ (1 − η)α  ⇔  α ≥ (4(1 − η))^{1/3}
  close(I.goldstein[0][0], Math.cbrt(0.4), 1e-9);
  // Wolfe curvature: α³ − 1 ≥ −η  ⇔  α ≥ (1 − η)^{1/3}
  close(I.wolfe[0][0], Math.cbrt(0.1), 1e-9);
  // two-sided: |α³ − 1| ≤ η  ⇔  α ∈ [(1 − η)^{1/3}, (1 + η)^{1/3}]
  close(I.twoSided[0][1], Math.cbrt(1.9), 1e-9);
  for (let a = 0.01; a < 2; a += 0.01) {
    const v = verdict(QUARTIC, a, P);
    if (v.twoSided) assert.ok(v.wolfe);
    if (v.wolfe || v.goldstein) assert.ok(v.armijo);
  }
});

test("Wolfe and descent give sᵀy > 0 along the line; Armijo alone need not", () => {
  for (let a = 0.01; a < 2; a += 0.01) {
    const sy = a * (QUARTIC.dphi(a) - QUARTIC.dphi(0)); // s = αp, y = ∇f(x+αp) − ∇f(x), p = 1
    if (verdict(QUARTIC, a, P).wolfe) assert.ok(sy > 0);
  }
  // a non-convex line where Armijo holds and the curvature condition fails with sᵀy < 0
  const L = { phi: (a) => -a - a * a, dphi: (a) => -1 - 2 * a };
  const v = verdict(L, 0.5, P);
  assert.ok(v.armijo && !v.wolfe);
  assert.ok(0.5 * (L.dphi(0.5) - L.dphi(0)) < 0);
});

test("backtracking stops at the first α meeting Armijo", () => {
  const tr = backtrack(QUARTIC, 0.1);
  assert.deepEqual(tr, [1]);
  const steep = { phi: (a) => (a - 0.1) ** 2 * 50 - 0.5, dphi: (a) => 100 * (a - 0.1) };
  const t2 = backtrack(steep, 1e-4);
  const last = t2[t2.length - 1];
  assert.ok(steep.phi(last) <= steep.phi(0) + 1e-4 * last * steep.dphi(0));
});

/* chapter 10: steepest descent --------------------------------------------- */

test("exact steepest descent on an SPD quadratic: α formula, orthogonal gradients, Kantorovich bound", () => {
  for (const kappa of [1, 4, 25]) {
    const Q = rotatedDiag(1, kappa, 0.5);
    const run = steepestDescent(Q, [2, 1.3], 30);
    const { bound } = conditioning(Q);
    close(conditioning(Q).kappa, kappa, 1e-9);
    for (let k = 0; k + 1 < run.length; k++) {
      const { g, alpha, f } = run[k];
      close(alpha, dot(g, g) / dot(g, mul(Q, g)));
      close(dot(g, run[k + 1].g) / (norm(g) * Math.max(norm(run[k + 1].g), 1e-300)), 0, 1e-7);
      assert.ok(run[k + 1].f <= bound * f + 1e-12);
    }
  }
  assert.equal(steepestDescent(rotatedDiag(3, 3, 0), [1, 1], 10).length, 2, "κ = 1 stops after one step");
  close(exactAlpha([[2, 0], [0, 2]], [1, 1]), 0.5);
});

/* chapter 11: trust region --------------------------------------------------- */

test("the lecture's one-variable example: f = ¼x⁴ − ½x² at x = 2, Δ = ¼ gives p = −¼, λ = 13", () => {
  // embedded in the plane with a decoupled second variable
  const s = solveTR([6, 0], [[11, 0], [0, 1]], 0.25);
  closeV(s.p, [-0.25, 0], 1e-9);
  close(s.lambda, 13, 1e-8);
  // with Δ = 1 the Newton step −6/11 fits
  const t = solveTR([6, 0], [[11, 0], [0, 1]], 1);
  closeV(t.p, [-6 / 11, 0]);
  assert.equal(t.lambda, 0);
});

test("trust-region solutions satisfy all optimality conditions, including H + λI ⪰ 0", () => {
  const cases = [
    [[1, 1], [[2, 0], [0, 1]], 0.3],
    [[1, -0.5], [[-1, 0.4], [0.4, 2]], 1],
    [[0.2, 0.3], [[-2, 0], [0, -1]], 1.5],
    [[0, 1], [[-1, 0], [0, 2]], 2], // hard case
    [[-38, 0], [[-14, 0], [0, 1]], 2],
  ];
  for (const [g, H, d] of cases) {
    const s = solveTR(g, H, d);
    const c = trChecks(g, H, d, s);
    assert.ok(c.stationarity < 1e-7, `stationarity ${c.stationarity}`);
    assert.ok(c.feasible && c.dualFeasible && c.psd);
    assert.ok(c.complementarity < 1e-7);
    // brute-force check of global optimality on the disk
    let best = Infinity;
    for (let r = 0; r <= d; r += d / 60) for (let th = 0; th < 2 * Math.PI; th += Math.PI / 180) best = Math.min(best, model(g, H, [r * Math.cos(th), r * Math.sin(th)]));
    assert.ok(model(g, H, s.p) <= best + 1e-9);
    if (norm(g) > 0) assert.ok(-model(g, H, s.p) > 0, "predicted reduction is positive away from stationarity");
  }
  assert.ok(solveTR([0, 1], [[-1, 0], [0, 2]], 2).hard);
});

test("ratio test follows the lecture rule, and a rejected step leaves x unchanged", () => {
  // the figure's start, next to the saddle where the model is indefinite
  let x = [0.05, 0.05];
  let d = 1.5;
  let rejects = 0;
  let accepts = 0;
  for (let k = 0; k < 40; k++) {
    const it = trIterate(DOUBLE_WELL, x, d);
    if (it.converged) break;
    close(it.r, it.ared / it.pred);
    assert.ok(it.pred > 0, "positive predicted reduction away from stationarity");
    if (it.r <= 0.25) {
      rejects++;
      assert.deepEqual(it.next, x);
      close(it.nextDelta, d / 2);
    } else {
      accepts++;
      closeV(it.next, add(x, it.p));
      if (it.r >= 0.75 && it.boundary) close(it.nextDelta, 2 * d);
      else close(it.nextDelta, d);
    }
    x = it.next;
    d = it.nextDelta;
  }
  assert.ok(rejects >= 2 && accepts >= 3, `genuine rejections before convergence (${rejects} rejected, ${accepts} accepted)`);
  assert.ok(trIterate(DOUBLE_WELL, x, d).converged, "stops at a stationary point");
  assert.ok(DOUBLE_WELL.f(x) < -0.2, "a minimizer, f = −¼, not the saddle at 0");
});

/* chapter 12: Gauss–Newton and Levenberg–Marquardt -------------------------- */

test("lecture values at x0 = (1, 0)", () => {
  const { F, J, grad, JTJ, S, H } = parts(X0);
  closeV(F, [3, 1, 0]);
  closeV(J.flat(), [-1, 0, -1, 1, -1, 2]);
  close(value(X0), 5);
  closeV(grad, [-4, 1]);
  closeV(JTJ.flat(), [3, -3, -3, 5]);
  closeV(S.flat(), [0, 1, 1, -2]);
  closeV(H.flat(), [3, -2, -2, 3]);
  const st = steps(X0, 1);
  closeV(st.newton, [2, 1]);
  close(after(X0, st.newton), 5 / 8);
  closeV(st.gn, [17 / 6, 3 / 2]);
  closeV(st.lm, [21 / 15, 8 / 15]);
  closeV(steps(X0, 9).lm, [1 / 3, 0]);
});

test("∇f = JᵀF matches finite differences, and J matches finite differences of F", () => {
  const h = 1e-6;
  for (const x of [X0, [3, 0.4], [2, 1.2]]) {
    const { J, grad } = parts(x);
    for (let i = 0; i < 2; i++) {
      const e = [0, 0];
      e[i] = h;
      const fd = (value(add(x, e)) - value(sub(x, e))) / (2 * h);
      close(grad[i], fd, 1e-6);
      const Fp = residuals(add(x, e));
      const Fm = residuals(sub(x, e));
      for (let j = 0; j < 3; j++) close(J[j][i], (Fp[j] - Fm[j]) / (2 * h), 1e-6);
    }
  }
});

test("JᵀJ + λI is positive definite for λ > 0, while the exact Hessian can be indefinite", () => {
  for (const x of [X0, [3, 0.4], [0.5, 1.5]]) {
    for (const l of [1e-3, 1, 10]) {
      const { JTJ } = parts(x);
      assert.equal(definiteness([[JTJ[0][0] + l, JTJ[0][1]], [JTJ[1][0], JTJ[1][1] + l]]), "positive definite");
    }
  }
  // far from the data the residual term dominates
  let found = false;
  for (let a = 0.2; a < 8 && !found; a += 0.2) for (let b = -0.4; b < 2 && !found; b += 0.1) if (definiteness(parts([a, b]).H) === "indefinite") found = true;
  assert.ok(found, "some point in the window has an indefinite exact Hessian");
});

test("far start (1, 1.5): the full Gauss–Newton step raises f, the LM step with λ = 1 lowers it", () => {
  const x = [1, 1.5];
  close(value(x), 6.061, 1e-3);
  close(after(x, steps(x, 0).gn), 7.413, 1e-3);
  close(after(x, steps(x, 1).lm), 1.204, 1e-3);
});

test("LM step tends to −∇f/λ for large λ", () => {
  const st = steps(X0, 1e6);
  closeV(scale(1e6, st.lm), [4, -1], 1e-4);
});

/* homepage ----------------------------------------------------------------- */

test("homepage paths: Armijo at every step, Newton directions are descent, Newton converges", () => {
  const N = newtonPath();
  const S = steepestPath(START, 400);
  assert.equal(N.fallbacks, 0);
  for (const path of [N, S])
    for (let k = 0; k + 1 < path.xs.length; k++) {
      const x = path.xs[k];
      const g = rosenGrad(x);
      const p = scale(1 / path.alphas[k], sub(path.xs[k + 1], x));
      assert.ok(rosen(path.xs[k + 1]) <= rosen(x) + 1e-4 * path.alphas[k] * dot(g, p) + 1e-15);
    }
  const last = N.xs[N.xs.length - 1];
  closeV(last, [1, 1], 1e-8);
  assert.ok(N.xs.length <= 25);
  assert.ok(rosen(S.xs[100]) > 1e-3, "steepest descent is still far from the minimum after 100 steps");
  // the homepage loop's window [−1.8, 1.8] × [−0.55, 1.85], with the 120 steepest-descent steps it draws
  for (const p of [...N.xs, ...steepestPath(START, 120).xs]) assert.ok(p[0] >= -1.8 && p[0] <= 1.8 && p[1] >= -0.55 && p[1] <= 1.85, `in view ${p}`);
});

test("homepage loop: every start reaches (1, 1) with Newton, no fallback, and both paths stay in the window", () => {
  for (const s of HOME_STARTS) {
    const N = newtonPath(s);
    const S = steepestPath(s, 120);
    assert.equal(N.fallbacks, 0);
    closeV(N.xs[N.xs.length - 1], [1, 1], 1e-8);
    assert.ok(rosen(S.xs[120]) > 1e-4, "steepest descent has not converged after 120 steps");
    for (const p of [...N.xs, ...S.xs]) assert.ok(p[0] >= -3 && p[0] <= 3 && p[1] >= -0.6 && p[1] <= 2.4, `start ${s}: ${p} in view`);
  }
});
