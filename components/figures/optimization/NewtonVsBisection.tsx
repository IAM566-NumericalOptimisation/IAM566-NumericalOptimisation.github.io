"use client";

import { LaTeX, Line, Plot, Point, Polyline } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { BRACKET, SQRT2_EQ, STARTS, bisection, bisectionBound, errors, logErr, newton } from "@/lib/optimization/rootFinding";

// Chapter 8. Bisection and Newton's method on g(x) = x² − 2: a guaranteed linear rate
// against a fast but only local quadratic one.

const E = SQRT2_EQ;
const R = E.root;
const [A1, B1] = BRACKET;
const N = 16; // steps shown
const X: [number, number] = [-2.4, 3.3];
const Y: [number, number] = [-3.1, 6];
const ROW = -2.55; // height of the bracket bar in the top panel
const KX: [number, number] = [-1.1, N + 1.6];
const KY: [number, number] = [-16.4, 1.6];
const FLOOR = -15;
const CYCLE = [STARTS.good, STARTS.nearFlat, STARTS.good, STARTS.negative];
const inView = (x: number) => x > X[0] && x < X[1];

export function NewtonVsBisection() {
  const [n, setN] = useState(0);
  const [x0, setX0] = useState<number>(STARTS.good);
  const [hold, setHold] = useState(0);
  const [cycle, setCycle] = useState(0);

  const bis = bisection(E.g, A1, B1, N);
  const run = newton(E, x0, N);
  const xs = run.xs.slice(0, n + 1);
  const shown = xs.length - 1; // Newton steps actually taken
  const ne = errors(xs, R);
  const cur = bis[n]; // [a_{n+1}, b_{n+1}] and c_{n+1}
  const xn = xs[shown];

  const step = () => setN((m) => Math.min(N, m + 1));
  const reset = () => {
    setN(0);
    setHold(0);
  };
  const choose = (v: number) => {
    setX0(v);
    reset();
  };
  const auto = useAutoplay(() => {
    if (n < N) return step();
    if (hold < 3) return setHold(hold + 1);
    const next = (cycle + 1) % CYCLE.length;
    setCycle(next);
    setX0(CYCLE[next]);
    reset();
  }, 750);

  const ratio = shown >= 1 && ne[shown - 1] > 1e-7 ? ne[shown] / ne[shown - 1] ** 2 : NaN;
  const target = Math.abs(xn + R) < 1e-6 ? "-\\sqrt2" : Math.abs(xn - R) < 1e-6 ? "\\sqrt2" : null;
  const newtonState =
    run.stopped === "flat tangent" && n >= run.xs.length - 1 && n > 0
      ? "g'(x_k)=0,\\ \\text{Newton stops}"
      : target === "-\\sqrt2"
        ? "\\text{converged to }-\\sqrt2\\notin[a_1,b_1]"
        : !inView(xn)
          ? `x_{${shown}}=${fmt(xn, 2)}\\ \\text{is off the plot}`
          : target
            ? "\\text{converged to }\\sqrt2"
            : "\\text{iterating}";
  const bad = target === "-\\sqrt2" || (run.stopped !== null && n >= run.xs.length - 1 && n > 0);

  // Newton's tangent at x_k drawn from (x_k, g(x_k)) down to (x_{k+1}, 0)
  const tangents = xs.slice(0, -1).map((x, k) => ({ x, gx: E.g(x), next: xs[k + 1], k }));
  const lastK = Math.min(n + 1, N + 1);

  return (
    <div ref={auto.ref}>
      <Stage
        hint={auto.playing ? "both methods step by themselves and the Newton start changes each run, touch to take over" : "press Step, or move the Newton start first"}
        controls={
          <>
            <Slider tex="x_0" value={x0} min={-1.5} max={2.5} step={0.05} onChange={setX0} />
            <Action primary onClick={step}>
              Step
            </Action>
            <Action onClick={reset}>Reset</Action>
            <Action tex="x_0=2" onClick={() => choose(STARTS.good)} pressed={x0 === STARTS.good} />
            <Action tex="x_0=0.1" onClick={() => choose(STARTS.nearFlat)} pressed={x0 === STARTS.nearFlat} />
            <Action tex="x_0=-0.5" onClick={() => choose(STARTS.negative)} pressed={x0 === STARTS.negative} />
          </>
        }
        readout={
          <Readout
            tex={`[a_{${n + 1}},b_{${n + 1}}]=[${fmt(cur.a, 5)},\\,${fmt(cur.b, 5)}],\\quad c_{${n + 1}}=${fmt(cur.c, 6)},\\quad x_{${shown}}=${fmt(xn, 6)}`}
            items={[
              { label: "steps taken", tex: String(n) },
              { label: "bisection error and bound", tex: `${fmt(Math.abs(cur.c - R), 7)}\\le ${fmt(bisectionBound(A1, B1, n + 1), 7)}`, tone: "teal" },
              { label: "Newton error", tex: ne[shown] < 1e-15 ? "<10^{-15}" : ne[shown] < 1e-3 ? `${ne[shown].toExponential(1).replace(/e([-+]\d+)/, "\\times10^{$1}")}` : fmt(ne[shown], 4), tone: bad ? "copper" : "teal" },
              { label: "Newton ratio", tex: Number.isFinite(ratio) && !bad ? `\\frac{|e_{${shown}}|}{|e_{${shown - 1}}|^2}=${fmt(ratio, 4)}\\to\\tfrac{1}{2\\sqrt2}\\approx0.3536` : "\\text{not shown}" },
              { label: "Newton", tex: newtonState, tone: bad ? "copper" : "blue" },
            ]}
          />
        }
        caption={
          <>
            <strong>How fast do bisection and Newton&apos;s method close in on the root, and which one can be trusted from any start?</strong> Both methods solve the
            chapter&apos;s equation <Tex tex="g(x)=x^2-2=0" />, which is <Tex tex="f'(x)=0" /> for <Tex tex="f(x)=\tfrac13x^3-2x" />, with target <Tex tex="x^*=\sqrt2" />. In the top
            panel the teal bar is the bisection interval <Tex tex="[a_k,b_k]" /> started from <Tex tex="[a_1,b_1]=[0,2]" />, with its midpoint <Tex tex="c_k" />, and the copper
            segments are Newton&apos;s tangent lines, each meeting the axis at the next iterate <Tex tex="x_{k+1}=x_k-g(x_k)/g'(x_k)" />. The bottom panel plots{" "}
            <Tex tex="\log_{10}|e_k|" /> against <Tex tex="k" />. Bisection follows the dashed bound <Tex tex="(b_1-a_1)/2^k" />, a straight line that gains about 0.3 digits per step,
            while Newton from <Tex tex="x_0=2" /> bends downward and roughly doubles its correct digits per step. From <Tex tex="x_0=0.1" />, close to the flat tangent at{" "}
            <Tex tex="x=0" />, the first step overshoots to <Tex tex="x_1=10.05" />, and over the next two steps the error shrinks only by factors near 0.4, no better than bisection, before the quadratic phase starts. From <Tex tex="x_0=-0.5" /> Newton
            converges quadratically to the other root <Tex tex="-\sqrt2" />, a local maximizer of <Tex tex="f" />, while bisection stays inside <Tex tex="[0,2]" /> on every run. Errors
            below <Tex tex="10^{-15}" /> are drawn on the floor line, since double precision cannot resolve them. Three starts on one equation illustrate the local convergence
            theorem and do not establish the size of the region where Newton&apos;s method converges.
          </>
        }
      >
        <Plane x={X} y={Y} height={300} stretch grid={false}>
          <Line.Segment point1={[X[0], 0]} point2={[X[1], 0]} color={C.faint} weight={1} />
          <Line.Segment point1={[0, Y[0]]} point2={[0, Y[1]]} color={C.faint} weight={1} />
          <Plot.OfX y={E.g} color={C.blue} weight={2.5} domain={X} />
          <LaTeX at={[2.95, 4.2]} tex="g" color={C.blue} />
          {/* the two roots */}
          <Point x={R} y={0} color={C.ink} svgCircleProps={{ r: 3 }} />
          <Point x={-R} y={0} color={C.muted} svgCircleProps={{ r: 3 }} />
          <LaTeX at={[R + 0.18, 0.55]} tex="\scriptstyle\sqrt2" color={C.ink} />
          <LaTeX at={[-R - 0.1, 0.55]} tex="\scriptstyle-\sqrt2" color={C.muted} />
          {/* bisection: the first bracket faint, the current one strong */}
          <Line.Segment point1={[A1, ROW]} point2={[B1, ROW]} color={C.teal} weight={2} opacity={0.25} />
          <Line.Segment point1={[cur.a, Y[0]]} point2={[cur.a, Y[1]]} color={C.teal} weight={1} opacity={0.35} style="dashed" />
          <Line.Segment point1={[cur.b, Y[0]]} point2={[cur.b, Y[1]]} color={C.teal} weight={1} opacity={0.35} style="dashed" />
          <Line.Segment point1={[cur.a, ROW]} point2={[cur.b, ROW]} color={C.teal} weight={7} opacity={0.8} />
          <Point x={cur.c} y={ROW} color={C.ink} svgCircleProps={{ r: 3 }} />
          <LaTeX at={[A1 - 0.55, ROW]} tex={`\\scriptstyle [a_{${n + 1}},b_{${n + 1}}]`} color={C.teal} />
          {/* Newton: vertical to the graph, tangent down to the axis */}
          {tangents.map((t) => (
            <g key={t.k} opacity={t.k === shown - 1 ? 1 : 0.45}>
              <Line.Segment point1={[t.x, 0]} point2={[t.x, t.gx]} color={C.faint} weight={1} style="dashed" />
              <Line.Segment point1={[t.x, t.gx]} point2={[t.next, 0]} color={C.copper} weight={2} />
            </g>
          ))}
          {xs.map((x, k) => (inView(x) ? <Point key={k} x={x} y={0} color={k === shown ? C.copper : C.muted} svgCircleProps={{ r: k === shown ? 5 : 3 }} /> : null))}
          {inView(xn) ? <LaTeX at={[xn, -0.6]} tex={`x_{${shown}}`} color={C.copper} /> : <LaTeX at={[xn > 0 ? 2.3 : -1.6, 5]} tex={`x_{${shown}}=${fmt(xn, 2)}\\ ${xn > 0 ? "\\to" : "\\leftarrow"}`} color={C.copper} />}
        </Plane>
        <Plane x={KX} y={KY} height={210} stretch grid={false}>
          {[0, -5, -10, -15].map((p) => (
            <g key={p}>
              <Line.Segment point1={[0, p]} point2={[N + 1, p]} color={C.faint} weight={1} opacity={p === FLOOR ? 0.8 : 0.4} style={p === FLOOR ? "dashed" : "solid"} />
              <LaTeX at={[-0.6, p]} tex={`\\scriptstyle 10^{${p}}`} color={C.muted} />
            </g>
          ))}
          <Line.Segment point1={[0, KY[0] + 0.3]} point2={[0, KY[1]]} color={C.faint} weight={1} />
          {Array.from({ length: N / 4 + 1 }, (_, i) => i * 4).map((k) => (
            <LaTeX key={k} at={[k, KY[0] + 0.6]} tex={`\\scriptstyle ${k}`} color={C.muted} />
          ))}
          <LaTeX at={[N + 1.25, KY[0] + 0.6]} tex="\scriptstyle k" color={C.muted} />
          {/* the bisection bound (b_1 − a_1)/2^k for k = 1, …, N + 1 */}
          <Plot.OfX y={(k) => Math.log10(B1 - A1) - k * Math.log10(2)} domain={[1, N + 1]} color={C.teal} weight={1.2} style="dashed" opacity={0.7} />
          <Polyline points={bis.slice(0, lastK).map((s) => [s.k, logErr(Math.abs(s.c - R), FLOOR)] as [number, number])} color={C.teal} weight={1.5} fillOpacity={0} />
          {bis.slice(0, lastK).map((s) => (
            <Point key={s.k} x={s.k} y={logErr(Math.abs(s.c - R), FLOOR)} color={C.teal} svgCircleProps={{ r: 3 }} />
          ))}
          {xs.length > 1 ? <Polyline points={ne.map((e, k) => [k, logErr(e, FLOOR)] as [number, number])} color={C.copper} weight={2} fillOpacity={0} /> : null}
          {ne.map((e, k) => (
            <Point key={k} x={k} y={logErr(e, FLOOR)} color={C.copper} svgCircleProps={{ r: 3.5 }} />
          ))}
          <LaTeX at={[N - 2, -6.2]} tex="\scriptstyle\text{bisection}" color={C.teal} />
          <LaTeX at={[N - 2, -12.6]} tex="\scriptstyle\text{Newton}" color={C.copper} />
        </Plane>
      </Stage>
    </div>
  );
}
