import { useRef, type CSSProperties } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import type { PortfolioData, PortfolioProject } from "@/lib/portfolio-data";
import { Passage, SandstoneRing } from "./scenery";

const number = (i: number) => String(i).padStart(2, "0");

function Project({
  project: p,
  index,
  count,
}: {
  project: PortfolioProject;
  index: number;
  count: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const brand = p.image_url === "/meridian/registration.svg";
  const notes = [p.problem, p.architecture, p.outcome].filter(Boolean);
  const title = `work-${index + 1}`;
  return (
    <article className="mk-case" aria-labelledby={title}>
      <div className="mk-heading">
        <span className="mk-micro">
          {number(index + 1)} / {number(count)} &nbsp; · &nbsp; {p.type}
        </span>
        <h3 id={title}>{p.title}</h3>
      </div>
      <div className="mk-frame">
        <div className={"mk-cover" + (brand ? " mk-registration" : "")}>
          {p.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.image_url}
              loading="lazy"
              alt={brand ? "" : p.title + " preview"}
            />
          )}
          {(brand || !p.image_url) && <strong>{p.title}</strong>}
        </div>
        <a
          className="mk-prev"
          href={index ? `#project-${index}` : "#work"}
          aria-label={index ? "Previous project" : "Selected work"}
        >
          <ArrowLeft />
        </a>
        <a
          className="mk-next"
          href={index === count - 1 ? "#skills" : `#project-${index + 2}`}
          aria-label={
            index === count - 1 ? "Continue to skills" : "Next project"
          }
        >
          {index === count - 1 ? <ArrowDown /> : <ArrowRight />}
        </a>
      </div>
      <div className="mk-caption">
        <p>{p.description}</p>
        <button
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          Project details <Plus size={16} />
        </button>
      </div>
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
        </div>
      </dialog>
    </article>
  );
}

export function Work({ projects }: Pick<PortfolioData, "projects">) {
  const count = projects.length;
  return (
    <section
      className="mk-projects"
      data-scene="gallery"
      id="work"
      aria-labelledby="work-title"
      style={{ "--count": count } as CSSProperties}
    >
      <div id="projects" />
      {/* Scroll targets sit on the track, outside the pinned camera. */}
      <div className="mk-stops" aria-hidden="true">
        {projects.map((p, i) => (
          <div key={p.id} id={`project-${i + 1}`} />
        ))}
      </div>
      <div className="mk-window">
        <div className="mk-views" aria-hidden="true">
          <div className="mk-courtyard" />
          {projects.map((p, i) => (
            <Passage key={p.id} index={i} count={count} />
          ))}
          <SandstoneRing />
        </div>
        <div className="mk-gate-title">
          <span className="mk-micro">02 &nbsp; / &nbsp; Portfolio</span>
          <h2 id="work-title">
            Selected <i>work</i>
          </h2>
          <a href="#project-1" aria-label="Continue to projects">
            <ArrowDown size={22} />
          </a>
        </div>
        {projects.map((p, i) => (
          <Project key={p.id} project={p} index={i} count={count} />
        ))}
      </div>
    </section>
  );
}
