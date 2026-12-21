"use client";

import { useEffect, useRef, useState } from "react";
import Story from "./Story";
import type { Scene } from "@/lib/story";

type Props = {
  children: React.ReactNode;
  names: string;
  scenes: Scene[];
  coverLine: string;
  eventName: string;
  dateText: string;
  audioSrc: string | null;
  /** Transparent Ganesha artwork (public/images/ganesh-mask.png) if present; otherwise the built-in line drawing. */
  ganeshaSrc: string | null;
  /** Optional colourway (e.g. "green" for the reception), styled in app/cover.css. */
  theme?: string;
};

/** Scalloped (melted-edge) wax outline, generated once so server and client agree. */
function scallop(r: number, amp: number, lobes = 10): string {
  let d = "";
  for (let i = 0; i <= 200; i++) {
    const t = (i / 200) * Math.PI * 2;
    const rr = r + amp * Math.cos(lobes * t) + 0.8 * Math.sin(3 * t + 1.3);
    d += `${i ? "L" : "M"}${(50 + rr * Math.cos(t)).toFixed(2)} ${(50 + rr * Math.sin(t)).toFixed(2)}`;
  }
  return d + "Z";
}
const SEAL_OUTER = scallop(44, 2.4);
const SEAL_INNER = scallop(41.5, 2.2);

/** How long the doors take to part before the cover is removed; the film is already playing underneath. */
const OPEN_MS = 2600;
const LEAVE_MS = 800;

/**
 * Flow: sealed silk doors -> tap the seal -> doors part onto the film (already playing underneath)
 * -> film ends on a button -> the full scrolling page fades in.
 */
