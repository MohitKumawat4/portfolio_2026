// The panorama is shared by Skills and Experience, so warm its two exposures
// separately even though they share a sticky container.
const scenes = {
  about: { terrace: "day" },
  gallery: { rooftops: "rooftops", facade: "facade" },
  craft: { afternoon: "jaipur-day" },
  career: { night: "jaipur-night" },
  footer: {
    lakeSky: "jal-mahal",
    hills: "hills",
    water: "lake",
    palace: "palace",
  },
};

const compact = new Set(["facade", "hills", "lake", "palace"]);

export function warmImages(container: Element) {
  container
    .querySelectorAll("img[data-src], img[loading=lazy]")
    .forEach((img) => {
      if (!(img instanceof HTMLImageElement)) return;
      if (img.dataset.src) {
        img.src = img.dataset.src;
        delete img.dataset.src;
      } else img.loading = "eager";
      img.decode().catch(() => {});
    });
}

export function prepareScenes(root: HTMLElement, sections: HTMLElement[]) {
  const small = matchMedia("(max-width: 760px)");
  const warmed = new Set<HTMLElement>();

  function textures(section: HTMLElement) {
    const name = section.dataset.scene as keyof typeof scenes;
    const target =
      name === "craft" || name === "career"
        ? root.querySelector<HTMLElement>(".mk-practice")!
        : section;
    for (const [key, file] of Object.entries(scenes[name] ?? {})) {
      const suffix = small.matches && compact.has(file) ? "-small" : "";
      const src = "/meridian/" + file + suffix + ".webp";
      const image = new Image();
      image.fetchPriority = "low";
      image.src = src;
      target.style.setProperty("--img-" + key, 'url("' + src + '")');
      image.decode().catch(() => {});
    }
  }

  function warm(section?: HTMLElement) {
    if (!section || warmed.has(section)) return;
    warmed.add(section);
    textures(section);
    if (section.dataset.scene === "gallery") {
      const first = section.querySelector(".mk-pair");
      if (first) warmImages(first);
    } else if (section.dataset.scene === "craft") warmImages(section);
  }

  function enter(section: HTMLElement) {
    const i = sections.indexOf(section);
    if (section.dataset.scene === "career") warm(sections[i - 1]);
    warm(section);
    warm(sections[i + 1]);
  }

  // A hash jump can bypass all of the intermediate intersection callbacks.
  function prepareAnchor(hash: string) {
    const section = document
      .getElementById(hash.slice(1))
      ?.closest<HTMLElement>("[data-scene]");
    if (section && root.contains(section)) enter(section);
  }
  function onLink(event: MouseEvent) {
    if (event.target instanceof Element) {
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (link) prepareAnchor(link.hash);
    }
  }
  function resize() {
    warmed.forEach(textures);
  }
  prepareAnchor(location.hash);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (entry.target.classList.contains("mk-pair")) {
        warmImages(entry.target);
        if (entry.target.nextElementSibling)
          warmImages(entry.target.nextElementSibling);
      } else enter(entry.target as HTMLElement);
      observer.unobserve(entry.target);
    }
  });
  sections.forEach((section) => observer.observe(section));
  // In reduced motion all pairs are in normal document flow.
  root.querySelectorAll(".mk-pair").forEach((pair) => observer.observe(pair));
  small.addEventListener("change", resize);
  root.addEventListener("click", onLink);
  return () => {
    observer.disconnect();
    small.removeEventListener("change", resize);
    root.removeEventListener("click", onLink);
  };
}
