"use client";

import { LaTeX, Line, Point, Polygon, Vector, useMovablePoint } from "mafs";
import { useState, type ReactNode } from "react";
import { Action, C, Plane, Readout, Segmented, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { admissible, affinelyIndependent, combine, conicHull, type Mode } from "@/lib/optimization/geometry";
import { sub, type V2 } from "@/lib/optimization/linalg";

// Chapter 4. Which points can a combination of a1, a2, a3 reach, and what do the coefficients have to satisfy?

const X: V2 = [-4, 4];
const Y: V2 = [-3, 3.5];
const FAR = 40;
const A0: [V2, V2, V2] = [
  [1, 0.5],
  [2.5, 2],
  [0.5, 2.5],
];
const COLLINEAR: [V2, V2, V2] = [
  [-2, -1],
  [0, 0],
  [2, 1],
];
const snap = (v: number) => Math.round(v * 2) / 2;
const clamp = ([a, b]: V2): V2 => [Math.min(X[1] - 0.5, Math.max(X[0] + 0.5, snap(a))), Math.min(Y[1] - 0.5, Math.max(Y[0] + 0.5, snap(b)))];

const RULES: Record<Mode, string> = {
  convex: "\\lambda_i\\ge0,\\ \\textstyle\\sum_i\\lambda_i=1",
  affine: "\\textstyle\\sum_i\\lambda_i=1",
  conic: "\\lambda_i\\ge0",
};

export function CombinationExplorer() {
  const a1 = useMovablePoint(A0[0], { color: C.ink, constrain: clamp });
  const a2 = useMovablePoint(A0[1], { color: C.ink, constrain: clamp });
  const a3 = useMovablePoint(A0[2], { color: C.ink, constrain: clamp });
  const pts: [V2, V2, V2] = [a1.point as V2, a2.point as V2, a3.point as V2];
  const [mode, setMode] = useState<Mode>("convex");
  const [l1, setL1] = useState(0.3);
  const [l2, setL2] = useState(0.3);
  const [l3free, setL3] = useState(0.4);
  const [phase, setPhase] = useState(0);
  const auto = useAutoplay(() => {
    const next = phase + 0.025;
    const loops = Math.floor(next / (2 * Math.PI));
    if (loops !== Math.floor(phase / (2 * Math.PI))) setMode((m) => (m === "convex" ? "affine" : m === "affine" ? "conic" : "convex"));
    setPhase(next);
    // a loop of coefficients that passes inside and outside the admissible set
    setL1(0.33 + 0.75 * Math.cos(next));
    setL2(0.33 + 0.75 * Math.sin(next));
    setL3(0.45 + 0.65 * Math.cos(2 * next + 1));
  }, 40);
  // in the convex and affine modes λ3 is fixed by the sum condition; in the conic mode it is free
  const l3 = mode === "conic" ? l3free : 1 - l1 - l2;
  const lam: [number, number, number] = [l1, l2, l3];
  const z = combine(pts, lam);
  const ad = admissible(mode, lam);
  const indep = affinelyIndependent(pts);
  const cone = conicHull(pts);

  const place = (P: [V2, V2, V2]) => {
    a1.setPoint(P[0]);
    a2.setPoint(P[1]);
    a3.setPoint(P[2]);
  };
  const reset = () => {
    place(A0);
    setL1(0.3);
    setL2(0.3);
    setL3(0.4);
  };

  const ray = (th: number): V2 => [FAR * Math.cos(th), FAR * Math.sin(th)];
  let region: ReactNode = null;
  if (mode === "convex") {
    region = <Polygon points={pts} color={C.teal} fillOpacity={0.18} strokeOpacity={0.8} weight={1.5} />;
  } else if (mode === "affine") {
    if (indep) region = <Polygon points={[[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]]} color={C.teal} fillOpacity={0.08} strokeOpacity={0} />;
    else {
      const d = sub(pts[2], pts[0]).some((v) => v !== 0) ? sub(pts[2], pts[0]) : sub(pts[1], pts[0]);
      if (d[0] !== 0 || d[1] !== 0) region = <Line.ThroughPoints point1={pts[0]} point2={[pts[0][0] + d[0], pts[0][1] + d[1]]} color={C.teal} weight={3} opacity={0.6} />;
    }
  } else {
    if (cone.kind === "plane") region = <Polygon points={[[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]]} color={C.teal} fillOpacity={0.08} strokeOpacity={0} />;
    else if (cone.kind === "halfplane") region = <Polygon points={[[0, 0], ray(cone.from), ray(cone.from + Math.PI / 2), ray(cone.from + Math.PI)]} color={C.teal} fillOpacity={0.12} strokeOpacity={0} />;
    else if (cone.kind === "wedge") {
      const steps = 24;
      const arc = Array.from({ length: steps + 1 }, (_, i) => ray(cone.from + ((cone.to - cone.from) * i) / steps));
      region = <Polygon points={[[0, 0], ...arc]} color={C.teal} fillOpacity={0.15} strokeOpacity={0} />;
    } else if (cone.kind === "ray") region = <Line.Segment point1={[0, 0]} point2={ray(cone.dir)} color={C.teal} weight={3} opacity={0.6} />;
    else if (cone.kind === "line") region = <Line.ThroughPoints point1={[0, 0]} point2={ray(cone.dir)} color={C.teal} weight={3} opacity={0.6} />;
  }

  return (
    <div ref={auto.ref}>
    <Stage
      hint={auto.playing ? "the coefficients move by themselves, drag or slide to take over" : "drag the three points, then change the coefficients"}
      controls={
        <>
          <Segmented
            label="kind of combination"
            value={mode}
            onChange={setMode}
            options={[
              { value: "convex", text: "convex" },
              { value: "affine", text: "affine" },
              { value: "conic", text: "conic" },
            ]}
          />
          <Slider tex="\lambda_1" value={l1} min={-1.5} max={2.5} step={0.05} onChange={setL1} />
          <Slider tex="\lambda_2" value={l2} min={-1.5} max={2.5} step={0.05} onChange={setL2} />
          {mode === "conic" ? <Slider tex="\lambda_3" value={l3free} min={-1.5} max={2.5} step={0.05} onChange={setL3} /> : null}
          <Action onClick={() => place(COLLINEAR)}>Collinear points</Action>
          <Action onClick={reset}>Reset</Action>
        </>
      }
      readout={
        <Readout
          tex={`z=${fmt(l1, 2)}\\,a_1${l2 < 0 ? "" : "+"}${fmt(l2, 2)}\\,a_2${l3 < 0 ? "" : "+"}${fmt(l3, 2)}\\,a_3=(${fmt(z[0], 2)},\\ ${fmt(z[1], 2)})`}
          items={[
            { label: "rule", tex: RULES[mode] },
            { label: "sum of coefficients", tex: fmt(ad.sum, 2) },
            { label: "all nonnegative", tex: ad.nonneg ? "\\text{yes}" : "\\text{no}" },
            { label: "z is such a combination", tex: ad.ok ? "\\text{yes}" : "\\text{no}", tone: ad.ok ? "teal" : "copper" },
          ]}
        />
      }
      caption={
        <>
          <strong>Which points can a combination of three points reach, and what must the coefficients satisfy?</strong> The shaded set is everything the chosen kind of
          combination can reach. A convex combination stays in the triangle. An affine combination reaches the whole plane when the points are affinely independent, and only
          the line through them when they are collinear. A conic combination fills the cone the three vectors generate, and that cone always has its apex at the origin, wherever
          the points are. In the convex and affine modes <Tex tex="\lambda_3=1-\lambda_1-\lambda_2" /> is fixed by the sum condition. The copper point <Tex tex="z" /> turns
          hollow when its coefficients break the rule. A point inside the shaded set always has some admissible coefficients, but not necessarily the ones on the sliders.
        </>
      }
    >
      <Plane x={X} y={Y} height={400}>
        {region}
        {mode === "conic"
          ? pts.map((a, i) => <Vector key={i} tail={[0, 0]} tip={a} color={C.faint} weight={1.5} />)
          : null}
        <Point x={0} y={0} color={C.ink} svgCircleProps={{ r: 3 }} />
        <LaTeX at={[-0.3, -0.3]} tex="0" color={C.ink} />
        {a1.element}
        {a2.element}
        {a3.element}
        {pts.map((a, i) => (
          <LaTeX key={i} at={[a[0] + 0.35, a[1] + 0.3]} tex={`a_${i + 1}`} color={C.ink} />
        ))}
        <Point x={z[0]} y={z[1]} color={C.copper} svgCircleProps={ad.ok ? { r: 6 } : { r: 6, style: { fill: "var(--surface)", stroke: "var(--copper)", strokeWidth: 2.5 } }} />
        <LaTeX at={[z[0] + 0.35, z[1] - 0.35]} tex="z" color={C.copper} />
      </Plane>
    </Stage>
    </div>
  );
}
