"use client";

import { Circle, LaTeX, Line, Point } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { add, definiteness, type V2 } from "@/lib/optimization/linalg";
import { DOUBLE_WELL, LECTURE_RULE, trChecks, trIterate, solveTR, type TRIteration } from "@/lib/optimization/trustRegion";
import { Contours } from "./Contours";

// Chapter 11. When does the trust-region method accept a step, and what happens to x and Δ when it does not?

const P = DOUBLE_WELL;
const X: V2 = [-2, 2];
const Y: V2 = [-1.6, 1.6];
const X0: V2 = [0.05, 0.05];
const D0 = 1.5;
const LEVELS = [-0.24, -0.2, -0.12, 0, 0.2, 0.5, 1, 1.8, 3];
const fxy = (x: number, y: number) => P.f([x, y]);

export function TrustRegionDecision() {
  const [x, setX] = useState<V2>(X0);
  const [delta, setDelta] = useState(D0);
  const [history, setHistory] = useState<TRIteration[]>([]);
  const it = trIterate(P, x, delta);
  const g = P.g(x);
  const H = P.H(x);
  const checks = trChecks(g, H, delta, solveTR(g, H, delta));
  const trial = add(x, it.p);

  const step = () => {
    if (it.converged) return;
    setHistory((h) => [...h, it]);
    setX(it.next);
    setDelta(it.nextDelta);
  };
  const reset = () => {
    setX(X0);
    setDelta(D0);
    setHistory([]);
  };
  const auto = useAutoplay(() => {
    if (it.converged || history.length >= 14) reset();
    else step();
  }, 1300);
  const decision = it.converged
    ? "\\text{stationary point reached}"
    : !(it.r > LECTURE_RULE.rl)
      ? "\\text{reject, halve }\\Delta_k"
      : it.r >= LECTURE_RULE.ru && it.boundary
        ? "\\text{accept, double }\\Delta_k"
        : "\\text{accept, keep }\\Delta_k";

  return (
    <div ref={auto.ref}>
    <Stage
      hint={auto.playing ? "the method steps by itself, touch to take over" : "press Step to apply the decision, or change Δ first"}
      controls={
        <>
          <Slider tex="\Delta_k" value={delta} min={0.05} max={2.5} step={0.05} onChange={setDelta} />
          <Action primary onClick={step}>Step</Action>
          <Action onClick={reset}>Reset</Action>
        </>
      }
      readout={
        <Readout
          tex={`\\text{pred}=m_k(0)-m_k(p_k)=${fmt(it.pred, 4)},\\quad \\text{ared}=f(x_k)-f(x_k+p_k)=${fmt(it.ared, 4)},\\quad r_k=${fmt(it.r, 3)}`}
          items={[
            { label: "decision", tex: decision, tone: it.accepted || it.converged ? "teal" : "copper" },
            { label: "λ", tex: fmt(it.lambda, 4) },
            { label: "Hessian at x_k", tex: `\\text{${definiteness(H)}}` },
            { label: "‖(H+λI)p+g‖", tex: checks.stationarity < 1e-7 ? "\\approx 0" : fmt(checks.stationarity, 6) },
            { label: "min eigenvalue of H+λI", tex: fmt(checks.minEigShifted, 4) },
            { label: "iteration k", tex: String(history.length) },
          ]}
        />
      }
      caption={
        <>
          <strong>When does the trust-region method accept a step, and what happens when it does not?</strong> The grey curves are level sets of the additional example{" "}
          <Tex tex="f(x)=\tfrac14x_1^4-\tfrac12x_1^2+(x_2-\tfrac12x_1)^2" />, with a saddle at the origin and minimizers at <Tex tex="\pm(1,\tfrac12)" />. The circle is the trust
          region of radius <Tex tex="\Delta_k" /> around <Tex tex="x_k" />, and the copper point is the exact minimizer of the quadratic model inside it. It satisfies{" "}
          <Tex tex="(H+\lambda I)p=-g" />, <Tex tex="\lambda(\Delta_k-\|p\|)=0" /> and <Tex tex="H+\lambda I\succeq0" />, even where <Tex tex="H" /> is indefinite. The lecture's rule
          rejects the step when <Tex tex="r_k\le\tfrac14" /> and halves the radius, and then <Tex tex="x_k" /> does not move. It accepts when <Tex tex="r_k>\tfrac14" /> and doubles
          the radius when <Tex tex="r_k\ge\tfrac34" /> on the boundary. Rejected trials stay on the plot as red crosses. One run on one function illustrates the rule and is not a
          convergence proof.
        </>
      }
    >
      <Plane x={X} y={Y} height={400}>
        <Contours f={fxy} x={X} y={Y} levels={LEVELS} />
        {history.map((h, i) =>
          h.accepted ? (
            <Line.Segment key={i} point1={h.x} point2={h.next} color={C.teal} weight={2} />
          ) : (
            <g key={i}>
              <LaTeX at={add(h.x, h.p)} tex="\times" color={C.red} />
            </g>
          ),
        )}
        <Circle center={x} radius={delta} color={C.blue} fillOpacity={0.05} weight={1.5} />
        <Line.Segment point1={x} point2={trial} color={C.copper} weight={2.5} style="dashed" />
        <Point x={trial[0]} y={trial[1]} color={C.copper} />
        <Point x={x[0]} y={x[1]} color={C.blue} />
        <LaTeX at={[x[0] - 0.15, x[1] + 0.18]} tex="x_k" color={C.blue} />
        <Point x={1} y={0.5} color={C.ink} svgCircleProps={{ r: 3 }} />
        <Point x={-1} y={-0.5} color={C.ink} svgCircleProps={{ r: 3 }} />
      </Plane>
    </Stage>
    </div>
  );
}
