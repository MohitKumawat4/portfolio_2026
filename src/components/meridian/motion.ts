"use client";

import { useEffect } from "react";

const unit = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => unit(x) ** 2 * (3 - 2 * unit(x));

// Native scroll owns position (including anchor jumps and browser history).
// Velocity is a short-lived accent on artwork only. Stop requesting frames
// as soon as the accent settles.
export function useChoreography() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".meridian");
    if (!root) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const scenes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-scene]"),
    );
    // Preserve the reader's place even when a two-column case becomes a
    // stacked phone layout. Use sticky travel for pinned scenes and the
    // viewport centre for ordinary content.
    let anchor:
      { scene: HTMLElement; fraction: number; pinned: boolean } | undefined;
    let width = innerWidth;
    let viewportHeight = innerHeight;
    let frame = 0;
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let speed = 0;
    function draw(time: number) {
      frame = 0;
      if (!root) return;
      const h = window.innerHeight;
      const resizing =
        width !== innerWidth || Math.abs(h - viewportHeight) > 140;
      width = innerWidth;
      viewportHeight = h;
      if (
        resizing &&
        anchor &&
        !preference.matches &&
        !document.activeElement?.matches("textarea, input")
      ) {
        const { scene, fraction, pinned } = anchor;
        const { top, height } = scene.getBoundingClientRect();
        const shift = pinned
          ? fraction *
            (height -
              (scene.querySelector(".mk-stage, .mk-window")?.clientHeight || h))
          : fraction * height - h / 2;
        window.scrollBy({ top: top + shift, behavior: "instant" });
        lastY = window.scrollY;
        speed = 0;
      }
      const y = window.scrollY;
      const dt = Math.min(50, Math.max(1, time - lastTime));
      const delta = Math.max(-1, Math.min(1, (y - lastY) / dt / 2));
      speed += (delta - speed) * (1 - Math.exp(-dt / 95));
      lastTime = time;
      lastY = y;
      if (Math.abs(speed) < 0.002 || preference.matches) speed = 0;
      const progress = unit(
        y / Math.max(1, document.documentElement.scrollHeight - h),
      );
      const boxes = scenes.map((scene) => scene.getBoundingClientRect());
      let next: typeof anchor;
      // The sticky canvas is sized to the small viewport. Browser chrome
      // appearing or retracting on mobile must not advance its animation.
      const stickyHeight =
        scenes[0].querySelector(".mk-stage")?.clientHeight || h;
      root.style.setProperty("--read", String(progress));
      scenes.forEach((scene, i) => {
        const { top, height, bottom } = boxes[i];
        if (bottom < -h * 0.2 || top > h * 1.2) return;
        const local = unit(-top / Math.max(1, height - stickyHeight));
        const kind = scene.dataset.scene;
        const pinned = kind === "intro" || kind === "window";
        if (pinned && top <= 1 && bottom >= stickyHeight - 1) {
          next = { scene, pinned, fraction: local };
        } else if (
          !next?.pinned &&
          !pinned &&
          top <= h / 2 &&
          bottom >= h / 2
        ) {
          next = { scene, pinned, fraction: (h / 2 - top) / height };
        }
        const entered = unit((h - top) / Math.min(h * 0.84, height + h * 0.15));
        const travel = unit((h - top) / (h + height));
        const set = (name: string, value: number) =>
          scene.style.setProperty(name, value.toFixed(4));
        set("--enter", smooth(entered));
        set("--travel", travel);
        if (kind === "case") set("--speed", speed);
        if (kind === "gallery" || kind === "history")
          set("--trace", unit((h * 0.53 - top) / height));
        if (scene.dataset.scene === "intro") {
          set("--rise", local);
          set("--veil", unit((local - 0.08) / 0.92));
          set("--leave", smooth((local - 0.07) / 0.56));
        }
        if (scene.dataset.scene === "window") {
          set("--through", smooth(local));
          set("--dim", smooth((local - 0.45) / 0.55));
        }
      });
      anchor = next;
      if (speed) frame = requestAnimationFrame(draw);
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(request);
    observer.observe(root);
    scenes.forEach((scene) => observer.observe(scene));
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    preference.addEventListener("change", request);
    request();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      preference.removeEventListener("change", request);
    };
  }, []);
}
