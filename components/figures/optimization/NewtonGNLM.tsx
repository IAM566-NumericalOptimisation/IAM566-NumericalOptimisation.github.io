"use client";

import { LaTeX, Point, Vector, useMovablePoint } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { add, definiteness, shift, type V2 } from "@/lib/optimization/linalg";
import { X0, after, parts, predicted, steps, value } from "@/lib/optimization/nonlinearLeastSquares";
import { Contours } from "./Contours";

// Chapter 12. How do the Newton, Gauss–Newton and Levenberg–Marquardt steps differ at one point?

const X: V2 = [0, 6.5];
const Y: V2 = [-0.45, 2.2];
const FAR: V2 = [1, 1.5];
const MIN: V2 = [4.0169, 1.1849]; // from Gauss–Newton iterations, f ≈ 0.0316
const LEVELS = [0.04, 0.1, 0.25, 0.5, 1, 2, 3.5, 5, 7];
const fxy = (a: number, b: number) => (1 + b * 2 > 0 && 1 + b > 0 ? value([a, b]) : NaN);
const snap = (v: number) => Math.round(v * 20) / 20;
const clamp = ([a, b]: V2): V2 => [Math.min(X[1] - 0.2, Math.max(X[0] + 0.2, snap(a))), Math.min(Y[1] - 0.1, Math.max(-0.4, snap(b)))];
const show = (v: number) => (Number.isFinite(v) ? fmt(v, 3) : "\\text{undefined}");

export function NewtonGNLM() {
  const pt = useMovablePoint(X0, { color: C.ink, constrain: clamp });
  const x = pt.point as V2;
  const [lambda, setLambda] = useState(1);
  const [phase, setPhase] = useState(0);
  const auto = useAutoplay(() => {
    const next = phase + 0.02;
    // one full swing of λ from 0 to 12 and back, then the other start
    if (Math.floor(next / (2 * Math.PI)) !== Math.floor(phase / (2 * Math.PI))) pt.setPoint(Math.floor(next / (2 * Math.PI)) % 2 ? FAR : X0);
    setPhase(next);
    setLambda(6 * (1 - Math.cos(next)));
  }, 40);
  const st = steps(x, lambda);
  const { JTJ, H } = parts(x);
  const f = value(x);
  const rows = [
    { key: "Newton", p: st.newton, B: H, color: C.violet },
    { key: "Gauss–Newton", p: st.gn, B: JTJ, color: C.copper },
    { key: "Levenberg–Marquardt", p: st.lm, B: JTJ, color: C.teal },
  ];

  return (
    <div ref={auto.ref}>
    <Stage
      hint={auto.playing ? "λ swings by itself and the start alternates, touch to take over" : "drag the point, or change λ"}
      controls={
        <>
          <Slider tex="\lambda" value={lambda} min={0} max={20} step={0.1} onChange={setLambda} />
          <Action onClick={() => pt.setPoint(X0)}>Lecture start</Action>
          <Action onClick={() => pt.setPoint(FAR)}>Far start</Action>
          <Action onClick={() => (pt.setPoint(X0), setLambda(1))}>Reset</Action>
        </>
      }
      readout={
        <Readout
          tex={`f(x)=${fmt(f, 4)},\\quad \\nabla^2 f(x)\\ \\text{is ${definiteness(H)}},\\quad J_F^TJ_F+\\lambda I\\ \\text{is ${definiteness(shift(JTJ, lambda))}}`}
          items={rows.map((r) => ({
            label: r.key,
            tex: r.p ? `f(x+p)=${show(after(x, r.p))},\\ \\text{model } ${show(predicted(x, r.B, r.p))}` : "\\text{no step, singular matrix}",
            tone: r.p && after(x, r.p) < f ? "teal" : "copper",
          }))}
        />
      }
      caption={
        <>
          <strong>How do the Newton, Gauss–Newton and Levenberg–Marquardt steps differ at one point?</strong> The plane is the parameter plane of the lecture's model{" "}
          <Tex tex="m(x;t)=x_1/(1+x_2t)" /> fitted to <Tex tex="(0,4),(1,2),(2,1)" />, with <Tex tex="f=\tfrac12\|F\|^2" /> and residuals <Tex tex="f_j=y_j-m(x;t_j)" />. The grey
          curves are level sets of <Tex tex="f" /> and the black dot near <Tex tex="(4,1.18)" /> is the minimizer. Newton (violet) solves{" "}
          <Tex tex="\nabla^2f\,p=-\nabla f" /> with the whole Hessian <Tex tex="J_F^TJ_F+\sum_jf_j\nabla^2f_j" />. Gauss–Newton (copper) drops the sum, and Levenberg–Marquardt (teal)
          solves <Tex tex="(J_F^TJ_F+\lambda I)p=-\nabla f" />, which turns towards <Tex tex="-\nabla f/\lambda" /> as <Tex tex="\lambda" /> grows. The model value is{" "}
          <Tex tex="f+\nabla f^Tp+\tfrac12p^TBp" /> with the matrix each method uses. At the far start <Tex tex="(1,1.5)" /> the full Gauss–Newton step raises <Tex tex="f" /> from{" "}
          <Tex tex="6.06" /> to <Tex tex="7.41" />, while <Tex tex="\lambda=1" /> gives <Tex tex="1.20" />. Full steps are shown without a line search or a ratio test, and the comparison holds for this problem only.
        </>
      }
    >
      <Plane x={X} y={Y} height={400} stretch>
        <Contours f={fxy} x={X} y={Y} levels={LEVELS} />
        <Point x={MIN[0]} y={MIN[1]} color={C.ink} svgCircleProps={{ r: 3 }} />
        {rows.map((r) =>
          r.p ? (
            <g key={r.key}>
              <Vector tail={x} tip={add(x, r.p)} color={r.color} weight={r.key === "Levenberg–Marquardt" ? 3 : 2.2} />
            </g>
          ) : null,
        )}
        {pt.element}
        <LaTeX at={[x[0] - 0.25, x[1] - 0.15]} tex="x" color={C.ink} />
      </Plane>
    </Stage>
    </div>
  );
}
