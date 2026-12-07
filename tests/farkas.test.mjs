// The Farkas lemma in the plane (FarkasAlternatives), checked against lib/optimization/farkas.ts.
// Fixtures come from the chapter "Separation and Farkas".
// Run: npm run test:math
import assert from "node:assert/strict";
import test from "node:test";
import { FARKAS_PRESETS, HALF_PLANE, LECTURE, LINE, WHOLE_PLANE, applyA, combine, coneSectors, coneWeights, farkas, polar, projectOntoCone } from "../lib/optimization/farkas.ts";
import { dot, near, norm, sub } from "../lib/optimization/linalg.ts";

const close = (a, b, tol = 1e-9, msg) => assert.ok(near(a, b, tol, tol), msg ?? `${a} ≉ ${b}`);
const closeV = (u, v, tol = 1e-9) => u.forEach((x, i) => close(x, v[i], tol, `${u} ≉ ${v}`));
const angles = Array.from({ length: 721 }, (_, k) => (2 * Math.PI * k) / 720 + 1e-4 * Math.sin(k));

test("each witness satisfies its system, for every preset and many directions of c", () => {
  for (const P of FARKAS_PRESETS)
    for (const r of [0.5, 3])
      for (const t of angles) {
        const c = polar(r, t);
        const res = farkas(P.rows, c);
        if (res.system === 2) {
          assert.ok(res.y.every((v) => v >= 0), `${P.id} y=${res.y}`);
          closeV(combine(P.rows, res.y), c, 1e-9);
        } else {
          assert.ok(res.Ax.every((v) => v <= 1e-9), `${P.id} Ax=${res.Ax}`);
          assert.ok(res.cx > 0, `${P.id} cᵀx=${res.cx}`);
          closeV(res.Ax, applyA(P.rows, res.x));
        }
      }
});

test("exactly one alternative holds: a system-1 certificate rules out every weight vector found by brute force", () => {
  // Grid of y ≥ 0 for the lecture rows. When a certificate x exists, every cone point Aᵀy has
  // (Aᵀy)ᵀx ≤ 0 (the first half of the proof), and no grid y reproduces c.
  const grid = [];
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) for (let k = 0; k <= 12; k++) grid.push([i / 4, j / 4, k / 4]);
  for (const t of angles.filter((_, k) => k % 12 === 0)) {
    const c = polar(3, t);
    const res = farkas(LECTURE.rows, c);
    if (res.system === 1) {
      for (const y of grid) {
        assert.ok(dot(combine(LECTURE.rows, y), res.x) <= 1e-9, "a cone point on the side of x");
        assert.ok(norm(sub(combine(LECTURE.rows, y), c)) > 1e-6, "brute force found weights despite a certificate");
      }
    } else {
      // System 2 holds, so no x can satisfy system 1: test many unit x.
      for (const s of angles.filter((_, k) => k % 6 === 0)) {
        const x = polar(1, s);
        const ok1 = applyA(LECTURE.rows, x).every((v) => v <= 0) && dot(c, x) > 1e-12;
        assert.ok(!ok1, `both systems hold at c=${c}, x=${x}`);
      }
    }
  }
});

test("the lecture's worked example: c=(1,2) has y=(1,1,0), c=(3,0) has certificate along (1,−2)", () => {
  const a = farkas(LECTURE.rows, [1, 2]);
  assert.equal(a.system, 2);
  closeV(combine(LECTURE.rows, a.y), [1, 2]);
  closeV(a.y, [1, 1, 0]);

  const b = farkas(LECTURE.rows, [3, 0]);
  assert.equal(b.system, 1);
  // x = c − x0 is a positive multiple of the chapter's (1,−2)
  close(b.x[0] * -2 - b.x[1] * 1, 0);
  assert.ok(b.x[0] > 0);
  const k = b.x[0];
  closeV(b.Ax.map((v) => v / k), [0, -3, -1]);
  close(b.cx / k, 3);
  // The projection lies on the edge a1, at 6/5 a1
  closeV(b.x0, [2.4, 1.2]);
  // a3 = ⅔ a1 + ⅓ a2
  closeV(combine(LECTURE.rows, [2 / 3, 1 / 3, 0]), LECTURE.rows[2]);
});

test("the projection satisfies the projection test, so the wall passes through the origin", () => {
  for (const P of FARKAS_PRESETS)
    for (const t of angles.filter((_, k) => k % 5 === 0)) {
      const c = polar(2, t);
      const x0 = projectOntoCone(P.rows, c);
      const p = sub(c, x0);
      close(dot(p, x0), 0, 1e-9, `α=pᵀx0=${dot(p, x0)} for ${P.id}`);
      // (c − x0)ᵀ(z − x0) ≤ 0 for every z in the cone, tested on the generators and their multiples
      for (const a of P.rows) for (const s of [0, 0.5, 2, 10]) assert.ok(dot(p, sub([s * a[0], s * a[1]], x0)) <= 1e-9);
    }
});

test("edge cases: whole plane never has a certificate, half plane and line have the expected ones", () => {
  for (const t of angles) assert.equal(farkas(WHOLE_PLANE.rows, polar(1, t)).system, 2);
  for (const t of angles) {
    const c = polar(1, t);
    const res = farkas(HALF_PLANE.rows, c);
    assert.equal(res.system, c[1] >= -1e-9 ? 2 : 1, `half plane at ${t}`);
    if (res.system === 1) {
      // the certificate points straight down, (0, c2)
      close(res.x[0], 0);
      assert.ok(res.x[1] < 0);
    }
  }
  for (const t of angles) {
    const c = polar(1, t);
    const res = farkas(LINE.rows, c);
    const onLine = Math.abs(c[0] - c[1]) <= 1e-9;
    assert.equal(res.system, onLine ? 2 : 1);
    if (res.system === 1) LINE.rows.forEach((a) => close(dot(a, res.x), 0)); // both rows are orthogonal to x
  }
  assert.equal(coneWeights(LECTURE.rows, [0, 0]).every((v) => v === 0), true);
});

test("the shaded sectors agree with the membership test", () => {
  const inSectors = (secs, t) => secs.some(([s, e]) => [t, t + 2 * Math.PI].some((u) => u > s + 1e-6 && u < e - 1e-6));
  for (const P of FARKAS_PRESETS) {
    const secs = coneSectors(P.rows);
    for (const t of angles) {
      const member = coneWeights(P.rows, polar(1, t)) !== null;
      if (inSectors(secs, t)) assert.ok(member, `${P.id} sector point outside the cone at ${t}`);
      // a cone point not in any open sector must be on a generator ray
      if (member && !inSectors(secs, t)) assert.ok(P.rows.some((a) => Math.abs(Math.atan2(a[1], a[0]) - Math.atan2(Math.sin(t), Math.cos(t))) < 1e-6 || Math.abs(Math.abs(Math.atan2(a[1], a[0]) - Math.atan2(Math.sin(t), Math.cos(t))) - 2 * Math.PI) < 1e-6));
    }
  }
  assert.deepEqual(coneSectors(WHOLE_PLANE.rows), [[0, 2 * Math.PI]]);
  assert.deepEqual(coneSectors(LINE.rows), []);
  const half = coneSectors(HALF_PLANE.rows);
  close(half.reduce((s, [a, b]) => s + b - a, 0), Math.PI);
});
