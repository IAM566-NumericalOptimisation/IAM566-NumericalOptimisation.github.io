"use client";

import { LaTeX, Line, Point, Polygon, Vector } from "mafs";
import { useState } from "react";
import { Action, C, Plane, Readout, Segmented, Slider, Stage, Tex, fmt, useAutoplay, vecTex } from "@/components/kit";
import { FARKAS_PRESETS, coneSectors, farkas, polar } from "@/lib/optimization/farkas";
import { norm, scale, type V2 } from "@/lib/optimization/linalg";

// Chapter "Separation and Farkas". For a vector c, which of the two Farkas systems holds, and what is its witness?

const X: V2 = [-4, 4];
const Y: V2 = [-4, 4];
const R = 6; // radius of the shaded sectors, beyond the view
const TAU = 2 * Math.PI;

function sectorPolygon([s, e]: [number, number]): V2[] {
  const n = Math.max(2, Math.ceil(((e - s) / TAU) * 96));
  const pts: V2[] = e - s >= TAU - 1e-9 ? [] : [[0, 0]];
  for (let k = 0; k <= n; k++) pts.push(polar(R, s + ((e - s) * k) / n));
  return pts;
}

export function FarkasAlternatives() {
  const [which, setWhich] = useState("lecture");
  const [theta, setTheta] = useState(0);
  const [r, setR] = useState(3);
  const P = FARKAS_PRESETS.find((p) => p.id === which) ?? FARKAS_PRESETS[0];
  const rows = P.rows;
  const auto = useAutoplay(() => setTheta((v) => (v + 0.01) % TAU), 40);
  const c = polar(r, theta);
  const res = farkas(rows, c);
  const sectors = coneSectors(rows);

  const setC = (v: V2) => {
    setR(norm(v));
    setTheta(((Math.atan2(v[1], v[0]) % TAU) + TAU) % TAU);
  };

  // the certificate, drawn with length 2, and the wall orthogonal to it through the origin
  const xn = res.system === 1 ? norm(res.x) : 0;
  const xDraw: V2 | null = res.system === 1 && xn > 0 ? scale(2 / xn, res.x) : null;
  const wall: V2 | null = xDraw ? [-xDraw[1] * 3, xDraw[0] * 3] : null;

  const idx = rows.map((_, i) => i + 1);
  const yTex = res.system === 2 ? `y=(${res.y.map((v) => fmt(v, 3)).join(",\\,")})` : "";
  const items =
    res.system === 2
      ? [
          { label: "system 2 holds", tex: `${yTex}\\ge0`, tone: "teal" as const },
          { label: "check", tex: `A^Ty=${res.y.map((v, i) => (v > 0 ? `${fmt(v, 2)}\\,a_${i + 1}` : "")).filter(Boolean).join("+")}=${vecTex(c)}` },
          { label: "system 1", tex: "\\text{no solution, by the lemma}" },
        ]
      : [
          { label: "system 1 holds", tex: `x=${vecTex(res.x)}`, tone: "copper" as const },
          { label: "Ax ≤ 0", tex: idx.map((i) => `a_${i}^Tx=${fmt(res.Ax[i - 1], 3)}`).join(",\\ ") },
          { label: "cᵀx > 0", tex: `c^Tx=${fmt(res.cx, 3)}` },
          { label: "system 2", tex: "\\text{no } y\\ge0, \\text{ by the lemma}" },
        ];

  return (
    <div ref={auto.ref}>
      <Stage
        hint={auto.playing ? "c turns by itself, slide or pick generators to take over" : "turn c with the slider or pick other generators"}
        controls={
          <>
            <Segmented label="generators" value={which} onChange={setWhich} options={FARKAS_PRESETS.map((p) => ({ value: p.id, text: p.label }))} />
            <Slider tex="\theta" value={theta} min={0} max={6.28} step={0.01} onChange={setTheta} show={`${fmt((theta * 180) / Math.PI, 0)}^\\circ`} />
            <Slider tex="\|c\|" value={r} min={0.5} max={3.5} step={0.05} onChange={setR} />
            {which === "lecture" ? (
              <>
                <Action tex="c=(1,2)^T" onClick={() => setC([1, 2])} />
                <Action tex="c=(3,0)^T" onClick={() => setC([3, 0])} />
              </>
            ) : null}
          </>
        }
        readout={<Readout tex={`c=${vecTex(c)},\\qquad ${P.note}`} items={items} />}
        caption={
          <>
            <strong>For a given c, which of the two Farkas systems has a solution, and what certifies it?</strong> The ink arrows are the rows{" "}
            <Tex tex="a_1,\dots,a_m" /> of <Tex tex="A" />, and the teal region is <Tex tex="\operatorname{cone}\{a_i\}=\{A^Ty:y\ge0\}" />. The blue arrow is <Tex tex="c" />. When{" "}
            <Tex tex="c" /> lies in the cone, system 2 holds and the readout gives weights <Tex tex="y\ge0" /> with <Tex tex="A^Ty=c" />, one choice among several when{" "}
            <Tex tex="m>2" />. Otherwise system 1 holds, and the copper arrow is <Tex tex="x=c-x_0" />, where <Tex tex="x_0" /> is the projection of <Tex tex="c" /> onto the cone,
            as in the remark after the proof. The dashed line is the wall orthogonal to <Tex tex="x" /> through the origin, with every <Tex tex="a_i" /> on one side and{" "}
            <Tex tex="c" /> strictly on the other. The lecture example has <Tex tex="a_1=(2,1)^T" />, <Tex tex="a_2=(-1,1)^T" />, <Tex tex="a_3=(1,1)^T" />. With generators that
            span the plane system 1 never holds, and for a half plane or a line the certificate is orthogonal to the edge. The figure checks the alternatives in two dimensions and
            does not replace the proof, which needs the closedness of finitely generated cones and the separation theorem.
          </>
        }
      >
        <Plane x={X} y={Y} height={400}>
          {sectors.map((s, i) => (
            <Polygon key={i} points={sectorPolygon(s)} color={C.teal} fillOpacity={0.16} weight={0} strokeOpacity={0} />
          ))}
          {sectors.length === 0
            ? rows.map((a, i) => <Line.Segment key={`ray-${i}`} point1={[0, 0]} point2={scale(R / norm(a), a)} color={C.teal} weight={4} opacity={0.35} />)
            : null}
          {wall ? <Line.Segment point1={scale(-1, wall)} point2={wall} color={C.copper} weight={1.5} style="dashed" opacity={0.8} /> : null}
          {rows.map((a, i) => (
            <g key={i}>
              <Vector tail={[0, 0]} tip={a} color={C.ink} weight={2.5} />
              <LaTeX at={scale(1 + 0.35 / norm(a), a)} tex={`a_${i + 1}`} color={C.ink} />
            </g>
          ))}
          {res.system === 1 && norm(res.x0) > 1e-9 ? (
            <>
              <Line.Segment point1={res.x0} point2={c} color={C.copper} weight={1} style="dashed" opacity={0.6} />
              <Point x={res.x0[0]} y={res.x0[1]} color={C.copper} svgCircleProps={{ r: 3.5 }} />
              <LaTeX at={[res.x0[0] + 0.25, res.x0[1] - 0.25]} tex="x_0" color={C.copper} />
            </>
          ) : null}
          {xDraw ? (
            <>
              <Vector tail={[0, 0]} tip={xDraw} color={C.copper} weight={3} />
              <LaTeX at={scale(1.18, xDraw)} tex="x" color={C.copper} />
            </>
          ) : null}
          <Vector tail={[0, 0]} tip={c} color={C.blue} weight={3} />
          <LaTeX at={scale(1 + 0.35 / Math.max(r, 0.5), c)} tex="c" color={C.blue} />
          <Point x={0} y={0} color={C.ink} svgCircleProps={{ r: 3 }} />
        </Plane>
      </Stage>
    </div>
  );
}
