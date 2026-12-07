"use client";

import { LaTeX, Line, Plot, Point } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { quadLevel } from "@/lib/convex/levels";
import { conditioning, steepestDescent } from "@/lib/optimization/quadratic";
import { dot, norm, rotatedDiag, type V2 } from "@/lib/optimization/linalg";

// Chapter 10. How does the condition number of Q set the pace of steepest descent with exact steps?

const THETA = 0.45;
const X0: V2 = [3, 0.6];
const N = 40;

export function ConditionNumberZigzag() {
  const [kappa, setKappa] = useState(10);
  const [k, setK] = useState(0);
  const Q = rotatedDiag(1, kappa, THETA);
  const run = steepestDescent(Q, X0, N);
  const last = run.length - 1;
  const kk = Math.min(k, last);
  const cond = conditioning(Q);
  const cur = run[kk];
  const prev = kk > 0 ? run[kk - 1] : null;
  const cosPrev = prev && norm(cur.g) > 1e-12 ? dot(prev.g, cur.g) / (norm(prev.g) * norm(cur.g)) : null;
  const ratio = prev && prev.f > 0 ? cur.f / prev.f : null;
  const levels = [0.02, 0.1, 0.3, 0.7, 1.4, 2.5, 4.5].map((c) => c * run[0].f / 4.5);
  const change = (v: number) => {
    setKappa(v);
    setK(0);
  };

  const auto = useAutoplay(() => {
    const end = Math.min(last, 24);
    if (kk < end) setK(kk + 1);
    else if (kk < end + 4) setK(kk + 1); // hold on the last frame for a moment
    else {
      const order = [10, 25, 4, 50, 1];
      change(order[(order.indexOf(kappa) + 1) % order.length] ?? 10);
    }
  }, 550);

  return (
    <div ref={auto.ref}>
    <Stage
      hint={auto.playing ? "the iterations run by themselves and κ changes, touch to take over" : "choose κ, then step through the iterations"}
      controls={
        <>
          <Slider tex="\kappa" value={kappa} min={1} max={50} step={1} onChange={change} />
          <Action primary onClick={() => setK(Math.min(last, kk + 1))}>Step</Action>
          <Action onClick={() => setK(Math.min(last, kk + 10))}>Ten steps</Action>
          <Action onClick={() => change(1)}>κ = 1</Action>
          <Action onClick={() => change(10)}>Reset</Action>
        </>
      }
      readout={
        <Readout
          tex={`k=${kk},\\quad f(x_k)=${fmt(cur.f, 5)},\\quad \\alpha_k=\\frac{g_k^Tg_k}{g_k^TQg_k}=${fmt(cur.alpha)}`}
          items={[
            { label: "eigenvalues of Q", tex: `${fmt(cond.l1)},\\ ${fmt(cond.l2)}` },
            { label: "κ", tex: fmt(cond.kappa) },
            { label: "cos angle(g_{k−1}, g_k)", tex: cosPrev === null ? "\\text{—}" : `${fmt(cosPrev, 6)}${Math.abs(cosPrev) < 1e-6 ? "\\ (\\approx0)" : ""}` },
            { label: "f(x_k)/f(x_{k−1})", tex: ratio === null ? "\\text{—}" : fmt(ratio, 4), tone: "blue" },
            { label: "bound ((κ−1)/(κ+1))²", tex: fmt(cond.bound, 4), tone: "copper" },
          ]}
        />
      }
      caption={
        <>
          <strong>How does the condition number set the pace of steepest descent with exact steps?</strong> The function is <Tex tex="f(x)=\tfrac12x^TQx" /> with{" "}
          <Tex tex="Q" /> symmetric positive definite, eigenvalues <Tex tex="1" /> and <Tex tex="\kappa" />, and minimizer <Tex tex="0" />. Each step goes along{" "}
          <Tex tex="-g_k=-Qx_k" /> to the exact minimizer on that line. That minimizer is interior, so the next gradient is orthogonal to the current one and the path turns
          through a right angle at every iterate. The ratio <Tex tex="f(x_{k+1})/f(x_k)" /> never exceeds the Kantorovich bound <Tex tex="((\kappa-1)/(\kappa+1))^2" />. With{" "}
          <Tex tex="\kappa=1" /> the level sets are circles and one step reaches the minimizer. The bound is a worst case, and a start on an eigenvector also finishes in one step for
          any <Tex tex="\kappa" />. The figure shows quadratics only.
        </>
      }
    >
      <Plane x={[-3.6, 3.6]} y={[-2.2, 2.2]} height={380}>
        {levels.map((c) =>
          quadLevel(1, kappa, THETA, c, 8).map((piece, i) => (
            <Plot.Parametric key={`${c}-${i}`} xy={piece.xy} domain={piece.domain} color={C.faint} weight={1} opacity={0.7} />
          )),
        )}
        <Point x={0} y={0} color={C.ink} svgCircleProps={{ r: 3 }} />
        {run.slice(0, kk).map((s, i) => (
          <Line.Segment key={i} point1={s.x} point2={run[i + 1].x} color={C.copper} weight={2} />
        ))}
        {run.slice(0, kk + 1).map((s, i) => (
          <Point key={i} x={s.x[0]} y={s.x[1]} color={i === kk ? C.blue : C.copper} svgCircleProps={{ r: i === kk ? 5 : 2.5 }} />
        ))}
        <LaTeX at={[X0[0] + 0.25, X0[1] + 0.25]} tex="x_0" color={C.copper} />
      </Plane>
    </Stage>
    </div>
  );
}
