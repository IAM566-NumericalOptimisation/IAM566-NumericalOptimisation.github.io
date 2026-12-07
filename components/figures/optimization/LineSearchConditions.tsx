"use client";

import { LaTeX, Line, Plot, Point } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { QUARTIC, acceptedIntervals, verdict } from "@/lib/optimization/lineSearch";

// Chapter 9. Which step lengths does each condition accept on one line φ(α)?

const L = QUARTIC;
const A: [number, number] = [-0.08, 2.45];
const LAST = 1.9; // the bars and the graph stop here; labels sit to the right
const Y: [number, number] = [-1.35, 0.7];
const ROWS = [
  { key: "armijo", tex: "\\text{Armijo}", y: -0.95, color: C.teal },
  { key: "goldstein", tex: "\\text{Goldstein}", y: -1.05, color: C.blue },
  { key: "wolfe", tex: "\\text{Wolfe}", y: -1.15, color: C.violet },
  { key: "twoSided", tex: "\\text{two-sided}", y: -1.25, color: C.copper },
] as const;
const yes = (b: boolean) => (b ? "\\text{holds}" : "\\text{fails}");

export function LineSearchConditions() {
  const [a, setA] = useState(0.2);
  const [mu, setMu] = useState(0.1);
  const [eta, setEta] = useState(0.9);
  const [dir, setDir] = useState(1);
  const auto = useAutoplay(() => {
    const next = a + dir * 0.008;
    if (next > 1.85 || next < 0.01) setDir(-dir);
    setA(Math.min(1.85, Math.max(0.01, next)));
  }, 40);
  const etaOk = mu < eta;
  const P = { mu, eta };
  const v = verdict(L, a, P);
  const I = acceptedIntervals(L, P, 0, LAST);
  const f0 = L.phi(0);
  const s0 = L.dphi(0);
  const fa = L.phi(a);
  const sa = L.dphi(a);
  const reset = () => {
    setA(0.2);
    setMu(0.1);
    setEta(0.9);
  };

  return (
    <div ref={auto.ref}>
    <Stage
      hint={auto.playing ? "α sweeps by itself, slide to take over" : "move α, then change µ and η"}
      controls={
        <>
          <Slider tex="\alpha" value={a} min={0.01} max={1.85} step={0.01} onChange={setA} />
          <Slider tex="\mu" value={mu} min={0.01} max={0.95} step={0.01} onChange={setMu} />
          <Slider tex="\eta" value={eta} min={0.05} max={0.99} step={0.01} onChange={setEta} />
          <Action onClick={() => setA(0.2)}>Armijo only</Action>
          <Action onClick={() => setA(1)}>Exact step</Action>
          <Action onClick={reset}>Reset</Action>
        </>
      }
      readout={
        <Readout
          tex={`\\phi(\\alpha)=${fmt(fa)},\\quad \\phi_\\mu(\\alpha)=${fmt(f0 + mu * a * s0)},\\quad \\phi_\\eta(\\alpha)=${fmt(f0 + eta * a * s0)},\\quad \\phi'(\\alpha)=${fmt(sa)},\\quad \\eta\\phi'(0)=${fmt(eta * s0)}`}
          items={[
            { label: "decrease", tex: yes(v.decrease) },
            { label: "Armijo", tex: yes(v.armijo), tone: v.armijo ? "teal" : "copper" },
            { label: "Goldstein", tex: yes(v.goldstein), tone: v.goldstein ? "teal" : "copper" },
            { label: "Wolfe", tex: yes(v.wolfe), tone: v.wolfe ? "teal" : "copper" },
            { label: "two-sided Wolfe", tex: yes(v.twoSided), tone: v.twoSided ? "teal" : "copper" },
          ]}
        />
      }
      caption={
        <>
          <strong>Which step lengths does each condition accept on one line?</strong> The blue curve is <Tex tex="\phi(\alpha)=f(x_0+\alpha p)" /> for{" "}
          <Tex tex="f(x)=\tfrac14x^4-x" />, <Tex tex="x_0=0" /> and <Tex tex="p=-f'(0)=1" />, so <Tex tex="\phi(\alpha)=\tfrac14\alpha^4-\alpha" />. The teal dashed line is{" "}
          <Tex tex="\phi_\mu" /> and the blue dashed line is the steeper <Tex tex="\phi_\eta" />. The short violet segment is the tangent at <Tex tex="\alpha" />. The bars
          under the graph are the exact sets of accepted <Tex tex="\alpha" />, each computed from the same <Tex tex="\phi" />, <Tex tex="\phi'" />, <Tex tex="\mu" /> and{" "}
          <Tex tex="\eta" />. At <Tex tex="\alpha=0.2" /> the Armijo condition holds and both Wolfe conditions fail, so Armijo alone does not give a Wolfe step.
          {etaOk ? null : (
            <>
              {" "}
              <strong>Now µ ≥ η.</strong> The lecture requires <Tex tex="0<\mu<\eta<1" />, and without it the Goldstein set can be empty.
            </>
          )}{" "}
          A single smooth line shows how the conditions differ and does not prove any convergence result.
        </>
      }
    >
      <Plane x={A} y={Y} height={400} stretch grid={false}>
        <Line.Segment point1={[A[0], 0]} point2={[LAST, 0]} color={C.faint} weight={1} />
        <Line.Segment point1={[0, Y[0]]} point2={[0, Y[1]]} color={C.faint} weight={1} />
        <Plot.OfX y={(t) => f0 + mu * t * s0} color={C.teal} weight={1.6} style="dashed" domain={[0, LAST]} />
        <Plot.OfX y={(t) => f0 + eta * t * s0} color={C.blue} weight={1.2} style="dashed" opacity={0.7} domain={[0, LAST]} />
        <Plot.OfX y={L.phi} color={C.blue} weight={3} domain={[0, LAST]} />
        <LaTeX at={[1.98, f0 + mu * 1.9 * s0]} tex="\phi_\mu" color={C.teal} />
        <LaTeX at={[0.75, f0 + eta * 0.75 * s0 - 0.12]} tex="\phi_\eta" color={C.blue} />
        <LaTeX at={[1.62, L.phi(1.62) + 0.15]} tex="\phi" color={C.blue} />
        {/* tangent at α */}
        <Line.Segment point1={[a - 0.18, fa - 0.18 * sa]} point2={[a + 0.18, fa + 0.18 * sa]} color={C.violet} weight={2.5} />
        <Line.Segment point1={[a, 0]} point2={[a, fa]} color={C.faint} weight={1} style="dashed" />
        <Point x={a} y={fa} color={C.ink} />
        <LaTeX at={[a, 0.12]} tex="\alpha" color={C.ink} />
        {ROWS.map((r) => (
          <g key={r.key}>
            <Line.Segment point1={[0, r.y]} point2={[LAST, r.y]} color={C.faint} weight={1} opacity={0.3} />
            {I[r.key].map(([p, q], i) => (
              <Line.Segment key={i} point1={[p, r.y]} point2={[q, r.y]} color={r.color} weight={6} opacity={0.75} />
            ))}
          </g>
        ))}
        <Line.Segment point1={[a, ROWS[0].y + 0.05]} point2={[a, ROWS[3].y - 0.05]} color={C.ink} weight={1.5} />
        {ROWS.map((r) => (
          <LaTeX key={r.key} at={[2.17, r.y]} tex={`\\scriptstyle ${r.tex}`} color={r.color} />
        ))}
      </Plane>
    </Stage>
    </div>
  );
}
