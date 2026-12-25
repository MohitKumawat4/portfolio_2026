"use client";

import { useEffect } from "react";
import { prepareScenes, warmImages } from "./scene-assets";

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
function galleryCamera(gallery: HTMLElement, practice: HTMLElement) {
  const pairs = Array.from(gallery.querySelectorAll<HTMLElement>(".mk-pair"));
  const loaded = new Set<HTMLElement>();
  const title = gallery.querySelector<HTMLElement>(".mk-gate-title")!;
  const ring = gallery.querySelector<HTMLElement>(".mk-portal")!;
  const courtyard = gallery.querySelector<HTMLElement>(".mk-courtyard")!;
  const city = gallery.querySelector<HTMLElement>(".mk-city")!;
  const evening = practice.querySelector<HTMLElement>(".mk-evening")!;
  const rows = Array.from(practice.querySelectorAll<HTMLElement>(".mk-group"));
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
    if (practice.style.pointerEvents !== pointerEvents)
      practice.style.pointerEvents = pointerEvents;
    set(practice, "--heading", ramp(reveal, 0, 0.55));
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
      if (!staticMode && !loaded.has(pair)) {
        loaded.add(pair);
        warmImages(pair);
        if (pairs[i + 1]) warmImages(pairs[i + 1]);
      }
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

function careerCamera(
  practice: HTMLElement,
  section: HTMLElement,
  footer: HTMLElement,
) {
  const view = practice.querySelector<HTMLElement>(".mk-evening")!;
  const toolbox = practice.querySelector<HTMLElement>(".mk-toolbox")!;
  const jobs = Array.from(section.querySelectorAll<HTMLElement>(".mk-job"));
  const nodes = Array.from(
    section.querySelectorAll<HTMLAnchorElement>(".mk-route a"),
  );
  const traces = Array.from(
    section.querySelectorAll<SVGPathElement>(".mk-drawing"),
  );
  // Sample once in the fixed 100 x 100 SVG viewBox. Calling getPointAtLength
  // after style writes on every scroll frame can force a synchronous layout.
  const paths = traces.map((path) => {
    const length = path.getTotalLength();
    return Array.from({ length: 101 }, (_, i) =>
      path.getPointAtLength((length * i) / 100),
    );
  });
  const beacon = section.querySelector<HTMLElement>(".mk-beacon")!;
  return (
    distance: number,
    length: number,
    twilight: number,
    sunrise: number,
    staticMode: boolean,
  ) => {
    // The sun sets before the first checkpoint. Let the upper sky cool
    // while daylight still reaches the ridge, then turn on the city lights.
    const dusk = staticMode ? 0 : unit(distance / Math.max(1, twilight));
    set(view, "--pullback", smooth(dusk));
    set(view, "--sunset", Math.sin(Math.PI * dusk) ** 2);
    set(view, "--sky", ramp(dusk, 0.1, 0.75));
    set(view, "--lights", ramp(dusk, 0.38, 0.98));
    set(toolbox, "--tools", 1 - ramp(dusk, 0, 0.42));

    const routeLength = Math.max(1, length - twilight - sunrise);
    const traveled = Math.max(0, distance - twilight);
    const steps = (traveled / routeLength) * (jobs.length + 0.1);
    const position = Math.min(jobs.length - 1, Math.max(0, steps - 0.5));
    const dawn = staticMode
      ? 1
      : unit((traveled - routeLength) / Math.max(1, sunrise));
    const sunriseHandoff = 0.39;
    set(view, "--morning", staticMode ? 0 : ramp(dawn, 0, sunriseHandoff));
    set(footer, "--palace", ramp(dawn, 0.42, 0.54));
    const story = staticMode
      ? 1
      : ramp(dusk, 0.48, 0.91) * (1 - ramp(dawn, 0.01, 0.27));
    set(section, "--story", story);
    section.classList.toggle("is-hidden", story === 0);
    set(footer, "--blend", ramp(dawn, sunriseHandoff, 0.68));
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
        const step = Math.min(99, Math.floor(fraction * 100));
        const mix = fraction * 100 - step;
        const a = paths[i][step],
          b = paths[i][step + 1];
        set(beacon, "--x", a.x + (b.x - a.x) * mix, "%");
        set(beacon, "--y", a.y + (b.y - a.y) * mix, "%");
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

// Soft-knee wheel delta compressor: preserves slow & medium scroll 1:1 while
// smoothly saturating extreme trackpad flicks or free-spin wheel spikes.
function compress_wheel_delta(raw_delta: number): number {
  const abs = Math.abs(raw_delta);
  const knee = 80;
  if (abs <= knee) return raw_delta;
  const excess_cap = 85;
  const excess_scale = 170;
  return (
    Math.sign(raw_delta) *
    (knee + excess_cap * Math.tanh((abs - knee) / excess_scale))
  );
}

// Detects whether the wheel event originated inside an independently scrollable
// nested container so dialogs/menus keep native scroll behavior.
function has_scrollable_ancestor(
  start: EventTarget | null,
  delta_y: number,
): boolean {
  let node = start instanceof HTMLElement ? start : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node);
    const overflow_y = style.overflowY;
    if (
      (overflow_y === "auto" || overflow_y === "scroll") &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      const can_scroll_down =
        delta_y > 0 &&
        node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      const can_scroll_up = delta_y < 0 && node.scrollTop > 1;
      if (can_scroll_down || can_scroll_up) return true;
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Velocity-capped smooth scroll guardian:
 * - Slow & brisk scrolling stay natural and responsive (never sluggish).
 * - Hard flicks / free-spin wheel bursts cannot teleport past 2–4 sections
 *   in a single stroke, ensuring scroll-driven transitions remain perceptible.
 */
function install_scroll_guard(
  root: HTMLElement,
  preference: MediaQueryList,
): () => void {
  const doc_el = document.documentElement;
  const prev_scroll_behavior = doc_el.style.scrollBehavior;

  let current = window.scrollY;
  let target = window.scrollY;
  let last_written = window.scrollY;
  let raf_id = 0;
  let last_time = 0;
  let anchor_mode = false;

  const get_max_scroll = () =>
    Math.max(0, doc_el.scrollHeight - window.innerHeight);

  const sync_from_native = () => {
    const live_y = window.scrollY;
    // Re-sync whenever native scroll moved outside our rAF loop (e.g., scrollbar drag or resize)
    if (Math.abs(live_y - last_written) > 2) {
      current = live_y;
      target = live_y;
      last_written = live_y;
      anchor_mode = false;
    }
  };

  const apply_behavior_mode = () => {
    // Disable CSS smooth-scroll while rAF guard is active so they never fight
    doc_el.style.scrollBehavior = preference.matches
      ? prev_scroll_behavior
      : "auto";
  };

  const stop_loop = () => {
    if (raf_id) {
      cancelAnimationFrame(raf_id);
      raf_id = 0;
    }
    last_time = 0;
    anchor_mode = false;
  };

  const tick = (now: number) => {
    raf_id = 0;
    if (preference.matches) {
      stop_loop();
      return;
    }

    // If user grabbed the native scrollbar mid-glide, yield immediately
    if (Math.abs(window.scrollY - last_written) > 4) {
      current = target = last_written = window.scrollY;
      stop_loop();
      return;
    }

    const dt = last_time ? Math.min(32, Math.max(4, now - last_time)) : 16;
    last_time = now;

    const max_scroll = get_max_scroll();
    target = Math.min(max_scroll, Math.max(0, target));

    const remaining = target - current;
    if (Math.abs(remaining) < 0.5) {
      current = target;
      last_written = current;
      window.scrollTo(0, current);
      stop_loop();
      return;
    }

    // Exponential easing paired with a smooth per-second velocity ceiling so
    // fast scrolling stays brisk (~2.25 viewports/sec) without instant skipping.
    const mix = 1 - Math.exp(-dt / (anchor_mode ? 110 : 85));
    let step = remaining * mix;

    const max_px_per_sec = anchor_mode
      ? Math.max(2600, window.innerHeight * 3.1)
      : Math.max(1900, window.innerHeight * 2.25);
    const max_step = max_px_per_sec * (dt / 1000);

    if (Math.abs(step) > max_step) {
      step = Math.sign(step) * max_step;
    }

    current = Math.min(max_scroll, Math.max(0, current + step));
    last_written = current;
    window.scrollTo(0, current);
    raf_id = requestAnimationFrame(tick);
  };

  const start_loop = () => {
    if (!raf_id) {
      last_time = 0;
      raf_id = requestAnimationFrame(tick);
    }
  };

  const on_wheel = (e: WheelEvent) => {
    if (preference.matches || root.inert) return;
    // Allow browser pinch-to-zoom, horizontal-only gestures, open modals, and nested scroll areas
    if (e.ctrlKey || e.metaKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.25) return;
    if (document.querySelector("dialog[open]")) return;
    if (has_scrollable_ancestor(e.target, e.deltaY)) return;

    const raw_delta =
      e.deltaMode === 1
        ? e.deltaY * 40
        : e.deltaMode === 2
          ? e.deltaY * window.innerHeight
          : e.deltaY;

    if (raw_delta === 0) return;

    e.preventDefault();
    sync_from_native();
    // If user interrupts an in-progress anchor glide, pivot from live position
    if (anchor_mode) {
      target = current;
      anchor_mode = false;
    }

    const compressed = compress_wheel_delta(raw_delta);
    const max_scroll = get_max_scroll();
    // Cap how far ahead target can run from current (~0.78 viewport) so a
    // single trackpad flick cannot queue multiple sections at once.
    const max_lead = Math.max(540, window.innerHeight * 0.78);
    const next_target = Math.min(max_scroll, Math.max(0, target + compressed));
    target = Math.min(
      current + max_lead,
      Math.max(current - max_lead, next_target),
    );
    start_loop();
  };

  const on_key_down = (e: KeyboardEvent) => {
    if (preference.matches || root.inert) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector("dialog[open]")) return;

    const active = document.activeElement;
    if (
      active &&
      active.matches(
        "input, textarea, select, button, a, [contenteditable='true']",
      )
    ) {
      return;
    }

    let delta = 0;
    if (e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
      delta = window.innerHeight * 0.75;
    } else if (e.key === "PageUp" || (e.key === " " && e.shiftKey)) {
      delta = -window.innerHeight * 0.75;
    } else {
      return;
    }

    e.preventDefault();
    sync_from_native();
    // If user interrupts an in-progress anchor glide, pivot from live position
    if (anchor_mode) {
      target = current;
      anchor_mode = false;
    }
    const max_scroll = get_max_scroll();
    const max_lead = Math.max(600, window.innerHeight * 0.85);
    const next_target = Math.min(max_scroll, Math.max(0, target + delta));
    target = Math.min(
      current + max_lead,
      Math.max(current - max_lead, next_target),
    );
    start_loop();
  };

  const on_anchor_click = (e: MouseEvent) => {
    if (preference.matches) return;
    const anchor =
      e.target instanceof Element
        ? e.target.closest<HTMLAnchorElement>('a[href^="#"]')
        : null;
    if (!anchor) return;
    const hash = anchor.getAttribute("href");
    if (!hash || hash === "#") return;
    const destination = document.querySelector<HTMLElement>(hash);
    if (!destination) return;

    e.preventDefault();
    sync_from_native();
    const dest_y =
      hash === "#home"
        ? 0
        : Math.min(
            get_max_scroll(),
            Math.max(
              0,
              destination.getBoundingClientRect().top + window.scrollY,
            ),
          );
    target = dest_y;
    anchor_mode = true;
    history.pushState(null, "", hash);
    start_loop();
  };

  apply_behavior_mode();
  window.addEventListener("wheel", on_wheel, { passive: false });
  window.addEventListener("keydown", on_key_down);
  root.addEventListener("click", on_anchor_click);
  preference.addEventListener("change", apply_behavior_mode);

  return () => {
    stop_loop();
    doc_el.style.scrollBehavior = prev_scroll_behavior;
    window.removeEventListener("wheel", on_wheel);
    window.removeEventListener("keydown", on_key_down);
    root.removeEventListener("click", on_anchor_click);
    preference.removeEventListener("change", apply_behavior_mode);
  };
}

export function useChoreography() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".meridian");
    if (!root) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const teardown_scroll_guard = install_scroll_guard(root, preference);
    const scenes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-scene]"),
    );
    const stopPreparing = prepareScenes(root, scenes);
    const progressBar = root.querySelector<HTMLElement>(".mk-progress")!;
    const gallery = root.querySelector<HTMLElement>(".mk-projects");
    const career = root.querySelector<HTMLElement>(".mk-career");
    const practice = root.querySelector<HTMLElement>(".mk-practice")!;
    const toolbox = practice.querySelector<HTMLElement>(".mk-toolbox")!;
    const skillsAnchor = practice.querySelector<HTMLElement>("#skills")!;
    const firstStop = career?.querySelector<HTMLElement>("#experience");
    const footer = root.querySelector<HTMLElement>(".mk-end")!;
    const arrival = footer.querySelector<HTMLElement>("#hire")!;
    const fly = gallery && galleryCamera(gallery, practice);
    const route = career && careerCamera(practice, career, footer);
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

    const rising = stage.querySelectorAll<HTMLElement | SVGElement>(
      ".mk-distant, .mk-fort, .mk-instrument, .mk-dial, .mk-axis, .mk-sun, .mk-portrait, .mk-copy",
    );
    const veiled = stage.querySelectorAll<HTMLElement>(
      ".mk-light, .mk-portrait, .mk-shadow, .mk-sill",
    );
    const leaving = stage.querySelectorAll<HTMLElement>(".mk-copy, .mk-base");

    // Sticky children move, but their outer sections stay in document space.
    // Read geometry only when layout changes, before any scroll-frame writes.
    function measure() {
      const y = scrollY;
      const screen = viewport?.getBoundingClientRect();
      const introHeight = stage.clientHeight;
      const careerHeight = hillside?.clientHeight || innerHeight;
      const ribbon = bridge?.getBoundingClientRect();
      return {
        screen,
        sunrise: arrival.offsetTop,
        twilight: firstStop?.offsetTop ?? 0,
        overflow: Math.max(0, toolbox.offsetHeight - innerHeight),
        skillsTop: skillsAnchor.getBoundingClientRect().top + y,
        maxScroll: Math.max(
          1,
          document.documentElement.scrollHeight - innerHeight,
        ),
        ribbon: ribbon && { top: ribbon.top + y, height: ribbon.height },
        boxes: scenes.map((scene) => {
          const box = scene.getBoundingClientRect();
          const pinnedHeight =
            scene === gallery
              ? screen?.height || innerHeight
              : scene === career
                ? careerHeight
                : introHeight;
          return {
            top: box.top + y,
            height: box.height,
            length: Math.max(1, box.height - pinnedHeight),
          };
        }),
      };
    }
    let layout: ReturnType<typeof measure> | undefined;
    function invalidate() {
      layout = undefined;
      request();
    }
    function draw(now: number) {
      frame = 0;
      const h = innerHeight;
      const resizing = width !== innerWidth || Math.abs(h - height) > 140;
      const reduced = preference.matches;
      const modeChange = wasReduced !== reduced;
      if (!layout || width !== innerWidth || height !== h || modeChange)
        layout = measure();
      width = innerWidth;
      height = h;
      wasReduced = reduced;
      const {
        screen,
        boxes,
        ribbon,
        overflow,
        skillsTop,
        sunrise,
        twilight,
        maxScroll,
      } = layout;
      if (
        resizing &&
        anchor &&
        !reduced &&
        !modeChange &&
        !document.activeElement?.matches("textarea,input")
      ) {
        const { scene, fraction, pinned } = anchor;
        const box = boxes[scenes.indexOf(scene)];
        const shift = pinned
          ? fraction * box.length
          : fraction * box.height - h / 2;
        window.scrollTo({ top: box.top + shift, behavior: "instant" });
      }
      const y = scrollY;
      set(progressBar, "--read", unit(y / maxScroll));
      anchor = undefined;
      scenes.forEach((scene, i) => {
        const { height: extent, length } = boxes[i];
        const top = boxes[i].top - y;
        const bottom = top + extent;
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
            (h * 0.86 + y - ribbon.top) / (ribbon.height + h * 0.56),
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
        const local = unit(-top / length);
        const pinned =
          !reduced &&
          (kind === "intro" || kind === "gallery" || kind === "career");
        if (pinned && top <= 1 && top >= -length - 1) {
          anchor = { scene, fraction: local, pinned: true };
        } else if (!anchor?.pinned && top <= h / 2 && bottom >= h / 2) {
          anchor = { scene, fraction: (h / 2 - top) / extent, pinned: false };
        }
        if (kind === "gallery") {
          const camera = followGallery(local * length, now, reset) / length;
          if (screen && fly) fly(camera, screen.width, screen.height, reduced);
          return;
        }
        if (kind === "career") {
          route?.(
            followCareer(local * length, now, reset),
            length,
            twilight,
            sunrise,
            reduced,
          );
          return;
        }
        if (kind === "footer") return;
        if (kind === "craft") {
          // Allow oversized toolkits to finish scrolling before sunset.
          const lift = reduced
            ? 0
            : Math.min(overflow, Math.max(0, y - skillsTop));
          set(toolbox, "--lift", -lift, "px");
          return;
        }
        if (kind === "intro") {
          const rise = reduced ? 0 : local;
          const veil = unit((rise - 0.08) / 0.92);
          const leave = ramp(rise, 0.07, 0.63);
          rising.forEach((el) => set(el, "--mk-rise", rise));
          veiled.forEach((el) => set(el, "--mk-veil", veil));
          leaving.forEach((el) => set(el, "--mk-leave", leave));
          return;
        }
        set(scene, "--travel", reduced ? 0.5 : unit((h - top) / (h + extent)));
        set(
          scene,
          "--enter",
          reduced
            ? 1
            : smooth((h - top) / Math.min(h * 0.84, extent + h * 0.15)),
        );
      });
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(invalidate);
    observer.observe(root);
    observer.observe(toolbox);
    if (bridge) observer.observe(bridge);
    scenes.forEach((scene) => observer.observe(scene));
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", invalidate);
    preference.addEventListener("change", request);
    request();
    return () => {
      stopPreparing();
      teardown_scroll_guard();
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", request);
      removeEventListener("resize", invalidate);
      preference.removeEventListener("change", request);
    };
  }, []);
}
