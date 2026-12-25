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

// In units of one pair's reading distance. The first pair is centred at
// 1.15 strides and the last at count + .15, leaving room for both gates.
function galleryCamera(gallery: HTMLElement, skills: HTMLElement) {
  const pairs = Array.from(gallery.querySelectorAll<HTMLElement>(".mk-pair"));
  const title = gallery.querySelector<HTMLElement>(".mk-gate-title")!;
  const ring = gallery.querySelector<HTMLElement>(".mk-portal")!;
  const courtyard = gallery.querySelector<HTMLElement>(".mk-courtyard")!;
  const city = gallery.querySelector<HTMLElement>(".mk-city")!;
  const evening = skills.querySelector<HTMLElement>(".mk-evening")!;
  const rows = Array.from(skills.querySelectorAll<HTMLElement>(".mk-group"));
  return (progress: number, w: number, h: number, staticMode: boolean) => {
    const count = pairs.length;
    const t = progress * (count + 2);
    const depart = ramp(t, 0, 0.38);
    const entry = ramp(t, 0, 0.78);
    const exit = ramp(t, count + 0.53, count + 1.29);
    const diameter = 0.81 * Math.min(w, h);
    const far = Math.hypot(w, h) + 12;
    const leaving = t >= count + 0.53;
    const approach = leaving ? exit : entry;
    const size = leaving
      ? 2 + (far - 2) * exit ** 1.4
      : diameter + (far - diameter) * entry;
    set(title, "--depart", staticMode ? 0 : depart);
    const pastTitle = !staticMode && depart > 0.8;
    if (title.inert !== pastTitle) title.inert = pastTitle;
    set(courtyard, "--drift", entry);
    if (courtyard.hidden !== entry >= 1) courtyard.hidden = entry >= 1;
    ring.classList.toggle("is-through", approach >= 1);
    set(ring, "--diameter", diameter, "px");
    set(ring, "--zoom", size / diameter);
    set(ring, "--approach", approach);
    set(
      ring,
      "--spark",
      ramp(t, count + 0.46, count + 0.54) *
        (leaving ? 1 - ramp(size, 3, 40) : 1),
    );
    set(ring, "--flare", Math.sin(approach * Math.PI));
    set(city, "--aperture", entry === 1 ? far / 2 : size / 2, "px");
    set(city, "--push", entry);
    set(city, "--dusk", ramp(t, 0.38, count + 0.85));
    set(city, "--shade", ramp(t, 0.42, 0.96));
    // Open the rim directly onto the sticky Skills landscape. Its sky and
    // rooftops stay mounted at exactly the same coordinates after the zoom.
    evening.classList.toggle("is-open", staticMode || exit === 1);
    const radius = leaving ? size / 2 : 0;
    set(evening, "--aperture", radius, "px");
    set(evening, "--crossing", staticMode ? 1 : exit);
    const reveal = staticMode ? 1 : unit((t - count - 1.33) / 0.59);
    const pointerEvents = reveal === 0 ? "none" : "";
    if (skills.style.pointerEvents !== pointerEvents)
      skills.style.pointerEvents = pointerEvents;
    set(skills, "--heading", ramp(reveal, 0, 0.55));
    rows.forEach((row, i) => {
      const start = 0.08 + (i / Math.max(1, rows.length - 1)) * 0.41;
      set(row, "--enter", ramp(reveal, start, start + 0.51));
    });
    pairs.forEach((pair, i) => {
      const delta = t - (i + 1.15);
      const distance = Math.abs(delta);
      const visible = staticMode || distance < 0.64;
      if (pair.hidden === visible) pair.hidden = !visible;
      if (!visible) return;
      const slide = staticMode ? 0 : ramp(distance, 0.21, 0.59);
      const alpha = staticMode ? 1 : 1 - ramp(distance, 0.32, 0.55);
      const inactive = alpha < 0.65;
      if (pair.inert !== inactive) pair.inert = inactive;
      set(pair, "--slide", slide);
      set(pair, "--tilt", Math.sign(delta) * slide);
      set(pair, "--alpha", alpha);
      set(pair, "--label", staticMode ? 1 : 1 - ramp(distance, 0.26, 0.49));
    });
  };
}