export default function Cover({ children, names, scenes, coverLine, eventName, dateText, audioSrc, ganeshaSrc, theme }: Props) {
  const [phase, setPhase] = useState<"closed" | "opening" | "story" | "static">("closed");
  const [leaving, setLeaving] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [storyKey, setStoryKey] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const resumeAudio = useRef(false);

  useEffect(() => {
    // Preview shortcuts for the hosts: ?story skips the card, ?open skips the card and the film.
    const q = new URLSearchParams(window.location.search);
    if (q.has("open")) setPhase("static");
    else if (q.has("story")) setPhase("story");
  }, []);

  useEffect(() => {
    document.body.style.overflow = phase === "static" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  function openCard() {
    if (phase !== "closed") return;
    setPhase("opening");
    const a = audio.current;
    if (a) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => setPhase("story"), reduce ? 200 : OPEN_MS);
  }

  function finish() {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => {
      setPhase("static");
      setLeaving(false);
      window.scrollTo(0, 0);
    }, LEAVE_MS);
  }

  /** The film's pause / play also pauses the music, and resumes it only if it was playing. */
  function filmPaused(paused: boolean) {
    const a = audio.current;
    if (!a) return;
    if (paused) {
      resumeAudio.current = !a.paused;
      a.pause();
      setPlaying(false);
    } else if (resumeAudio.current) {
      resumeAudio.current = false;
      a.play().then(() => setPlaying(true)).catch(() => {});
    }
  }

  function toggleMusic() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
    else {
      a.pause();
      setPlaying(false);
    }
  }

  const door = (side: "l" | "r") => (
    <div className={`door door-${side}`} aria-hidden="true">
      <div className="door-face">
        <div className="door-img" />
        <div className="door-band door-band-t" />
        <div className="door-band door-band-b" />
      </div>
    </div>
  );

  const showStory = phase === "opening" || phase === "story";

  return (
    <>
      {audioSrc && <audio ref={audio} src={audioSrc} preload="auto" onEnded={() => setPlaying(false)} />}

      {/* the film is mounted as soon as the doors start to part, so they open onto it */}
      {showStory && (
        <Story
          key={storyKey}
          scenes={scenes}
          startDelay={phase === "opening" ? 450 : 0}
          leaving={leaving}
          onFinish={finish}
          onReplay={() => setStoryKey((k) => k + 1)}
          onPausedChange={filmPaused}
        />
      )}

      {(phase === "closed" || phase === "opening") && (
        <div className={`cover${theme ? ` theme-${theme}` : ""}${phase === "opening" ? " opening" : ""}`}>
          {/* Shared artwork: the gold wax seal */}
          <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="gold-edge" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffe98c" />
                <stop offset="0.5" stopColor="#f0b92d" />
                <stop offset="1" stopColor="#a8710f" />
              </linearGradient>
              <radialGradient id="gold-body" cx="35%" cy="30%" r="85%">
                <stop offset="0" stopColor="#ffe27a" />
                <stop offset="0.55" stopColor="#f7c93b" />
                <stop offset="1" stopColor="#d6a022" />
              </radialGradient>
              <radialGradient id="gold-disc" cx="38%" cy="32%" r="80%">
                <stop offset="0" stopColor="#ffe99a" />
                <stop offset="1" stopColor="#f3bf33" />
              </radialGradient>
              <filter id="seal-soft" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.2" />
              </filter>

              {/* Ganesha artwork is a black-on-transparent mask; these filters tint it for the relief effect */}
              <filter id="gx-main" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values="0 0 0 0 0.612  0 0 0 0 0.416  0 0 0 0 0.063  0 0 0 1 0" />
              </filter>
              <filter id="gx-lo" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.22  0 0 0 0 0.02  0 0 0 0.6 0" />
              </filter>
              <filter id="gx-hi" colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.7  0 0 0 0.95 0" />
              </filter>

              {/* fallback Ganesha line drawing (strokes only; colour comes from <use>) */}
              <g id="ganesh">
                <path d="M40 35.5 C40.8 29.5 44.6 26 46.4 21.8 C47.4 19.2 52.6 19.2 53.6 21.8 C55.4 26 59.2 29.5 60 35.5" strokeWidth="1.3" />
                <path d="M40 35.5 C45 37.4 55 37.4 60 35.5" strokeWidth="1.1" />
                <path d="M42.2 31.6 C46.6 33.6 53.4 33.6 57.8 31.6" strokeWidth="0.9" />
                <path d="M50 24.2 C51.6 25.8 51.6 27.8 50 29.4 C48.4 27.8 48.4 25.8 50 24.2Z" strokeWidth="0.9" />
                <circle cx="50" cy="17.4" r="1" strokeWidth="0.9" />
                <path d="M50 36 C48.6 37.8 48.6 40 50 41.6 C51.4 40 51.4 37.8 50 36Z" strokeWidth="0.9" />
                <path d="M41.2 38 C31 31.5 20.5 38 22.6 50 C24 58.5 33 61.5 38.8 55.5" strokeWidth="1.3" />
                <path d="M38.2 42 C32 38.5 26.5 42.5 27.6 49 C28.4 54 32.8 56 36 53" strokeWidth="0.9" />
                <path d="M58.8 38 C69 31.5 79.5 38 77.4 50 C76 58.5 67 61.5 61.2 55.5" strokeWidth="1.3" />
                <path d="M61.8 42 C68 38.5 73.5 42.5 72.4 49 C71.6 54 67.2 56 64 53" strokeWidth="0.9" />
                <path d="M40.6 37.6 C38.2 43.5 39.6 50.5 44 56" strokeWidth="1.2" />
                <path d="M59.4 37.6 C61.8 43.5 60.4 50.5 56 56" strokeWidth="1.2" />
                <path d="M43.4 46.2 Q45.6 44.2 47.8 46.2" strokeWidth="1" />
                <path d="M52.2 46.2 Q54.4 44.2 56.6 46.2" strokeWidth="1" />
                <path d="M50 47.5 C50.8 54 51.4 59.5 49.6 64.5 C48 69.2 42.8 70.6 41 67.4 C39.8 64.8 42 62.6 44.2 64" strokeWidth="3.6" />
                <path d="M45.2 54.4 C43.2 58.2 43.4 61.6 45.4 63.4" strokeWidth="1.2" />
                <path d="M54.8 54.4 C57 58.2 56.8 61.8 54.6 63.6" strokeWidth="1.2" />
              </g>

              <g id="seal-art">
                <path d={SEAL_OUTER} transform="translate(1.5 3.5)" fill="#000" fillOpacity="0.35" filter="url(#seal-soft)" />
                <path d={SEAL_OUTER} fill="url(#gold-edge)" />
                <path d={SEAL_INNER} fill="url(#gold-body)" />
                <path d={SEAL_INNER} transform="translate(-0.6 -0.6)" fill="none" stroke="#fff6d6" strokeOpacity="0.7" strokeWidth="0.8" />
                <circle cx="50" cy="50" r="32.5" fill="url(#gold-disc)" />
                <circle cx="49.3" cy="49.3" r="32.5" fill="none" stroke="#a8710f" strokeOpacity="0.6" strokeWidth="1.3" />
                <circle cx="50.8" cy="50.8" r="32.5" fill="none" stroke="#fff0a8" strokeOpacity="0.8" strokeWidth="1.1" />
                <circle cx="50" cy="50" r="28.5" fill="none" stroke="#b07c14" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="0.1 3.1" strokeLinecap="round" />
                {ganeshaSrc ? (
                  <g>
                    <image href={ganeshaSrc} x="29" y="21" width="42" height="58" preserveAspectRatio="xMidYMid meet" filter="url(#gx-hi)" transform="translate(-0.55 -0.55)" />
                    <image href={ganeshaSrc} x="29" y="21" width="42" height="58" preserveAspectRatio="xMidYMid meet" filter="url(#gx-lo)" transform="translate(0.6 0.6)" />
                    <image href={ganeshaSrc} x="29" y="21" width="42" height="58" preserveAspectRatio="xMidYMid meet" filter="url(#gx-main)" />
                  </g>
                ) : (
                  <g transform="translate(50 49.5) scale(0.82) translate(-50 -46)" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <use href="#ganesh" stroke="#fff6d6" strokeOpacity="0.95" transform="translate(-0.55 -0.55)" />
                    <use href="#ganesh" stroke="#5c3a06" strokeOpacity="0.55" transform="translate(0.6 0.6)" />
                    <use href="#ganesh" stroke="#9c6a10" />
                  </g>
                )}
                <ellipse cx="33" cy="27" rx="15" ry="7" transform="rotate(-35 33 27)" fill="#fff" fillOpacity="0.28" filter="url(#seal-soft)" />
              </g>
            </defs>
          </svg>

          {/* everything lives in a 9:16 frame, centred on wider screens */}
          {theme === "placeholder" || theme === "purple" ? (
            /* temporary opening screen (no wax seal), to be replaced by the real design */
            <div className={`cover-frame ph-frame${theme === "purple" ? " ph-purple" : ""}`}>
              <span className="eyebrow ph-toast">Here&rsquo;s to the forever of</span>
              <span className="script cover-names ph-names">{names}</span>
              <button type="button" className="ph-btn" onClick={openCard}>Tap here</button>
            </div>
          ) : (
          <div className="cover-frame">
            {door("l")}
            {door("r")}

            <div className="cover-top" aria-hidden="true">
              <span className="eyebrow">{coverLine}</span>
              <span className="script cover-names">{names}</span>
              <span className="eyebrow">{eventName}</span>
            </div>

            <button type="button" className="seal" onClick={openCard} aria-label="Open the invitation">
              <svg viewBox="0 0 100 100"><use href="#seal-art" /></svg>
            </button>

            <div className="cover-bottom" aria-hidden="true">
              <span className="cover-date">{dateText}</span>
              <span className="env-hint">Tap the seal to open</span>
            </div>
          </div>
          )}
        </div>
      )}

      {phase === "static" && <div className="static-in">{children}</div>}

      {audioSrc && (phase === "story" || phase === "static") && (
        <button type="button" className="music-btn" onClick={toggleMusic} aria-pressed={playing} aria-label={playing ? "Pause music" : "Play music"}>
          {playing ? "♪ On" : "♪ Off"}
        </button>
      )}
    </>
  );
}
