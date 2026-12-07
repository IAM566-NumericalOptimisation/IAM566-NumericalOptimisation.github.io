"use client";

import { LaTeX, Line, Plot, Point, Vector, useMovablePoint } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Segmented, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { quadLevel } from "@/lib/convex/levels";
import { CIRCLES, ELLIPSES, decreaseInterval, directionReport, qgrad, qval, tangents, unit, type Quad } from "@/lib/optimization/geometry";
import { add, norm, scale, type V2 } from "@/lib/optimization/linalg";

// Chapter 3. Which directions decrease f at a point, and for which step lengths?

const CENTER: V2 = [1, -2];
const X: V2 = [-2.5, 4.5];
const Y: V2 = [-5, 1];
const START: V2 = [2.5, -1];
const snap = (v: number) => Math.round(v * 4) / 4;

export function GradientLevelCurves() {
  const [which, setWhich] = useState<"circles" | "ellipses">("ellipses");
  const q: Quad = which === "circles" ? CIRCLES : ELLIPSES;
  const pt = useMovablePoint(START, { color: C.blue, constrain: ([a, b]) => [Math.min(X[1] - 0.25, Math.max(X[0] + 0.25, snap(a))), Math.min(Y[1] - 0.25, Math.max(Y[0] + 0.25, snap(b)))] });
  const x = pt.point as V2;
  const [theta, setTheta] = useState(3.6);
  const [t, setT] = useState(0.5);
  const auto = useAutoplay(() => setTheta((v) => (v + 0.012) % (2 * Math.PI)), 40);
  const p = unit(theta);
  const r = directionReport(q, x, p, t);
  const g = qgrad(q, x);
  const gn = norm(g);
  const tan = tangents(g);
  const dec = decreaseInterval(q, x, p);
  const lam: V2 = [q.Q[0][0], q.Q[1][1]];
  const fx = qval(q, x);
  const levels = [0.5, 2, 4.5, 8, 12.5];

  const setDir = (v: V2) => setTheta(((Math.atan2(v[1], v[0]) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
  const reset = () => {
    pt.setPoint(START);
    setTheta(3.6);
    setT(0.5);
  };
  const tip = add(x, scale(1.6, p));
  const gArrow = gn > 0 ? scale(Math.min(1.6, 0.5 * gn) / gn, g) : ([0, 0] as V2);
  const trial = add(x, scale(t, p));

  return (
    <div ref={auto.ref}>
    <Stage
      hint={auto.playing ? "the direction turns by itself, drag or slide to take over" : "drag the blue point, then turn the direction"}
      controls={
        <>
          <Segmented
            label="function"
            value={which}
            onChange={setWhich}
            options={[
              { value: "circles", text: "lecture example" },
              { value: "ellipses", text: "stretched" },
            ]}
          />
          <Slider tex="\theta" value={theta} min={0} max={6.28} step={0.01} onChange={setTheta} show={`${fmt((theta * 180) / Math.PI, 0)}^\\circ`} />
          <Slider tex="t" value={t} min={0} max={4} step={0.05} onChange={setT} />
          <Action onClick={() => gn > 0 && setDir(scale(-1, g))}>Steepest</Action>
          <Action onClick={() => tan && setDir(tan[0])}>Tangent</Action>
          <Action onClick={reset}>Reset</Action>
        </>
      }
      readout={
        <Readout
          tex={`\\nabla f(x)^Tp = ${fmt(r.slope)},\\qquad p^TQp = ${fmt(r.curvature)},\\qquad f(x+tp)-f(x) = ${fmt(r.change)}`}
          items={[
            { label: "first order", tex: `\\text{${r.firstOrder}}`, tone: r.firstOrder === "descent" ? "teal" : "copper" },
            { label: "f decreases for", tex: dec ? `0<t<${fmt(dec[1], 2)}` : "\\text{no } t>0", tone: "blue" },
            { label: "f(x)", tex: fmt(fx) },
          ]}
        />
      }
      caption={
        <>
          <strong>Which directions decrease f at a point, and for which step lengths?</strong> The grey curves are level sets of <Tex tex={`f(x)=${q.tex}`} />, centred at{" "}
          <Tex tex="(1,-2)" />. The ink arrow is <Tex tex="\nabla f(x)" />, drawn shortened, and it crosses the level set through <Tex tex="x" /> at a right angle. The copper arrow
          is the unit direction <Tex tex="p" /> and the copper dot is <Tex tex="x+tp" />. A direction with <Tex tex="\nabla f(x)^Tp<0" /> decreases f for small <Tex tex="t" />{" "}
          only. For this quadratic the change is exactly <Tex tex="t\,\nabla f(x)^Tp+\tfrac12t^2p^TQp" />, so a long step overshoots. The tangent direction has zero slope and still
          increases f, because the first-order term says nothing about the second. The figure checks one quadratic and proves nothing about other functions.
        </>
      }
    >
      <Plane x={X} y={Y} height={400}>
        {levels.map((c) =>
          quadLevel(lam[0], lam[1], 0, c, 8).map((piece, i) => (
            <Plot.Parametric key={`${c}-${i}`} xy={(s) => add(CENTER, piece.xy(s))} domain={piece.domain} color={C.faint} weight={1} opacity={0.7} />
          )),
        )}
        {fx + 5 > 1e-9
          ? quadLevel(lam[0], lam[1], 0, fx + 5, 12).map((piece, i) => (
              <Plot.Parametric key={`x-${i}`} xy={(s) => add(CENTER, piece.xy(s))} domain={piece.domain} color={C.blue} weight={1.6} opacity={0.6} />
            ))
          : null}
        {tan ? <Line.Segment point1={add(x, scale(-1.4, tan[0]))} point2={add(x, scale(1.4, tan[0]))} color={C.blue} weight={1} style="dashed" opacity={0.7} /> : null}
        <Point x={CENTER[0]} y={CENTER[1]} color={C.ink} svgCircleProps={{ r: 3 }} />
        {gn > 0 ? (
          <>
            <Vector tail={x} tip={add(x, gArrow)} color={C.ink} weight={2.5} />
            <LaTeX at={add(x, scale(1.25, gArrow))} tex="\nabla f" color={C.ink} />
          </>
        ) : null}
        <Vector tail={x} tip={tip} color={C.copper} weight={3} />
        <LaTeX at={add(x, scale(1.9, p))} tex="p" color={C.copper} />
        <Line.Segment point1={x} point2={trial} color={C.copper} weight={1} opacity={0.5} />
        <Point x={trial[0]} y={trial[1]} color={C.copper} />
        {pt.element}
        <LaTeX at={[x[0] - 0.3, x[1] - 0.3]} tex="x" color={C.blue} />
      </Plane>
    </Stage>
    </div>
  );
}
