import { useRef, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Plus,
  X,
} from "lucide-react";
import type { PortfolioData, PortfolioProject } from "@/lib/portfolio-data";
import { Birds, SandstoneRing } from "./scenery";

const number = (i: number) => String(i).padStart(2, "0");

// Keep existing project links stable even when two entries share a stop.
// Let uncurated CMS entries keep their published order.
function pairProjects(projects: PortfolioProject[]) {
  const remaining = new Set(projects);
  const groups: { title: string; items: PortfolioProject[] }[] = [];
  for (const [title, left, right] of [
    ["Client work", "Aravali Roots", "Registration360"],
    ["Front-end", "OM Advertising", "3D Portfolio"],
    ["Backend systems", "Ultima", "Strike"],
  ]) {
    const items = projects.filter((p) => [left, right].includes(p.title));
    if (items.length !== 2) continue;
    groups.push({ title, items });
    items.forEach((p) => remaining.delete(p));
  }
  const rest = Array.from(remaining);
  for (let i = 0; i < rest.length; i += 2) {
    const items = rest.slice(i, i + 2);
    groups.push({
      title:
        items[0].type && items.every((p) => p.type === items[0].type)
          ? items[0].type
          : "More work",
      items,
    });
  }
  return groups;
}

// Only replace the local originals. CMS overrides retain their own URLs.
const covers = new Map([
  ["/meridian/jawai.webp", "/meridian/jawai-cover.webp"],
  ["/meridian/storefront.webp", "/meridian/storefront-cover.webp"],
  ["/projects/portfolio.png", "/meridian/portfolio.webp"],
  ["/projects/ultima.png", "/meridian/ultima.webp"],
  ["/projects/strike.png", "/meridian/strike.webp"],
]);

function Project({ project: p }: { project: PortfolioProject }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const brand = p.image_url === "/meridian/registration.svg";
  const notes = [p.problem, p.architecture, p.outcome].filter(Boolean);
  return (
    <article className="mk-case">
      <button
        className="mk-postcard"
        aria-haspopup="dialog"
        aria-label={p.title + " project details"}
        onClick={() => dialog.current?.showModal()}
      >
        <span className={"mk-cover" + (brand ? " mk-registration" : "")}>
          {p.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              data-src={covers.get(p.image_url) ?? p.image_url}
              decoding="async"
              alt=""
            />
          )}
          {(brand || !p.image_url) && <strong>{p.title}</strong>}
        </span>
        <span className="mk-caption">
          <span>{p.title}</span>
          <Plus size={18} />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={p.title + " details"}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <form method="dialog">
            <button aria-label="Close details">
              <X size={20} />
            </button>
          </form>
          <span className="mk-micro">{p.type}</span>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          {(notes.length ? notes : [p.details])
            .filter((t) => t && t !== p.description)
            .map((t) => (
              <p key={t}>{t}</p>
            ))}
          <div className="mk-tags">
            {p.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          {p.live_url && !p.live_url.startsWith("#") && (
            <a
              className="mk-visit"
              href={p.live_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit project <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </dialog>
    </article>
  );
}

export function Work({ projects }: Pick<PortfolioData, "projects">) {
  const groups = pairProjects(projects);
  const target = (i: number) =>
    i < 0
      ? "#work"
      : i >= groups.length
        ? "#skills"
        : "#project-" + (projects.indexOf(groups[i].items[0]) + 1);
  return (
    <section
      className="mk-projects"
      data-scene="gallery"
      id="work"
      aria-labelledby="work-title"
      style={{ "--count": groups.length } as CSSProperties}
    >
      <div id="projects" />
      <div className="mk-stops" aria-hidden="true">
        {groups.map(({ items }) => (
          <div key={items[0].id}>
            {items.map((p) => (
              <span key={p.id} id={"project-" + (projects.indexOf(p) + 1)} />
            ))}
          </div>
        ))}
      </div>
      <div className="mk-window">
        <div className="mk-views" aria-hidden="true">
          <div className="mk-courtyard" />
          <div className="mk-city">
            <div className="mk-rooftops" />
            <Birds />
            <div className="mk-rose-mist" />
            <div className="mk-hawa" />
            <div className="mk-blue-hour" />
          </div>
          <SandstoneRing />
        </div>
        <div className="mk-gate-title">
          <span className="mk-micro">02 &nbsp; / &nbsp; Portfolio</span>
          <h2 id="work-title">
            Selected <i>work</i>
          </h2>
          <a href={target(0)} aria-label="Continue to projects">
            <ArrowDown size={22} />
          </a>
        </div>
        {groups.map(({ title, items }, i) => (
          <section className="mk-pair" key={items[0].id} aria-label={title}>
            <div className="mk-pair-title">
              <span className="mk-micro">
                {number(i + 1)} &nbsp; / &nbsp; {number(groups.length)}
              </span>
              <h3>{title}</h3>
            </div>
            <div className="mk-cards">
              {items.map((p) => (
                <Project key={p.id} project={p} />
              ))}
            </div>
            <nav aria-label={title + " navigation"}>
              <a
                href={target(i - 1)}
                aria-label={i ? "Previous pair" : "Selected work"}
              >
                <ArrowLeft size={20} />
              </a>
              <a
                href={target(i + 1)}
                aria-label={
                  i === groups.length - 1 ? "Continue to skills" : "Next pair"
                }
              >
                <ArrowRight size={20} />
              </a>
            </nav>
          </section>
        ))}
      </div>
    </section>
  );
}
