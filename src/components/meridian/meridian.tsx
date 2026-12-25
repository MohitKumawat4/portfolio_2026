"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Menu,
  Minus,
  Plus,
  X,
} from "lucide-react";
import type {
  PortfolioData,
  PortfolioProfile,
  PortfolioProject,
} from "@/lib/portfolio-data";
import { Portrait } from "./portrait";
import { Contact } from "./contact";
import { useChoreography } from "./motion";

const number = (i: number) => String(i).padStart(2, "0");
const links = [
  ["About", "about"],
  ["Work", "work"],
  ["Skills", "skills"],
  ["Experience", "experience"],
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header
      className="mk-nav"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <a href="#home" aria-label="Mohit Kumawat home" className="mk-logo">
        M<i>K</i>
      </a>
      <nav id="mk-nav-links" aria-label="Portfolio" data-open={open}>
        {links.map(([label, id]) => (
          <a key={id} href={"#" + id} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a href="#hire" className="mk-talk" onClick={() => setOpen(false)}>
        Let’s talk <ArrowUpRight size={17} />
      </a>
      <button
        className="mk-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mk-nav-links"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}

function Dial() {
  return (
    <svg
      viewBox="0 0 600 600"
      aria-hidden="true"
      className="mk-dial"
      fill="none"
      stroke="currentColor"
      strokeWidth=".75"
    >
      <circle cx="300" cy="300" r="277" />
      <circle cx="300" cy="300" r="257" opacity=".5" />
      {Array.from({ length: 120 }, (_, i) => (
        <path
          key={i}
          d={
            i % 10 === 0
              ? "M300 14v26"
              : i % 5 === 0
                ? "M300 23v11"
                : "M300 23v4"
          }
          transform={`rotate(${i * 3} 300 300)`}
        />
      ))}
      <path d="M300 0V600M0 300H600" strokeDasharray="2 5" opacity=".6" />
      <circle cx="300" cy="23" r="4" fill="currentColor" />
      <path
        d="M58 146q3 13 14 14-11 2-14 15-2-13-14-15 12-1 14-14Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Introduction({ profile }: { profile: PortfolioProfile }) {
  const [first, ...last] = profile.name.split(" ");
  const seeded = profile.about_heading.startsWith(
    "I craft digital experiences",
  );
  return (
    <>
      <section id="home" data-scene="intro" className="mk-intro">
        <Header />
        <div className="mk-stage">
          <div aria-hidden="true" className="mk-dawn" />
          <div className="mk-light" />
          <div className="mk-instrument">
            <Dial />
            <div className="mk-sun" />
            <svg
              aria-hidden="true"
              className="mk-axis"
              viewBox="0 0 800 320"
              fill="none"
            >
              <ellipse
                cx="400"
                cy="160"
                rx="392"
                ry="110"
                stroke="currentColor"
                strokeWidth=".8"
              />
              <circle cx="117" cy="84" r="4" fill="currentColor" />
              <circle cx="769" cy="197" r="6" fill="currentColor" />
            </svg>
          </div>
          <Portrait />
          <div className="mk-copy">
            <div className="mk-micro mk-kicker">
              <span />
              {profile.title}
            </div>
            <h1>
              {first} <i>{last.join(" ")}</i>
            </h1>
            <p>
              {profile.bio.startsWith("Building custom web solutions")
                ? "I design and build web applications, from the first screen to the database behind it."
                : profile.bio}
            </p>
            <a className="mk-button" href="#work">
              Explore my work <ArrowDownRight size={18} />
            </a>
          </div>
          <div className="mk-base mk-micro">
            <a href="#about">
              <ArrowDown size={17} /> Scroll to explore
            </a>
            <span>
              {profile.location} <b>✦</b> 26°55′ N &nbsp; 75°49′ E
            </span>
          </div>
          <div className="mk-shadow" aria-hidden="true" />
          <div className="mk-sill" aria-hidden="true">
            <div />
          </div>
        </div>
      </section>
      <section id="about" data-scene="about" className="mk-about">
        <div className="mk-dusk" aria-hidden="true" />
        <span className="mk-micro mk-label">01 &nbsp; / &nbsp; About me</span>
        <h2>
          {seeded ? (
            <>
              I’m based in <i>Jaipur.</i> I build software around the way people
              work.
            </>
          ) : (
            profile.about_heading
          )}
        </h2>
        <div className="mk-about-copy">
          {profile.about_paragraphs[0]?.startsWith("From custom SaaS") ? (
            <p>
              I’ve taken three client projects from the first conversation to
              launch on my own. That meant building a payment ledger for a legal
              marketplace and giving a tour operator a way to update prices
              without calling me.
            </p>
          ) : (
            profile.about_paragraphs.map((text) => <p key={text}>{text}</p>)
          )}
        </div>
        <svg
          viewBox="0 0 320 200"
          className="mk-bridge"
          fill="none"
          aria-hidden="true"
        >
          <path
            pathLength="1"
            d="M0 1C270 1 323 58 212 83S106 28 150 59S160 126 160 200"
            stroke="currentColor"
          />
        </svg>
      </section>
    </>
  );
}

function Passage() {
  return (
    <section
      className="mk-passage"
      data-scene="window"
      aria-labelledby="work-title"
    >
      <div className="mk-window">
        <div className="mk-gate" />
        <div className="mk-ray" aria-hidden="true" />
        <div className="mk-rim" />
        <div className="mk-rim inner" />
        <div className="mk-gate-title">
          <span className="mk-micro">02 &nbsp; / &nbsp; Portfolio</span>
          <h2 id="work-title">
            Selected <i>work</i>
          </h2>
          <a href="#work" aria-label="Continue to projects">
            <ArrowDown size={23} />
          </a>
        </div>
      </div>
    </section>
  );
}

function Project({
  project: p,
  index,
}: {
  project: PortfolioProject;
  index: number;
}) {
  const extra = [p.problem, p.architecture, p.outcome].filter(Boolean);
  const brand = p.image_url === "/meridian/registration.svg";
  return (
    <article className="mk-case" data-scene="case">
      <span aria-hidden="true" className="mk-marker" />
      <div className="mk-frame">
        <div className={"mk-cover" + (brand ? " mk-registration" : "")}>
          {p.image_url /* eslint-disable-next-line @next/next/no-img-element */ && (
            <img
              src={p.image_url}
              loading="lazy"
              alt={brand ? "" : p.title + " project preview"}
            />
          )}
          {(brand || !p.image_url) && <strong>{p.title}</strong>}
          {p.image_url === "/meridian/jawai.webp" && (
            <span className="mk-travel">
              Aravali <i>Roots</i>
            </span>
          )}
        </div>
      </div>
      <div className="mk-caption">
        <span className="mk-micro">
          {number(index + 1)} &nbsp; / &nbsp; {p.type}
        </span>
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <div className="mk-tags">
          {p.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        {(extra.length > 0 || p.details) && (
          <details>
            <summary>
              Project details <Plus size={17} />
              <Minus size={17} />
            </summary>
            {(extra.length ? extra : [p.details]).map((t) => (
              <p key={t}>{t}</p>
            ))}
          </details>
        )}
      </div>
    </article>
  );
}

function Work({ projects }: Pick<PortfolioData, "projects">) {
  return (
    <>
      <Passage />
      <section
        className="mk-projects"
        id="work"
        data-scene="gallery"
        aria-label="Project gallery"
      >
        <div id="projects" />
        <div className="mk-trace" aria-hidden="true">
          <div />
        </div>
        <div className="mk-workhead mk-micro">
          <span>Project index</span>
          <span>01 — {number(projects.length)}</span>
        </div>
        {projects.map((project, index) => (
          <Project key={project.id} project={project} index={index} />
        ))}
      </section>
    </>
  );
}

function Practice({ skills, experiences, education }: PortfolioData) {
  const categories = Array.from(new Set(skills.map((s) => s.category)));
  return (
    <div className="mk-paper" data-scene="history">
      <div className="mk-paper-top" aria-hidden="true" />
      <div className="mk-trace" aria-hidden="true">
        <div />
      </div>
      <section id="skills" data-scene="craft" className="mk-chapter">
        <div>
          <span className="mk-micro mk-label">03 &nbsp; / &nbsp; Skills</span>
          <h2>
            Tools of
            <br /> the <i>trade.</i>
          </h2>
          <div className="mk-craft-dial" aria-hidden="true">
            <Dial />
          </div>
        </div>
        <div className="mk-list">
          {categories.map((category) => (
            <div className="mk-entry" data-scene="entry" key={category}>
              <h3>{category}</h3>
              <p>
                {skills
                  .filter((s) => s.category === category)
                  .map((s) => s.name)
                  .join("  ·  ")}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section id="experience" data-scene="career" className="mk-chapter">
        <div>
          <span className="mk-micro mk-label">
            04 &nbsp; / &nbsp; Experience
          </span>
          <h2>
            Along <br />
            the <i>way.</i>
          </h2>
        </div>
        <div className="mk-list">
          {experiences.map((job) => (
            <article data-scene="entry" className="mk-entry" key={job.id}>
              <span className="mk-micro">
                {job.start_date} — {job.duration}
              </span>
              <h3>{job.company}</h3>
              <strong>{job.role}</strong>
              <p>{job.description}</p>
            </article>
          ))}
          {education.map((edu) => (
            <article data-scene="entry" className="mk-entry" key={edu.id}>
              <span className="mk-micro">{edu.duration}</span>
              <h3>{edu.degree}</h3>
              <p>{edu.institution}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Meridian({ data }: { data: PortfolioData }) {
  useChoreography();
  return (
    <main className="meridian">
      <div className="mk-progress" aria-hidden="true" />
      <Introduction profile={data.profile} />
      {data.projects.length > 0 && <Work projects={data.projects} />}
      <Practice {...data} />
      <Contact {...data} />
    </main>
  );
}
