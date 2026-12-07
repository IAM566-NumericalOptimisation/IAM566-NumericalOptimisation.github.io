"use client";

import { useEffect, useRef } from "react";
import { contourSegments, type V2 } from "@/lib/optimization/linalg";
import { START, newtonPath, rosen, steepestPath } from "@/lib/optimization/homePaths";
import styles from "./HomeLoop.module.css";

// The homepage figure, a loop with no controls. Rosenbrock's function with its
// contours, and from x0 = (−1.2, 1) the iterates of Newton's method and of
// steepest descent, both with the same Armijo backtracking, drawn at the same
// number of iterations per second. The paths draw, hold, fade and draw again.
// Under reduced motion the finished picture is shown.

const XR: V2 = [-1.8, 1.8];
const YR: V2 = [-0.55, 1.85];
const K = 120; // steepest-descent iterations shown per scene
const DRAW = 7; // seconds to reveal K iterations
const HOLD = 2.5;
const FADE = 1.2;
const SCENE = DRAW + HOLD + FADE;

type Scene = { start: V2; newton: V2[]; steep: V2[]; kn: number };

export function HomeLoop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scenes: Scene[] = [START].map((start) => {
      const newton = newtonPath(start).xs;
      const steep = steepestPath(start, K).xs;
      return { start, newton, steep, kn: newton.length - 1 };
    });
    const segs = contourSegments((x, y) => Math.log1p(rosen([x, y])), [-3.6, 3.6], [-1.4, 3.2], [0.3, 0.8, 1.3, 1.8, 2.3, 2.8, 3.3, 3.8, 4.3, 4.8, 5.3, 5.8, 6.3, 6.8, 7.3], 320);

    let w = 0;
    let h = 0;
    let dpr = 1;
    let contours: HTMLCanvasElement | null = null;
    let raf = 0;
    let visible = true;
    let t0 = performance.now();
    let paused = 0; // time spent off screen, so a scene resumes where it was

    const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const S = () => Math.min(w / (XR[1] - XR[0]), h / (YR[1] - YR[0]));
    const px = (x: number) => w / 2 + (x - (XR[0] + XR[1]) / 2) * S();
    const py = (y: number) => h / 2 - (y - (YR[0] + YR[1]) / 2) * S();

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      contours = null;
    };

    const drawContours = () => {
      const off = document.createElement("canvas");
      off.width = el.width;
      off.height = el.height;
      const c = off.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.strokeStyle = css("--ink");
      c.lineWidth = 0.8;
      segs.forEach((level, i) => {
        c.globalAlpha = i < 3 ? 0.3 : 0.11;
        c.beginPath();
        for (const [a, b] of level) {
          c.moveTo(px(a[0]), py(a[1]));
          c.lineTo(px(b[0]), py(b[1]));
        }
        c.stroke();
      });
      contours = off;
    };

    const polyline = (pts: V2[], upto: number, color: string, width: number) => {
      const m = Math.floor(upto);
      const frac = upto - m;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(px(pts[0][0]), py(pts[0][1]));
      for (let i = 1; i <= Math.min(m, pts.length - 1); i++) ctx.lineTo(px(pts[i][0]), py(pts[i][1]));
      // the segment in progress grows smoothly
      let head = pts[Math.min(m, pts.length - 1)];
      if (m < pts.length - 1) {
        const a = pts[m];
        const b = pts[m + 1];
        head = [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
        ctx.lineTo(px(head[0]), py(head[1]));
      }
      ctx.stroke();
      return head;
    };

    const dot = (p: V2, r: number, fill: string, ring?: string) => {
      ctx.beginPath();
      ctx.arc(px(p[0]), py(p[1]), r, 0, 2 * Math.PI);
      ctx.fillStyle = fill;
      ctx.fill();
      if (ring) {
        ctx.strokeStyle = ring;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    };

    const frame = (time: number) => {
      if (!contours) drawContours();
      const elapsed = reduced ? DRAW + HOLD / 2 : (time - t0 - paused) / 1000;
      const index = Math.floor(elapsed / SCENE) % scenes.length;
      const s = scenes[index];
      const local = elapsed - Math.floor(elapsed / SCENE) * SCENE;
      const progress = Math.min(1, local / DRAW);
      // ease out, so the last iterations of steepest descent visibly crawl
      const k = K * (1 - (1 - progress) ** 1.6);
      const alpha = local > DRAW + HOLD ? Math.max(0, 1 - (local - DRAW - HOLD) / FADE) : 1;

      const ink = css("--ink");
      const accent = css("--accent");
      const copper = css("--copper");
      const bg = css("--bg");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      if (contours) ctx.drawImage(contours, 0, 0, w, h);

      ctx.globalAlpha = alpha;
      const sh = polyline(s.steep, k, copper, 1.3);
      const nh = polyline(s.newton, Math.min(k, s.kn), accent, 2);
      // Newton's iterates as small dots
      for (let i = 1; i <= Math.min(Math.floor(k), s.kn); i++) dot(s.newton[i], 2.2, accent);
      dot(s.start, 3.5, ink);
      dot(sh, 4, copper, bg);
      dot(nh, 4.5, accent, bg);

      // labels once each method has had its run
      ctx.globalAlpha = 1;
      // the minimizer
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px(1), py(1), 6, 0, 2 * Math.PI);
      ctx.stroke();
    };

    let last = performance.now();
    const loop = (time: number) => {
      if (visible && !document.hidden) frame(time);
      else paused += time - last;
      last = time;
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduced) frame(performance.now());
    else raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) frame(performance.now());
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const onTheme = () => {
      contours = null;
      if (reduced) frame(performance.now());
    };
    window.addEventListener("themechange", onTheme);
    t0 = performance.now();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("themechange", onTheme);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className={styles.canvas}
      role="img"
      aria-label="Contours of Rosenbrock's function. From (−1.2, 1) Newton's method reaches the minimizer (1, 1) in about twenty steps while steepest descent is still in the valley after 120."
    />
  );
}
