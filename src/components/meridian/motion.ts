"use client";

import { useEffect } from "react";

const unit = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => unit(x) ** 2 * (3 - 2 * unit(x));
const ramp = (x: number, from: number, to: number) =>
  smooth((x - from) / (to - from));

function set(
  el: HTMLElement | SVGElement,
  name: string,
  value: number,
  suffix = "",
) {
  const next = value.toFixed(5) + suffix;
  if (el.style.getPropertyValue(name) !== next)
    el.style.setProperty(name, next);
}

// Two short, time-based filters absorb wheel steps without taking control of
// native scrolling. Only the pinned cameras need frames after input stops.
function follow(request: () => void) {
  let lead = 0,
    position = 0,
    last = 0;
  return (target: number, now: number, reset: boolean) => {
    if (reset || !last) {
      lead = position = target;
    } else {
      const dt = now - last > 65 ? 16 : Math.min(32, now - last);
      const mix = 1 - Math.exp(-dt / 38);
      lead += (target - lead) * mix;
      position += (lead - position) * mix;
      if (Math.max(Math.abs(target - position), Math.abs(target - lead)) < 0.08)
        position = lead = target;
      else request();
    }
    last = now;
    return position;
  };
}

function galleryCamera(gallery: HTMLElement) {
  const views = Array.from(gallery.querySelectorAll<HTMLElement>(".mk-view"));
  const cases = Array.from(gallery.querySelectorAll<HTMLElement>(".mk-case"));
  const title = gallery.querySelector<HTMLElement>(".mk-gate-title")!;
  const ring = gallery.querySelector<HTMLElement>(".mk-portal")!;
  const courtyard = gallery.querySelector<HTMLElement>(".mk-courtyard")!;
  const frames = cases.map((card) =>
    card.querySelector<HTMLElement>(".mk-frame")!,
  );
  let previous = 0;
  let cover = 1,
    lastWidth = 0,
    lastHeight = 0;
  return (progress: number, w: number, h: number, staticMode: boolean) => {
    const position = progress * views.length;
    const current = Math.min(views.length - 1, Math.floor(position));
    const t = position - current;
    const first = current === 0;
    // All previews share a layout size. Read the mounted one before changing
    // visibility, so the exit covers the screen with minimal overscaling.
    if (w !== lastWidth || h !== lastHeight) {
      const width = frames[previous].offsetWidth || w;
      cover = Math.max(w, h * 1.6) / width;
      lastWidth = w;
      lastHeight = h;
    }
    previous = current;
    const depart = ramp(position, 0, 0.24);
    const diameter = 0.81 * Math.min(w, h);
    const far = Math.hypot(w, h) + 12;
    // Begin at a pinpoint. Ease the diameter at both ends, then let the
    // preview approach while the last edge of the rim clears the corners.
    const approach = ramp(t, 0, 0.42);
    const size = first
      ? diameter + (far - diameter) * approach
      : 2 + (far - 2) * approach ** 1.5;
    const arrival = ramp(t, 0.355, 0.55);
    const leave = ramp(t, 0.71, 0.985);
    const reveal = arrival * (1 - ramp(t, 0.91, 1));
    // Equal changes in log scale feel like equal camera speeds.
    const flight = (cover * 1.46) ** leave;
    set(title, "--depart", staticMode ? 0 : depart);
    const hideTitle = !staticMode && depart > 0.8;
    if (title.inert !== hideTitle) title.inert = hideTitle;
    const through = t >= 0.42;
    if (first) set(courtyard, "--drift", approach);
    const hideCourt = !first || through;
    if (courtyard.hidden !== hideCourt) courtyard.hidden = hideCourt;
    // The following point of light emerges through the dissolving preview.
    // Keep the decorative rotation running through the handoff.
    const seed = current < views.length - 1 ? ramp(t, 0.91, 1) : 0;
    ring.classList.toggle("is-through", through);
    if (through) {
      set(ring, "--spark", seed);
    } else {
      set(ring, "--diameter", diameter, "px");
      set(ring, "--zoom", size / diameter);
      set(ring, "--approach", approach);
      set(ring, "--spark", first ? 0 : 1 - ramp(size, 3, 40));
      set(ring, "--flare", ramp(t, 0, 0.24) * (1 - ramp(t, 0.3, 0.42)));
    }
    views.forEach((view, i) => {
      const active = i === current;
      const behind = i === current - 1 && !through;
      const visible = active || behind;
      if (view.hidden === visible) view.hidden = !visible;
      if (visible && !staticMode) {
        set(view, "--aperture", (active ? size : far) / 2, "px");
        set(view, "--push", active ? ramp(t, 0, 0.56) + 0.32 * leave : 1.32);
        set(view, "--shade", active ? ramp(t, 0.31, 0.54) : 1);
      }
      const card = cases[i];
      const show = staticMode || active;
      if (card.hidden === show) card.hidden = !show;
      const inert = !staticMode && (!active || reveal < 0.65 || leave > 0.06);
      if (card.inert !== inert) card.inert = inert;
      if (!show) return;
      set(card, "--in", staticMode ? 1 : arrival);
      set(card, "--alpha", staticMode ? 1 : reveal);
      set(
        card,
        "--copy",
        staticMode ? 1 : ramp(t, 0.39, 0.55) * (1 - ramp(t, 0.71, 0.83)),
      );
      set(card, "--flight", staticMode ? 1 : flight);
    });
  };
}

