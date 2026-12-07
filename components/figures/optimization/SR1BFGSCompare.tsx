"use client";

import { Circle, LaTeX, MovablePoint, Plot, Point, Polygon, Vector } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Segmented, Stage, Tex, fmt, useAutoplay, vecTex } from "@/components/kit";
import { definiteness, dot, eigSym, mul, type M2, type V2 } from "@/lib/optimization/linalg";
import { I2, SR1_COUNTER, gammaPath, inverseSecantResidual, levelSet, secantResidual, sr1Denominator, update, type Method } from "@/lib/optimization/quasiNewton";

// Chapter 13. One update of the inverse Hessian approximation B_k = I by SR1, BFGS or DFP
// for a pair (δ_k, γ_k), drawn as the level set {z : zᵀBz = 1} before and after.

const X: V2 = [-2.6, 3.6];
const Y: V2 = [-2.2, 2.6];
const DELTA = SR1_COUNTER.delta; // δ_k = (2, 0)
const B0 = I2;
const T0 = Math.PI / 2; // gammaPath(T0) = (1, 2), the chapter's counterexample
const STEP = 0.03;
const ORDER: Method[] = ["SR1", "BFGS", "SR1", "DFP"];
const clamp = (p: V2): V2 => [Math.min(X[1] - 0.2, Math.max(X[0] + 0.2, p[0])), Math.min(Y[1] - 0.2, Math.max(Y[0] + 0.2, p[1]))];
const matTex = (M: M2, d = 3) => `\\begin{bmatrix}${fmt(M[0][0], d)} & ${fmt(M[0][1], d)}\\\\ ${fmt(M[1][0], d)} & ${fmt(M[1][1], d)}\\end{bmatrix}`;
const small = (r: number) => (r < 1e-12 ? "\\approx 0" : r < 1e-3 ? r.toExponential(1).replace(/e([-+]\d+)/, "\\times10^{$1}") : fmt(r, 4));
const symbol: Record<Method, string> = { SR1: "B^{SR1}_{k+1}", BFGS: "B^{BFGS}_{k+1}", DFP: "B^{DFP}_{k+1}" };

