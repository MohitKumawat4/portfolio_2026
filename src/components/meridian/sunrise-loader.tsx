"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { portrait } from "./portrait";
import {
  decodeScene,
  readSettings,
  sceneUrl,
  type Settings,
} from "./hero-settings";

const sky = sceneUrl("dawn");
const clouds = "/meridian/vapour.webp";

function decode(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode();
}

// Weights represent readiness milestones, not bytes transferred. Wait for the
// actual portrait as well as the two textures painted by the hero CSS.
function heroAssets(background: Promise<void>) {
  const photo = document.querySelector<HTMLImageElement>(".mk-portrait img")!;
  return [
    {
      weight: 35,
      ready: photo.decode().catch(() => {
        photo.src = "/dp.png";
        return photo.decode();
      }),
    },
    { weight: 35, ready: background },
    { weight: 10, ready: decode(clouds) },
    {
      weight: 20,
      ready: Promise.allSettled([
        document.fonts.load('400 48px "Instrument Serif"'),
        document.fonts.load('italic 400 48px "Instrument Serif"'),
        document.fonts.load('500 16px "DM Sans"'),
      ]),
    },
  ];
}

export function SunriseLoader({
  restore,
}: {
  restore: (value: Settings) => void;
}) {
  preload("/meridian/sunrise-loader.webp", {
    as: "image",
    fetchPriority: "high",
  });
  preload(portrait, { as: "image", fetchPriority: "high" });
  preload(sky, { as: "image", fetchPriority: "high" });
  const overlay = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const loader = overlay.current!;
    const page = document.querySelector<HTMLElement>(".meridian")!;
    const number = loader.querySelector("span")!;
    const trail = loader.querySelector<SVGPathElement>(".mk-sun-trail")!;
    const sun = loader.querySelector<HTMLElement>(".mk-loader-sun")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0,
      timer = 0,
      target = 0,
      progress = 0,
      last = 0;
    let cancelled = false;
    page.inert = true;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";

    function unlock() {
      page.inert = false;
      html.style.overflow = overflow;
    }
    function draw(now: number) {
      frame = 0;
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      progress = reduced ? target : Math.min(target, progress + dt / 7);
      const value = Math.floor(progress);
      number.textContent = String(value);
      loader.setAttribute("aria-valuenow", String(value));
      trail.style.strokeDashoffset = String(100 - progress);
      const angle = (progress * Math.PI) / 100;
      sun.style.left = (1 - Math.cos(angle)) * 50 + "%";
      sun.style.bottom = Math.sin(angle) * 100 + "%";
      if (progress < target) frame = requestAnimationFrame(draw);
      else if (progress === 100) {
        clearTimeout(deadline);
        unlock();
        loader.classList.add("is-complete");
        timer = window.setTimeout(() => setDone(true), reduced ? 0 : 360);
      }
    }
    function advance(weight: number) {
      if (cancelled || target === 100) return;
      target = Math.min(100, target + weight);
      if (!frame) frame = requestAnimationFrame(draw);
    }
    // A stalled connection or broken asset must never trap the visitor.
    const deadline = window.setTimeout(() => advance(100), 10000);
    // Restore only after decoding. An expired request must not undo a later edit.
    const settings = readSettings();
    const background = decodeScene(settings.scene).then(
      () => {
        if (!cancelled && target < 100) restore(settings);
      },
      () => decode(sky),
    );
    for (const { weight, ready } of heroAssets(background)) {
      ready.then(
        () => advance(weight),
        () => advance(weight),
      );
    }
    return () => {
      cancelled = true;
      clearTimeout(deadline);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      unlock();
    };
  }, [restore]);

  if (done) return null;
  return (
    <div
      ref={overlay}
      className="mk-loader"
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuenow={0}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="mk-loader-logo">
        M<i>K</i>
      </div>
      <div className="mk-sun-path">
        <svg
          viewBox="0 0 1200 600"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 600 A600 600 0 0 1 1200 600"
            stroke="#9d502b"
            strokeWidth="1.6"
            strokeDasharray="1 8"
            strokeLinecap="round"
          />
          <path
            className="mk-sun-trail"
            d="M0 600 A600 600 0 0 1 1200 600"
            stroke="#fffced"
            strokeWidth="2.5"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset="100"
          />
          <path
            d="M600 -11v22 M168 168l16 16 M1032 168l-16 16"
            stroke="#98552e"
            strokeWidth="1.6"
          />
        </svg>
        <div className="mk-loader-sun" />
        <div className="mk-load-status">
          <div>
            <span>0</span>%
          </div>
          <small>Loading portfolio</small>
        </div>
      </div>
    </div>
  );
}