function careerCamera(section: HTMLElement) {
  const jobs = Array.from(section.querySelectorAll<HTMLElement>(".mk-job"));
  const nodes = Array.from(
    section.querySelectorAll<HTMLAnchorElement>(".mk-route a"),
  );
  const traces = Array.from(
    section.querySelectorAll<SVGPathElement>(".mk-drawing"),
  );
  const lengths = traces.map((path) => path.getTotalLength());
  const beacon = section.querySelector<HTMLElement>(".mk-beacon")!;
  return (progress: number, staticMode: boolean) => {
    const t = staticMode ? 0.42 : progress;
    const position =
      unit((t * jobs.length - 0.5) / Math.max(1, jobs.length - 1)) *
      (jobs.length - 1);
    set(section, "--night", t);
    set(section, "--arc", Math.sin(t * Math.PI));
    set(section, "--morning", ramp(t, 0.73, 1));
    // Normalize each hill separately so each milestone is reached at its
    // scroll anchor, regardless of the arc length or the screen aspect ratio.
    const segment = Math.min(Math.floor(position), traces.length - 1);
    if (beacon.hidden !== segment < 0) beacon.hidden = segment < 0;
    traces.forEach((path, i) => {
      const fraction = ramp(position - i, 0.13, 0.87);
      if (i === segment) {
        const point = path.getPointAtLength(lengths[i] * fraction);
        set(beacon, "--x", point.x, "%");
        set(beacon, "--y", point.y, "%");
      }
      path.style.strokeDashoffset = String(1 - fraction);
    });
    jobs.forEach((job, i) => {
      const distance = position - i;
      const selected = Math.round(position) === i;
      set(nodes[i], "--lit", 1 - ramp(Math.abs(distance), 0.15, 0.55));
      const opacity = staticMode
        ? 1
        : selected
          ? 1 - 0.35 * ramp(Math.abs(distance), 0.26, 0.5)
          : 0;
      set(job, "--visibility", opacity);
      set(
        job,
        "--offset",
        staticMode ? 0 : Math.max(-1, Math.min(1, distance)),
      );
      const hidden = !staticMode && !selected;
      if (job.hidden !== hidden) job.hidden = hidden;
      if (nodes[i].hasAttribute("aria-current") !== selected) {
        if (selected) nodes[i].setAttribute("aria-current", "step");
        else nodes[i].removeAttribute("aria-current");
      }
    });
  };
}