export function SR1BFGSCompare() {
  const [method, setMethod] = useState<Method>("SR1");
  const [gamma, setGamma] = useState<V2>(gammaPath(T0));
  const [t, setT] = useState(T0);
  const [lap, setLap] = useState(0);

  const auto = useAutoplay(() => {
    const next = t + STEP;
    if (next >= T0 + 2 * Math.PI) {
      const l = (lap + 1) % ORDER.length;
      setLap(l);
      setMethod(ORDER[l]);
      setT(T0);
      setGamma(gammaPath(T0));
      return;
    }
    setT(next);
    setGamma(gammaPath(next));
  }, 60);

  const move = (p: V2) => {
    const q = clamp(p);
    setGamma(q);
    // resume the path at the nearest angle, so the play does not jump far
    let a = Math.atan2(q[1] - 0.8, q[0] - 1);
    while (a < T0) a += 2 * Math.PI;
    setT(a);
  };
  const preset = (g: V2) => move(g);

  const curv = dot(gamma, DELTA);
  const den = sr1Denominator(B0, DELTA, gamma);
  const { B, H } = update(method, B0, DELTA, gamma);
  const ok = B !== null;
  const kind = ok ? definiteness(B) : null;
  const pd = kind === "positive definite";
  const eig = ok ? eigSym(B).values : null;
  const conic = ok ? levelSet(B, 9) : null;
  const Bg = ok ? mul(B, gamma) : null;
  const curveColor = pd ? C.teal : C.red;

  const undefinedWhy = method === "SR1" ? "(\\delta_k-B_k\\gamma_k)^T\\gamma_k=0" : "\\gamma_k^T\\delta_k=0";

  return (
    <div ref={auto.ref}>
      <Stage
        hint={auto.playing ? "γ moves by itself and the update changes after each lap, drag γ to take over" : "drag the tip of γ, or switch the update"}
        controls={
          <>
            <Segmented
              label="update"
              value={method}
              onChange={setMethod}
              options={[
                { value: "SR1", tex: "\\text{SR1}" },
                { value: "BFGS", tex: "\\text{BFGS}" },
                { value: "DFP", tex: "\\text{DFP}" },
              ]}
            />
            <Action onClick={() => preset([1, 2])}>Counterexample</Action>
            <Action onClick={() => preset([1, 1.02])}>SR1 denominator near 0</Action>
            <Action onClick={() => preset([1.3, -0.3])}>Positive SR1 denominator</Action>
            <Action onClick={() => preset([-0.4, 1])}>Curvature fails</Action>
          </>
        }
        readout={
          <Readout
            tex={
              ok && Bg
                ? `${symbol[method]}=${matTex(B)},\\qquad ${symbol[method]}\\gamma_k=${vecTex(Bg, 3)}=\\delta_k=${vecTex(DELTA, 0)}`
                : `${symbol[method]}\\ \\text{is undefined, since}\\ ${undefinedWhy}`
            }
            items={[
              { label: "curvature γᵀδ", tex: fmt(curv, 3), tone: curv > 0 ? "teal" : "copper" },
              { label: "SR1 denominator", tex: fmt(den, 3), tone: method === "SR1" ? (den > 0 ? "teal" : "copper") : undefined },
              { label: "eigenvalues", tex: eig ? `${fmt(eig[0], 3)},\\ ${fmt(eig[1], 3)}` : "\\text{none}" },
              { label: "new B", tex: kind ? `\\text{${kind}}` : "\\text{undefined}", tone: pd ? "teal" : "copper" },
              { label: "inverse secant residual", tex: ok ? small(inverseSecantResidual(B, DELTA, gamma)) : "\\text{none}" },
              { label: "secant residual for H", tex: H ? small(secantResidual(H, DELTA, gamma)) : "\\text{undefined}" },
            ]}
          />
        }
        caption={
          <>
            <strong>Which updates keep the inverse Hessian approximation positive definite?</strong> In the chapter&apos;s letters <Tex tex="H_k" /> approximates the Hessian
            and <Tex tex="B_k=H_k^{-1}" /> the inverse Hessian, with step <Tex tex="\delta_k" /> and gradient change <Tex tex="\gamma_k" /> (<Tex tex="s_k" /> and{" "}
            <Tex tex="y_k" /> in Nocedal and Wright). The figure starts from <Tex tex="B_k=I" />, whose level set <Tex tex="\{z:z^TB_kz=1\}" /> is the dashed unit circle, and fixes{" "}
            <Tex tex="\delta_k=(2,0)^T" />. The solid curve is <Tex tex="\{z:z^TB_{k+1}z=1\}" />, an ellipse when <Tex tex="B_{k+1}" /> is positive definite and a hyperbola when it
            is indefinite. The ring at the tip of <Tex tex="\delta_k" /> is <Tex tex="B_{k+1}\gamma_k" />, so the inverse secant condition <Tex tex="B_{k+1}\gamma_k=\delta_k" /> can be
            read off the picture, and the readout also checks <Tex tex="H_{k+1}\delta_k=\gamma_k" /> for <Tex tex="H_{k+1}" /> computed by the same method&apos;s Hessian formula. In
            the shaded half-plane the curvature condition <Tex tex="\gamma_k^T\delta_k>0" /> fails, and there no symmetric positive definite matrix satisfies the secant condition.
            On the violet dashed circle the SR1 denominator <Tex tex="(\delta_k-B_k\gamma_k)^T\gamma_k" /> vanishes, inside it the denominator is positive, and near it the SR1
            entries blow up. At the chapter&apos;s counterexample <Tex tex="\gamma_k=(1,2)^T" /> the curvature condition holds with <Tex tex="\gamma_k^T\delta_k=2" />, yet SR1 gives
            an indefinite <Tex tex="B_{k+1}" /> with determinant <Tex tex="-\tfrac23" />, while BFGS and DFP give ellipses, as they do for every <Tex tex="\gamma_k" /> with{" "}
            <Tex tex="\gamma_k^T\delta_k>0" />. One update from <Tex tex="B_k=I" /> in the plane illustrates the formulas and does not show how the matrices evolve over a whole
            quasi-Newton run.
          </>
        }
      >
        <Plane x={X} y={Y} height={420}>
          {/* where the curvature condition fails, γᵀδ ≤ 0 (δ = (2, 0), so γ₁ ≤ 0) */}
          <Polygon
            points={[
              [X[0], Y[0]],
              [0, Y[0]],
              [0, Y[1]],
              [X[0], Y[1]],
            ]}
            color={C.red}
            fillOpacity={0.06}
            weight={0}
          />
          <LaTeX at={[-1.55, -1.85]} tex="\scriptstyle\gamma_k^T\delta_k\le0" color={C.red} />
          {/* where the SR1 denominator vanishes: (δ − γ)ᵀγ = 0, the circle on the diameter [0, δ] */}
          <Circle center={[1, 0]} radius={1} color={C.violet} fillOpacity={method === "SR1" ? 0.05 : 0} weight={method === "SR1" ? 1.5 : 1} strokeStyle="dashed" strokeOpacity={method === "SR1" ? 0.9 : 0.35} />
          {/* level sets before and after */}
          <Circle center={[0, 0]} radius={1} color={C.muted} fillOpacity={0} weight={1.2} strokeStyle="dashed" />
          {conic?.pieces.map((p, i) => <Plot.Parametric key={i} xy={p.xy} domain={p.domain} color={curveColor} weight={2.5} />)}
          {/* δ_k, γ_k and B_{k+1}γ_k */}
          <Vector tip={DELTA} color={C.teal} weight={3} />
          <Vector tip={gamma} color={C.copper} weight={3} />
          <LaTeX at={[2.25, -0.3]} tex="\delta_k" color={C.teal} />
          <LaTeX at={[gamma[0] + 0.3, gamma[1] + 0.2]} tex="\gamma_k" color={C.copper} />
          {Bg && Math.hypot(Bg[0] - DELTA[0], Bg[1] - DELTA[1]) < 3 ? (
            <Point x={Bg[0]} y={Bg[1]} color={C.ink} svgCircleProps={{ r: 8, style: { fill: "none", stroke: C.ink, strokeWidth: 2 } }} />
          ) : null}
          <LaTeX at={[2.75, 0.4]} tex="\scriptstyle B_{k+1}\gamma_k" color={C.ink} />
          <MovablePoint point={gamma} onMove={(p) => move(p as V2)} color={C.copper} />
          <LaTeX
            at={[2.2, 2.25]}
            tex={conic ? `\\scriptstyle\\text{${conic.kind === "empty" ? "empty level set" : conic.kind}}` : "\\scriptstyle\\text{update undefined}"}
            color={pd ? C.teal : C.red}
          />
        </Plane>
      </Stage>
    </div>
  );
}
