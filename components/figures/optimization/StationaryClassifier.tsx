"use client";

import { LaTeX, Line, Plot, Point, Vector } from "mafs";
import { useState } from "react";
import { C, Plane, Readout, Segmented, Slider, Stage, Tex, fmt, useAutoplay, vecTex } from "@/components/kit";
import { scale, type V2 } from "@/lib/optimization/linalg";
import { STATIONARY_PRESETS, curvatureAlong, section, verdictAtZero } from "@/lib/optimization/stationary";
import { Contours } from "./Contours";

// Chapter "Optimality Conditions". What do SONC and SOSC say at a stationary point, and when do they say nothing?

const X: V2 = [-1.5, 1.5];
const Y: V2 = [-1.5, 1.5];
const TX: V2 = [-1.3, 1.3];
const TY: V2 = [-1.2, 2];
const TAU = 2 * Math.PI;
const ZERO = [0];
// stable functions per preset, so Contours memoizes its marching squares
const FXY = STATIONARY_PRESETS.map((p) => (a: number, b: number) => p.f([a, b]));

const eigTone = (l: number) => (l > 1e-9 ? C.teal : l < -1e-9 ? C.red : C.muted);
const matTex = (H: [[number, number], [number, number]]) => `\\begin{pmatrix}${fmt(H[0][0], 2)}&${fmt(H[0][1], 2)}\\\\${fmt(H[1][0], 2)}&${fmt(H[1][1], 2)}\\end{pmatrix}`;

export function StationaryClassifier() {
  const [k, setK] = useState(0);
  const [theta, setTheta] = useState(0.5);
  const p = STATIONARY_PRESETS[k];
  const auto = useAutoplay(() => {
    const next = theta + 0.02;
    if (next >= TAU) {
      setTheta(next - TAU);
      setK((k + 1) % STATIONARY_PRESETS.length);
    } else setTheta(next);
  }, 40);

  const d: V2 = [Math.cos(theta), Math.sin(theta)];
  const H = p.hess([0, 0]);
  const g = p.grad([0, 0]);
  const v = verdictAtZero(p);
  const curv = curvatureAlong(p, d);
  const phi = (t: number) => section(p, d, t);
  const model = (t: number) => 0.5 * curv * t * t;
  const kindTone = v.kind === "SOSC holds" ? "teal" : v.kind === "SONC fails" ? "copper" : "blue";
  const agree = v.conclusion === "no verdict" ? "the test is silent, f itself decides" : "the test decides";

  return (
    <div ref={auto.ref}>
      <Stage
        hint={auto.playing ? "d turns by itself and the function changes after each turn, touch to take over" : "pick a function and turn the direction d"}
        controls={
          <>
            <Segmented label="function" value={k} onChange={setK} options={STATIONARY_PRESETS.map((q, i) => ({ value: i, tex: q.tex }))} />
            <Slider tex="\theta" value={theta} min={0} max={6.28} step={0.01} onChange={setTheta} show={`${fmt((theta * 180) / Math.PI, 0)}^\\circ`} />
          </>
        }
        readout={
          <Readout
            tex={`f(x)=${p.tex},\\qquad \\nabla f(0)=${vecTex(g, 0)},\\qquad H(0)=${matTex(H)},\\qquad \\lambda_1=${fmt(v.values[0], 3)},\\ \\lambda_2=${fmt(v.values[1], 3)}`}
            items={[
              { label: "second-order test", tex: `\\text{${v.kind}}`, tone: kindTone },
              { label: "test concludes", tex: `\\text{${v.conclusion}}` },
              { label: "true behaviour at 0", tex: `\\text{${p.truth}},\\ ${p.reason}` },
              { label: "along d", tex: `d^TH(0)d=\\varphi''(0)=${fmt(curv, 3)}` },
              { label: "status", tex: `\\text{${agree}}` },
            ]}
          />
        }
        caption={
          <>
            <strong>What do the second-order conditions say at a stationary point, and when do they say nothing?</strong> Each function has <Tex tex="\nabla f(0)=0" />, and all but the last are additional examples. The grey
            curves are level sets of <Tex tex="f" />, and the copper curve, where shown, is the level set <Tex tex="f=0" />. The two segments through 0 are the eigenvectors of{" "}
            <Tex tex="H(0)" />, teal for a positive, red for a negative and grey for a zero eigenvalue. The blue arrow is a unit direction <Tex tex="d" />, and the lower panel
            plots the cross-section <Tex tex="\varphi(t)=f(td)" /> in blue against the quadratic term <Tex tex="\tfrac12t^2d^TH(0)d" /> dashed. A positive definite{" "}
            <Tex tex="H(0)" /> gives a strict local minimizer by SOSC, and a Hessian that is not positive semidefinite rules out a minimizer by SONC. The functions{" "}
            <Tex tex="x_1^2+x_2^4" /> and <Tex tex="x_1^2-x_2^4" /> have the same positive semidefinite singular Hessian, yet the first has a strict minimizer at 0 and the second
            decreases along the <Tex tex="x_2" /> axis, where the quadratic term is zero. The chapter's <Tex tex="(x_2-x_1^2)(x_2-2x_1^2)" /> has a strict minimum at{" "}
            <Tex tex="t=0" /> on every line, and still is negative between the two parabolas. A positive semidefinite Hessian alone therefore decides nothing. The cross-sections
            sample finitely many lines and cannot by themselves establish local minimality, which needs a whole ball.
          </>
        }
      >
        <Plane x={X} y={Y} height={360}>
          <Contours f={FXY[k]} x={X} y={Y} levels={p.levels} />
          {p.zero ? <Contours f={FXY[k]} x={X} y={Y} levels={ZERO} color="var(--copper)" opacity={0.9} n={160} /> : null}
          {v.vectors.map((e, i) => (
            <g key={i}>
              <Line.Segment point1={scale(-1.25, e)} point2={scale(1.25, e)} color={eigTone(v.values[i])} weight={2.5} opacity={0.75} />
              <LaTeX at={scale(1.38, e)} tex={`\\lambda_${i + 1}`} color={eigTone(v.values[i])} />
            </g>
          ))}
          <Line.Segment point1={scale(-1.5, d)} point2={scale(1.5, d)} color={C.blue} weight={1} style="dashed" opacity={0.6} />
          <Vector tail={[0, 0]} tip={scale(0.9, d)} color={C.blue} weight={3} />
          <LaTeX at={scale(1.05, d)} tex="d" color={C.blue} />
          <Point x={0} y={0} color={C.ink} svgCircleProps={{ r: 3.5 }} />
        </Plane>
        <Plane x={TX} y={TY} height={180} stretch>
          <Plot.OfX y={model} domain={TX} color={C.muted} weight={1.5} style="dashed" />
          <Plot.OfX y={phi} domain={TX} color={C.blue} weight={3} />
          <Point x={0} y={0} color={C.ink} svgCircleProps={{ r: 3 }} />
          <LaTeX at={[1.0, 1.7]} tex="\varphi(t)=f(td)" color={C.blue} />
        </Plane>
      </Stage>
    </div>
  );
}
