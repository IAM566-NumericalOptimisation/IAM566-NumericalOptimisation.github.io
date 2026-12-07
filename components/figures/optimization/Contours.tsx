"use client";

import { useTransformContext, vec } from "mafs";
import { useMemo } from "react";
import { contourSegments, type V2 } from "@/lib/optimization/linalg";

/**
 * Level curves of a non-quadratic f inside a Mafs plane, drawn as one SVG path
 * per level. The segments are computed once in math coordinates and mapped to
 * pixels with the plane's transform.
 */
export function Contours({
  f,
  x,
  y,
  levels,
  color = "var(--faint)",
  opacity = 0.75,
  n = 120,
}: {
  f: (x: number, y: number) => number;
  x: V2;
  y: V2;
  levels: number[];
  color?: string;
  opacity?: number;
  n?: number;
}) {
  const segs = useMemo(() => contourSegments(f, x, y, levels, n), [f, x, y, levels, n]);
  const { viewTransform, userTransform } = useTransformContext();
  const T = vec.matrixMult(viewTransform, userTransform);
  return (
    <g>
      {segs.map((level, i) => {
        let d = "";
        for (const [a, b] of level) {
          const [ax, ay] = vec.transform(a, T);
          const [bx, by] = vec.transform(b, T);
          d += `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`;
        }
        return <path key={i} d={d} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={1} />;
      })}
    </g>
  );
}