export function useChoreography() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".meridian");
    if (!root) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const scenes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-scene]"),
    );
    const progressBar = root.querySelector<HTMLElement>(".mk-progress")!;
    const gallery = root.querySelector<HTMLElement>(".mk-projects");
    const career = root.querySelector<HTMLElement>(".mk-career");
    const fly = gallery && galleryCamera(gallery);
    const route = career && careerCamera(career);
    const stage = root.querySelector<HTMLElement>(".mk-stage")!;
    const viewport = gallery?.querySelector<HTMLElement>(".mk-window");
    const hillside = career?.querySelector<HTMLElement>(".mk-hillside");
    const followGallery = follow(request);
    const followCareer = follow(request);
    const bridge = root.querySelector<SVGSVGElement>(".mk-bridge svg");
    let anchor:
      { scene: HTMLElement; fraction: number; pinned: boolean } | undefined;
    let width = innerWidth,
      height = innerHeight,
      frame = 0;
    let wasReduced: boolean | undefined;

    function draw(now: number) {
      frame = 0;
      const h = innerHeight;
      const resizing = width !== innerWidth || Math.abs(h - height) > 140;
      width = innerWidth;
      height = h;
      const reduced = preference.matches;
      const modeChange = wasReduced !== reduced;
      wasReduced = reduced;
      const screen = viewport?.getBoundingClientRect();
      const pinnedHeight = (s: HTMLElement) =>
        s === gallery
          ? screen?.height || h
          : s === career
            ? hillside?.clientHeight || h
            : stage.clientHeight;
      if (
        resizing &&
        anchor &&
        !reduced &&
        !modeChange &&
        !document.activeElement?.matches("textarea,input")
      ) {
        const { scene, fraction, pinned } = anchor;
        const box = scene.getBoundingClientRect();
        const shift = pinned
          ? fraction * (box.height - pinnedHeight(scene))
          : fraction * box.height - h / 2;
        window.scrollBy({ top: box.top + shift, behavior: "instant" });
      }
      const ribbon = bridge?.getBoundingClientRect();
      const boxes = scenes.map((s) => s.getBoundingClientRect());
      const lengths = scenes.map((s, i) =>
        Math.max(1, boxes[i].height - pinnedHeight(s)),
      );
      set(
        progressBar,
        "--read",
        unit(scrollY / Math.max(1, document.documentElement.scrollHeight - h)),
      );
      anchor = undefined;
      scenes.forEach((scene, i) => {
        const { top, height: extent, bottom } = boxes[i];
        const kind = scene.dataset.scene;
        const onScreen = bottom > 0 && top < h;
        if (kind === "intro" || kind === "gallery" || kind === "craft")
          scene.classList.toggle("is-playing", onScreen && !reduced);
        if (kind === "about" && bridge && ribbon) {
          const amount = unit(
            (h * 0.86 - ribbon.top) / (ribbon.height + h * 0.56),
          );
          set(bridge, "--draw", reduced ? 1 : amount);
          set(
            bridge,
            "--fade",
            !gallery || reduced ? 0 : 1 - ramp(-bottom, 0, h * 0.1),
          );
        }
        const nearby = bottom >= -h * 0.25 && top <= 1.25 * h;
        const reset = modeChange || resizing || reduced || !onScreen;
        if (!nearby && !modeChange) {
          if (kind === "gallery")
            followGallery(top < 0 ? lengths[i] : 0, now, true);
          if (kind === "career")
            followCareer(top < 0 ? lengths[i] : 0, now, true);
          return;
        }
        const local = unit(-top / lengths[i]);
        const pinned =
          !reduced &&
          (kind === "intro" || kind === "gallery" || kind === "career");
        if (pinned && top <= 1 && top >= -lengths[i] - 1) {
          anchor = { scene, fraction: local, pinned: true };
        } else if (!anchor?.pinned && top <= h / 2 && bottom >= h / 2) {
          anchor = { scene, fraction: (h / 2 - top) / extent, pinned: false };
        }
        if (kind === "gallery") {
          const camera =
            followGallery(local * lengths[i], now, reset) / lengths[i];
          if (screen && fly) fly(camera, screen.width, screen.height, reduced);
          return;
        }
        if (kind === "career") {
          route?.(
            followCareer(local * lengths[i], now, reset) / lengths[i],
            reduced,
          );
          return;
        }
        const travel = reduced ? 0.5 : unit((h - top) / (h + extent));
        set(scene, "--travel", travel);
        set(
          scene,
          "--enter",
          reduced
            ? 1
            : smooth((h - top) / Math.min(h * 0.84, extent + h * 0.15)),
        );
        if (kind === "intro") {
          set(scene, "--rise", reduced ? 0 : local);
          set(scene, "--veil", reduced ? 0 : unit((local - 0.08) / 0.92));
          set(scene, "--leave", reduced ? 0 : ramp(local, 0.07, 0.63));
        }
      });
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