function careerCamera(section: HTMLElement, footer: HTMLElement) {
  const jobs = Array.from(section.querySelectorAll<HTMLElement>(".mk-job"));
  const nodes = Array.from(
    section.querySelectorAll<HTMLAnchorElement>(".mk-route a"),
  );
  const traces = Array.from(
    section.querySelectorAll<SVGPathElement>(".mk-drawing"),
  );
  const lengths = traces.map((path) => path.getTotalLength());
  const beacon = section.querySelector<HTMLElement>(".mk-beacon")!;
  // The last part of the pin belongs to sunrise. Drive the sky, landmark,
  // and lettering with the same filtered distance as the checkpoint light.
  return (
    distance: number,
    length: number,
    sunrise: number,
    staticMode: boolean,
  ) => {
    const routeLength = Math.max(1, length - sunrise);
    const steps = (distance / routeLength) * (jobs.length + 0.1);
    const position = Math.min(jobs.length - 1, Math.max(0, steps - 0.5));
    const dawn = staticMode
      ? 1
      : unit((distance - routeLength) / Math.max(1, sunrise));
    const t = staticMode
      ? 0.42
      : unit(distance / (routeLength + sunrise * 0.4));
    set(section, "--night", t);
    set(section, "--arc", Math.sin(t * Math.PI));
    set(section, "--morning", staticMode ? 0 : ramp(dawn, 0, 0.49));
    // Keep the two skylines separated by the rose mist.
    set(section, "--fort", staticMode ? 1 : 1 - ramp(dawn, 0.16, 0.42));
    set(footer, "--palace", ramp(dawn, 0.42, 0.54));
    const story = staticMode ? 1 : 1 - ramp(dawn, 0.01, 0.27);
    set(section, "--story", story);
    section.classList.toggle("is-dawn", story === 0);
    set(footer, "--blend", ramp(dawn, 0.29, 0.64));
    set(footer, "--dawn", ramp(dawn, 0.38, 0.91));
    // Start wide once the fort has cleared. Settle the camera before the copy.
    set(footer, "--push", ramp(dawn, 0.5, 0.9));
    set(footer, "--hello", ramp(dawn, 0.6, 0.92));
    set(footer, "--reach", ramp(dawn, 0.68, 0.97));
    const pointerEvents = dawn < 0.78 ? "none" : "";
    if (footer.style.pointerEvents !== pointerEvents)
      footer.style.pointerEvents = pointerEvents;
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
      set(path, "stroke-dashoffset", 1 - fraction);
    });
    jobs.forEach((job, i) => {
      const distance = position - i;
      const selected = Math.round(position) === i;
      set(nodes[i], "--lit", 1 - ramp(Math.abs(distance), 0.15, 0.55));
      // Let the text disappear just as the beacon changes checkpoints.
      const opacity = staticMode ? 1 : 1 - ramp(Math.abs(distance), 0.32, 0.5);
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
    const skills = root.querySelector<HTMLElement>(".mk-skills")!;
    const footer = root.querySelector<HTMLElement>(".mk-end")!;
    const arrival = footer.querySelector<HTMLElement>("#hire")!;
    const fly = gallery && galleryCamera(gallery, skills);
    const route = career && careerCamera(career, footer);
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
    const settled = new Map<HTMLElement, boolean>();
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
      const sunrise = arrival.offsetTop;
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
        if (
          kind === "intro" ||
          kind === "gallery" ||
          kind === "craft" ||
          kind === "career" ||
          kind === "footer"
        )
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
        // A jump to a hash can skip a pin entirely. Draw the endpoint once
        // so the incoming landscape has the correct state in both directions.
        if (!nearby && !modeChange && !resizing) {
          if (kind !== "gallery" && kind !== "career") return;
          const end = top < 0;
          if (settled.get(scene) === end) return;
          settled.set(scene, end);
        } else {
          settled.delete(scene);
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
            followCareer(local * lengths[i], now, reset),
            lengths[i],
            sunrise,
            reduced,
          );
          return;
        }
        if (kind === "footer") return;
        if (kind === "craft") {
          set(scene, "--travel", reduced ? 0.5 : ramp(bottom, h, 0));
          if (career)
            set(career, "--nightfall", reduced ? 0 : ramp(bottom, h, 0.78 * h));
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
