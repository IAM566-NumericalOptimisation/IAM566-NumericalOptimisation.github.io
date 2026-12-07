"use client";

import { LaTeX, Line, Plot, Point, useMovablePoint } from "mafs";
import { useRef, useState } from "react";
import { Action, C, Plane, Readout, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { LECTURE_TOWNS, distMinimizer, distMinimum, sqMinimizer, sumDist, sumDistDeriv, sumSq, sumSqDeriv, type Towns } from "@/lib/optimization/busStop";

// Chapter 1. Where should the stop go on a straight highway, and does squaring the distances move it?

const L = LECTURE_TOWNS.L;
const X: [number, number] = [-2, 14];
const XMIN = -1.5;
const XMAX = 13.5;
const HEIGHTS = [3, 6, 1, 7]; // a cycles through these during the autoplay, b stays
const snap = (v: number) => Math.round(v * 20) / 20;

/** A y-range for a graph of g on X, with a margin. */
function yRange(g: (x: number) => number, lo: number): [number, number] {
  const hi = Math.max(g(X[0]), g(X[1]));
  const span = hi - lo;
  return [lo - 0.18 * span, hi + 0.12 * span];
}

export function BusStop() {
  const [a, setA] = useState(LECTURE_TOWNS.a);
  const [b, setB] = useState(LECTURE_TOWNS.b);
  const t: Towns = { a, b, L };
  const pt = useMovablePoint([1, 0], { color: C.blue, constrain: ([u]) => [Math.min(XMAX, Math.max(XMIN, snap(u))), 0] });
  const x = pt.point[0];
  const dir = useRef(1);
  const cycle = useRef(0);

  const auto = useAutoplay(() => {
    let nx = x + dir.current * 0.08;
    if (nx >= XMAX) {
      nx = XMAX;
      dir.current = -1;
    } else if (nx <= XMIN) {
      nx = XMIN;
      dir.current = 1;
      cycle.current = (cycle.current + 1) % HEIGHTS.length;
      setA(HEIGHTS[cycle.current]);
    }
    pt.setPoint([nx, 0]);
  }, 40);

  const xs = distMinimizer(t);
  const fs = distMinimum(t);
  const xm = sqMinimizer(t);
  const fx = sumDist(t, x);
  const hx = sumSq(t, x);
  const fY = yRange((s) => sumDist(t, s), fs);
  const hY = yRange((s) => sumSq(t, s), sumSq(t, xm));
  const lecture = () => {
    setA(LECTURE_TOWNS.a);
    setB(LECTURE_TOWNS.b);
    cycle.current = 0;
  };

  return (
    <div ref={auto.ref}>
      <Stage
        hint={auto.playing ? "the stop sweeps along the highway and town A changes height, touch to take over" : "drag P along the highway or change the heights a and b"}
        controls={
          <>
            <Slider tex="x" value={x} min={XMIN} max={XMAX} step={0.05} onChange={(v) => pt.setPoint([v, 0])} />
            <Slider tex="a" value={a} min={0.5} max={7} step={0.25} onChange={setA} />
            <Slider tex="b" value={b} min={0.5} max={7} step={0.25} onChange={setB} />
            <Action onClick={lecture}>Lecture example</Action>
            <Action onClick={() => setA(b)} tex="a=b" />
            <Action onClick={() => pt.setPoint([snap(xs), 0])} tex="x=x^*" />
          </>
        }
        readout={
          <Readout
            tex={`f(x)=${fmt(fx, 3)},\\quad f'(x)=${fmt(sumDistDeriv(t, x), 3)},\\qquad h(x)=${fmt(hx, 2)},\\quad h'(x)=4x-2L=${fmt(sumSqDeriv(t, x), 2)}`}
            items={[
              { label: "minimizer of f", tex: `x^*=\\tfrac{aL}{a+b}=${fmt(xs, 3)}`, tone: "teal" },
              { label: "minimum of f", tex: `\\bigl((a+b)^2+L^2\\bigr)^{1/2}=${fmt(fs, 3)}`, tone: "teal" },
              { label: "minimizer of h", tex: `\\tfrac L2=${fmt(xm)}`, tone: "copper" },
              { label: "extra way at the midpoint", tex: `f(\\tfrac L2)-f(x^*)=${fmt(sumDist(t, xm) - fs, 3)}`, tone: "blue" },
            ]}
          />
        }
        caption={
          <>
            <strong>Where should the stop go, and does squaring the distances move it?</strong> The highway is the <Tex tex="x" />-axis, the towns are <Tex tex="A=(0,a)" /> and{" "}
            <Tex tex="B=(L,b)" /> with <Tex tex="L=12" />, and the stop is <Tex tex="P=(x,0)" />. The upper graph is{" "}
            <Tex tex="f(x)=(x^2+a^2)^{1/2}+\bigl((L-x)^2+b^2\bigr)^{1/2}" />, minimized at <Tex tex="x^*=aL/(a+b)" />, where the two roads make equal angles with the highway. The
            dashed line from the mirror image <Tex tex="(0,-a)" /> of <Tex tex="A" /> to <Tex tex="B" /> crosses the highway at <Tex tex="x^*" />, and its length{" "}
            <Tex tex="\bigl((a+b)^2+L^2\bigr)^{1/2}" /> is <Tex tex="f(x^*)" />. The lower graph is <Tex tex="h(x)=(x^2+a^2)+\bigl((L-x)^2+b^2\bigr)" />, minimized at the midpoint{" "}
            <Tex tex="L/2" /> whatever <Tex tex="a" /> and <Tex tex="b" /> are. Changing a height moves <Tex tex="x^*" /> and leaves <Tex tex="L/2" /> in place, so the two stops agree
            only when <Tex tex="a=b" />. The figure treats a straight highway and two towns only, and says nothing about a curved highway <Tex tex="F(x,y)=0" />.
          </>
        }
      >
        <Plane x={X} y={[-7.5, 7.8]} height={290} grid={false}>
          <Line.Segment point1={[X[0] - 2, 0]} point2={[X[1] + 2, 0]} color={C.muted} weight={2} />
          <Line.Segment point1={[0, -a]} point2={[L, b]} color={C.faint} weight={1.2} style="dashed" />
          <Line.Segment point1={[0, 0]} point2={[0, -a]} color={C.faint} weight={1} style="dashed" opacity={0.6} />
          <Point x={0} y={-a} color={C.faint} svgCircleProps={{ r: 3 }} />
          <LaTeX at={[-0.9, -a]} tex="(0,-a)" color={C.muted} />
          <Line.Segment point1={[0, a]} point2={[x, 0]} color={C.blue} weight={2.2} />
          <Line.Segment point1={[x, 0]} point2={[L, b]} color={C.blue} weight={2.2} />
          <Point x={xs} y={0} color={C.teal} svgCircleProps={{ r: 5 }} />
          <LaTeX at={[xs, -0.9]} tex="x^*" color={C.teal} />
          <Point x={xm} y={0} color={C.copper} svgCircleProps={{ r: 5 }} />
          <LaTeX at={[xm, 0.9]} tex="L/2" color={C.copper} />
          <Point x={0} y={a} color={C.ink} />
          <LaTeX at={[-0.7, a + 0.6]} tex="A" color={C.ink} />
          <Point x={L} y={b} color={C.ink} />
          <LaTeX at={[L + 0.6, b + 0.6]} tex="B" color={C.ink} />
          {pt.element}
          <LaTeX at={[x - 0.5, -0.8]} tex="P" color={C.blue} />
        </Plane>
        <Plane x={X} y={fY} height={150} grid={false} stretch>
          <Line.Segment point1={[xs, fY[0]]} point2={[xs, fs]} color={C.teal} weight={1} style="dashed" />
          <Plot.OfX y={(s) => sumDist(t, s)} color={C.teal} weight={2.5} domain={X} />
          <Point x={xs} y={fs} color={C.teal} />
          <Point x={x} y={fx} color={C.blue} />
          <Line.Segment point1={[x, fY[0]]} point2={[x, fx]} color={C.blue} weight={1} opacity={0.5} />
          <LaTeX at={[X[0] + 1.1, fY[1] - 0.15 * (fY[1] - fY[0])]} tex="f(x)" color={C.teal} />
          <LaTeX at={[xs + 1.3, fs - 0.08 * (fY[1] - fY[0])]} tex={fmt(fs, 2)} color={C.teal} />
        </Plane>
        <Plane x={X} y={hY} height={150} grid={false} stretch>
          <Line.Segment point1={[xm, hY[0]]} point2={[xm, sumSq(t, xm)]} color={C.copper} weight={1} style="dashed" />
          <Plot.OfX y={(s) => sumSq(t, s)} color={C.copper} weight={2.5} domain={X} />
          <Point x={xm} y={sumSq(t, xm)} color={C.copper} />
          <Point x={x} y={hx} color={C.blue} />
          <Line.Segment point1={[x, hY[0]]} point2={[x, hx]} color={C.blue} weight={1} opacity={0.5} />
          <LaTeX at={[X[0] + 1.1, hY[1] - 0.15 * (hY[1] - hY[0])]} tex="h(x)" color={C.copper} />
          <LaTeX at={[xm + 1.3, sumSq(t, xm) - 0.08 * (hY[1] - hY[0])]} tex={fmt(sumSq(t, xm), 2)} color={C.copper} />
        </Plane>
      </Stage>
    </div>
  );
}
