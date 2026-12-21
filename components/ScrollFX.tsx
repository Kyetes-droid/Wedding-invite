"use client";

import { useEffect } from "react";

/**
 * Scroll choreography for the full page (replaces the old ScrollReveal + BackgroundMotion):
 *  - a gold reading-progress line at the top
 *  - parallax on photo bands ([data-parallax]) and a fade-and-drift on the hero
 *  - directional reveals for anything marked [data-fx="up|fade|left|right|zoom|band"],
 *    staggered among siblings
 * Content stays fully visible without JS, and with reduced motion only the progress line runs.
 */
export default function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bar = document.querySelector<HTMLElement>(".scroll-progress");
    const hero = document.querySelector<HTMLElement>(".hero-photo");
    const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));

    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const max = root.scrollHeight - vh;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : 0})`;
      if (reduce) return;
      if (hero) hero.style.setProperty("--hp", Math.min(1, Math.max(0, y / Math.max(1, hero.offsetHeight))).toFixed(3));
      for (const el of layers) {
        const box = (el.parentElement as HTMLElement).getBoundingClientRect();
        if (box.bottom < -120 || box.top > vh + 120) continue;
        const speed = Number(el.dataset.parallax) || 0.1;
        const offset = box.top + box.height / 2 - vh / 2; // 0 when the band is centred
        el.style.setProperty("--py", `${(-offset * speed).toFixed(1)}px`);
      }
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);

    let io: IntersectionObserver | undefined;
    if (!reduce) {
      const items = Array.from(document.querySelectorAll<HTMLElement>("[data-fx]"));
      const count = new Map<Element, number>();
      for (const el of items) {
        const parent = el.parentElement as Element;
        const n = count.get(parent) ?? 0;
        el.style.setProperty("--fx-i", String(n));
        count.set(parent, n + 1);
      }
      root.classList.add("fx-ready");
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("fx-in");
              io?.unobserve(e.target);
            }
          }
        },
        { threshold: 0.16, rootMargin: "0px 0px -7% 0px" },
      );
      items.forEach((el) => io?.observe(el));
    }

    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      root.classList.remove("fx-ready");
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}
