"use client";

import { useEffect, useRef, useState } from "react";
import { OVERLAP_MS, type Scene } from "@/lib/story";
import Journey from "./Journey";
import Careers from "./Careers";
import PalaceWorld from "./PalaceWorld";

type Props = {
  scenes: Scene[];
  startDelay: number; // ms before the first scene begins fading in (lets the cover doors part first)
  leaving: boolean; // fading out into the full page
  onFinish: () => void;
  onReplay: () => void;
  onPausedChange?: (paused: boolean) => void; // so the music can pause and resume with the film
};

/** Length of every crossfade; the next scene fades in while the previous one fades out. */
const OVERLAP = OVERLAP_MS;
/** "17th February" -> a raised, smaller "th" */
function ord(text: string) {
  return text.split(/(\d+)(st|nd|rd|th)/).map((part, i, all) =>
    i % 3 === 2 ? <sup key={i} className="ord">{part}</sup> : i % 3 === 1 ? part : part
  );
}
const BLOCK_STAGGER = 600;
const DRIFTS = ["in", "pan-r", "out", "in-d", "pan-l", "out-d"] as const;

/** *like this* inside a line becomes a script-lettered highlight, so one line can mix two typefaces. */
function rich(text: string) {
  return text.split("*").map((part, i) => (i % 2 ? <em key={i} className="hl">{part}</em> : part));
}

/**
 * The invitation film. Every scene, photo move and line of text is a CSS animation placed on one
 * shared timeline (animation-delay = its start time), so there are no cuts or step changes:
 * scenes dissolve into each other, the camera keeps drifting, and text eases in and out on its own.
 * Press and hold anywhere to pause; a quiet "Skip" appears after a moment.
 */
export default function Story({ scenes, startDelay, leaving, onFinish, onReplay, onPausedChange }: Props) {
  const [held, setHeld] = useState(false); // pressing and holding
  const [userPaused, setUserPaused] = useState(false); // the pause / play button
  const paused = held || userPaused;
  const timer = useRef<number | undefined>(undefined);
  const holding = useRef(false);

  useEffect(() => {
    onPausedChange?.(paused);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  useEffect(() => {
    // Reduced motion: no film; the full page has all the same information.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) onFinish();
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function down() {
    timer.current = window.setTimeout(() => {
      holding.current = true;
      setHeld(true);
    }, 180);
  }
  function up() {
    window.clearTimeout(timer.current);
    if (holding.current) {
      holding.current = false;
      setHeld(false);
    }
  }

  let t = startDelay;
  const timeline = scenes.map((s) => {
    const t0 = t;
    const t1 = t0 + s.ms;
    t = t1;
    return { t0, t1 };
  });
  // one continuous 3D flight under every scene marked world: "palace"
  const worldIdx = scenes.flatMap((s, n) => (s.world ? [n] : []));
  const worldSpan = worldIdx.length ? { t0: timeline[worldIdx[0]].t0, t1: timeline[worldIdx[worldIdx.length - 1]].t1 } : null;

  return (
    <div
      className={`story${paused ? " paused" : ""}${leaving ? " out" : ""}`}
      role="region"
      aria-label="Invitation"
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
    >
      <div className="story-frame">
        {worldSpan && (
          <PalaceWorld t0={worldSpan.t0} t1={worldSpan.t1} overlap={OVERLAP} paused={paused} fallback={scenes[worldIdx[0]].image || "/images/facade.jpg"} />
        )}
        {scenes.map((s, n) => {
          const { t0, t1 } = timeline[n];
          const sceneStyle = {
            ["--t0" as string]: `${t0}ms`,
            ["--t1" as string]: `${t1}ms`,
            ["--ov" as string]: `${OVERLAP}ms`,
            ["--tint" as string]: s.tint ?? "6 8 18",
            ["--kb" as string]: `${s.final ? 16000 : s.ms + OVERLAP * 1.4}ms`,
          } as React.CSSProperties;
          return (
            <section
              key={n}
              className={`scene${s.world ? " world-scene" : ""}${!s.world && scenes[n + 1]?.world && scenes[n + 1]?.enter !== "page" ? " ex-world" : ""}${s.top ? " top" : ""}${s.final ? " final" : ""}${s.flat || s.journey || s.careers ? " flat" : ""}${s.dense ? " dense" : ""}${s.ombre ? " ombre" : ""}${s.light ? " light" : ""} en-${s.enter ?? "fade"} ex-${scenes[n + 1]?.enter ?? "fade"} kb-${s.drift ?? DRIFTS[n % DRIFTS.length]}`}
              style={sceneStyle}
            >
              <div className="scene-in">
              {s.journey ? (
                <>
                  <div className="scene-img jr-bg" />
                  <Journey data={s.journey} />
                </>
              ) : s.careers ? (
                <>
                  <div className="scene-img cr-bg" />
                  <Careers data={s.careers} />
                </>
              ) : s.world ? null : (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="scene-img" src={s.image} alt="" style={{ objectPosition: s.pos }} />
              )}
              <div className="scene-shade" />
              <div className="scene-glow" />
              <div className="scene-body">
                {s.blocks.map((b, k) => {
                  const inAt = t0 + (s.textIn ?? 900) + k * BLOCK_STAGGER + (b.delay ?? 0);
                  const outAt = t1 + (s.textOut ?? -450) + k * 90;
                  return (
                    b.kind === "emblem" ? (
                      // a picture (text = its URL) that fades in like a line of text
                      <div
                        key={k}
                        className="blk blk-emblem"
                        style={{ ["--bin" as string]: `${inAt}ms`, ["--bout" as string]: `${outAt}ms` }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={b.text} alt="" />
                      </div>
                    ) : b.kind === "card" ? (
                      // a quiet frosted card: first line is the date, every other line is "what|time"
                      <div
                        key={k}
                        className="blk blk-card"
                        style={{ ["--bin" as string]: `${inAt}ms`, ["--bout" as string]: `${outAt}ms` }}
                      >
                        {b.text.split("\n").map((line, r) =>
                          r === 0 ? (
                            <span key={r} className="cd-date">{ord(line)}</span>
                          ) : (
                            <span key={r} className="cd-row">
                              <span>{line.split("|")[0]}</span>
                              <b>{line.split("|")[1]}</b>
                            </span>
                          ),
                        )}
                      </div>
                    ) : (
                      <p
                        key={k}
                        className={`blk blk-${b.kind}`}
                        style={{ ["--bin" as string]: `${inAt}ms`, ["--bout" as string]: `${outAt}ms` }}
                      >
                        {rich(b.text)}
                      </p>
                    )
                  );
                })}
                {s.final && (
                  <div className="blk blk-cta" style={{ ["--bin" as string]: `${t0 + 900 + s.blocks.length * BLOCK_STAGGER + 500}ms` }}>
                    <button type="button" className="btn btn-solid" onClick={onFinish}>
                      More details &amp; RSVP
                    </button>
                    <button type="button" className="story-replay" onClick={onReplay}>
                      ↺ Watch again
                    </button>
                  </div>
                )}
              </div>
              </div>
            </section>
          );
        })}

        <div className="story-vignette" aria-hidden="true" />
        <button type="button" className="story-skip" onClick={onFinish}>
          Skip
        </button>
        <button
          type="button"
          className="story-pp"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setUserPaused((v) => !v)}
          aria-pressed={userPaused}
          aria-label={userPaused ? "Play the invitation" : "Pause the invitation"}
        >
          {userPaused ? "▶ Play" : "❚❚ Pause"}
        </button>
      </div>
    </div>
  );
}
