"use client";

import { Circle, LaTeX, Line, Plot, Point, Polygon } from "mafs";
import { useRef, useState } from "react";
import { C, Plane, Readout, Segmented, Slider, Stage, Tex, fmt, useAutoplay } from "@/components/kit";
import { add, eigSym, scale, type V2 } from "@/lib/optimization/linalg";
import { FIGURE_DATA, loss, lsSolution, minL1, minL2, norm1, quadOf } from "@/lib/optimization/penalty";

// Chapter 2. Why does the 1-norm constraint set a parameter exactly to zero while the 2-norm constraint does not?

const q = quadOf(FIGURE_DATA);
const STAR = lsSolution(q); // (2, 1/2)
const LSTAR = loss(q, STAR); // 3/8
const {
  values: [l1, l2],
  vectors: [q1, q2],
} = eigSym(q.Q);
const X: [number, number] = [-2.8, 3.4];
const Y: [number, number] = [-2.8, 2.8];
const BMIN = 0.2;
const BMAX = 2.6;
const LEVELS = [0.1, 0.4, 0.9, 1.6, 2.5, 3.6, 4.9]; // ℓ − ℓ(α*)

/** The level curve ℓ(α) = ℓ(α*) + d, an ellipse around α* along the eigenvectors of Q. */
const ellipse = (d: number) => (s: number) => add(STAR, add(scale(Math.sqrt((2 * d) / l1) * Math.cos(s), q1), scale(Math.sqrt((2 * d) / l2) * Math.sin(s), q2)));

export function PenaltyGeometry() {
  const [which, setWhich] = useState<"l1" | "l2">("l1");
  const [B, setB] = useState(1);
  const dir = useRef(1);
  const auto = useAutoplay(() => {
    let nb = B + dir.current * 0.012;
    if (nb >= BMAX) {
      nb = BMAX;
      dir.current = -1;
    } else if (nb <= BMIN) {
      nb = BMIN;
      dir.current = 1;
      setWhich((w) => (w === "l1" ? "l2" : "l1"));
    }
    setB(nb);
  }, 40);

  const s = which === "l1" ? minL1(q, B) : minL2(q, B);
  const [ca, cb] = s.alpha;
  const val = loss(q, s.alpha);
  const touch = val - LSTAR;
  const zero = s.alpha[0] === 0 ? "a" : s.alpha[1] === 0 ? "b" : null;
  const normTex = which === "l1" ? "\\|\\alpha\\|_1" : "\\|\\alpha\\|_2";
  const normVal = which === "l1" ? norm1(s.alpha) : Math.hypot(ca, cb);

  return (
    <div ref={auto.ref}>
      <Stage
        hint={auto.playing ? "the radius B sweeps and the norm alternates, touch to take over" : "choose a norm and move B"}
        controls={
          <>
            <Segmented
              label="norm"
              value={which}
              onChange={setWhich}
              options={[
                { value: "l1", tex: "\\|\\alpha\\|_1\\le B" },
                { value: "l2", tex: "\\|\\alpha\\|_2\\le B" },
              ]}
            />
            <Slider tex="B" value={B} min={BMIN} max={BMAX} step={0.01} onChange={setB} />
          </>
        }
        readout={
          <Readout
            tex={`\\alpha=(a,b)=(${fmt(ca, 3)},\\,${fmt(cb, 3)}),\\quad ${normTex}=${fmt(normVal, 3)},\\quad \\tfrac12\\|y-X\\alpha\\|_2^2=${fmt(val, 3)}`}
            items={[
              { label: "zero coefficient", tex: zero ? `${zero}=0\\ \\text{exactly}` : "\\text{none}", tone: zero ? "teal" : "copper" },
              { label: "constraint", tex: s.boundary ? "\\text{active}" : "\\text{inactive}, \\alpha=\\alpha^*" },
              { label: "multiplier μ", tex: fmt(s.mu, 3), tone: "blue" },
            ]}
          />
        }
        caption={
          <>
            <strong>Why does the 1-norm constraint set a parameter exactly to zero while the 2-norm constraint does not?</strong> The figure uses the constrained form{" "}
            <Tex tex="\min_\alpha \tfrac12\|y-X\alpha\|_2^2" /> subject to <Tex tex="\|\alpha\|\le B" /> with two parameters <Tex tex="\alpha=(a,b)" />, for an additional example
            with rows <Tex tex="(1,0),(1,1),(0,1)" /> of <Tex tex="X" /> and <Tex tex="y=(\tfrac52,2,1)^T" />. The grey ellipses are level curves of the loss around the least
            squares solution <Tex tex="\alpha^*=(2,\tfrac12)" />, and the shaded set is the diamond <Tex tex="|a|+|b|\le B" /> or the disc <Tex tex="a^2+b^2\le B^2" />. The
            copper point is the exact constrained minimizer and the blue curve is the smallest level curve that touches the set. With the diamond the touching point is the
            corner <Tex tex="(B,0)" /> for every <Tex tex="0<B\le\tfrac32" />, so <Tex tex="b=0" /> exactly. With the disc both coefficients stay positive. The multiplier{" "}
            <Tex tex="\mu" /> is the <Tex tex="\lambda" /> of the Lasso or Ridge problem with the same solution, which rests on the converse the chapter does not prove. One
            quadratic in two dimensions shows the mechanism and does not show how often corners win in higher dimensions.
          </>
        }
      >
        <Plane x={X} y={Y} height={420}>
          {which === "l1" ? (
            <Polygon points={[[B, 0], [0, B], [-B, 0], [0, -B]]} color={C.teal} fillOpacity={0.14} weight={1.8} />
          ) : (
            <Circle center={[0, 0]} radius={B} color={C.teal} fillOpacity={0.14} weight={1.8} />
          )}
          {LEVELS.map((d) => (
            <Plot.Parametric key={d} xy={ellipse(d)} domain={[0, 2 * Math.PI]} color={C.faint} weight={1} opacity={0.7} />
          ))}
          {touch > 1e-9 ? <Plot.Parametric xy={ellipse(touch)} domain={[0, 2 * Math.PI]} color={C.blue} weight={2} /> : null}
          <Line.Segment point1={STAR} point2={s.alpha as V2} color={C.copper} weight={1} style="dashed" opacity={0.7} />
          <Point x={STAR[0]} y={STAR[1]} color={C.ink} />
          <LaTeX at={[STAR[0] + 0.3, STAR[1] + 0.25]} tex="\alpha^*" color={C.ink} />
          <Point x={ca} y={cb} color={C.copper} svgCircleProps={{ r: 6 }} />
          <LaTeX at={[ca - 0.15, cb - 0.35]} tex="\alpha_B" color={C.copper} />
        </Plane>
      </Stage>
    </div>
  );
}
