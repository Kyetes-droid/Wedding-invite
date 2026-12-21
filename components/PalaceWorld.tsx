"use client";

import { useEffect, useRef, useState } from "react";
import type { Palace } from "@/lib/palace-scene";

type Props = {
  t0: number; // film time (ms) when the first palace scene starts
  t1: number; // film time (ms) when the last palace scene ends
  overlap: number;
  paused: boolean;
  fallback: string; // photo shown when WebGL is missing or motion is reduced
};

/**
 * The live 3D palace that plays behind a run of film scenes. It keeps the film's own clock,
 * so the camera reaches the stage exactly when the cards arrive, and it freezes with the film.
 */
export default function PalaceWorld({ t0, t1, overlap, paused, fallback }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const [failed, setFailed] = useState(false);
  pausedRef.current = paused;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFailed(true);
      return;
    }
    const el = canvas.current;
    if (!el) return;
    let palace: Palace | null = null;
    let raf = 0;
    let alive = true;
    let clock = 0;
    let last = performance.now();
    const ro = new ResizeObserver(() => palace?.resize(el.clientWidth, el.clientHeight));
    ro.observe(el);

    import("@/lib/palace-scene")
      .then((m) => m.createPalace(el))
      .then((p) => {
        if (!alive) return p.dispose();
        palace = p;
        p.resize(el.clientWidth, el.clientHeight);
        p.render(0, 0); // compile shaders now, long before the scene is on screen
      })
      .catch(() => setFailed(true));

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (!pausedRef.current) clock += dt;
      // a preview recorder can drive the film clock directly through window.__filmTime
      const ft = (window as unknown as { __filmTime?: number }).__filmTime ?? clock;
      if (palace && ft > t0 - 600 && ft < t1 + overlap + 600) palace.render((ft - t0) / (t1 - t0), ft / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      palace?.dispose();
    };
  }, [t0, t1, overlap]);

  const style = {
    ["--t0" as string]: `${t0}ms`,
    ["--t1" as string]: `${t1}ms`,
    ["--ov" as string]: `${overlap}ms`,
    ["--kb" as string]: `${t1 - t0 + overlap}ms`,
  } as React.CSSProperties;

  return (
    <div className="world" style={style} aria-hidden="true">
      {failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="scene-img world-fallback" src={fallback} alt="" />
      ) : (
        <canvas ref={canvas} className="world-canvas" />
      )}
    </div>
  );
}
