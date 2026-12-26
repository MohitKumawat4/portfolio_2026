"use client";

import { useState, type CSSProperties } from "react";
import { ArrowDown, ArrowDownRight, ArrowUpRight, Menu, X } from "lucide-react";
import type { PortfolioData, PortfolioProfile } from "@/lib/portfolio-data";
import * as analytics from "@/lib/analytics";
import { build_whatsapp_url } from "./content";
import { Birds, SkylineMask } from "./scenery";
import { Work } from "./work";
import { Practice } from "./practice";
import { SunriseLoader } from "./sunrise-loader";
import { HeroEditor, type EditorProps } from "./hero-editor";
import { original, sceneUrl } from "./hero-settings";
import { Portrait } from "./portrait";
import { Contact } from "./contact";
import { useChoreography } from "./motion";

const links = [
  ["About", "about"],
  ["Work", "work"],
  ["Skills", "skills"],
  ["Experience", "experience"],
];

function Header({
  profile,
  ...editor
}: { profile: PortfolioProfile } & EditorProps) {
  const [open, setOpen] = useState(false);
  const whatsapp_href = build_whatsapp_url(profile.whatsapp_number);
  return (
    <header
      className="mk-nav"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="mk-identity">
        <a href="#home" aria-label="Mohit Kumawat home" className="mk-logo">
          M<i>K</i>
        </a>
        {process.env.NEXT_PUBLIC_SHOW_HERO_EDITOR === "true" && (
          <HeroEditor {...editor} closeNav={() => setOpen(false)} />
        )}
      </div>
      <nav id="mk-nav-links" aria-label="Portfolio" data-open={open}>
        {links.map(([label, id]) => (
          <a key={id} href={"#" + id} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a
        href={whatsapp_href || "#hire"}
        target={whatsapp_href ? "_blank" : undefined}
        rel={whatsapp_href ? "noopener noreferrer" : undefined}
        className="mk-talk"
        onClick={() => {
          setOpen(false);
          if (whatsapp_href) {
            analytics.trackContactFormSubmit("Visitor", "whatsapp");
          }
        }}
      >
        Say hello <ArrowUpRight size={17} />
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

function Introduction({
  profile,
  settings,
  change,
}: { profile: PortfolioProfile } & EditorProps) {
  const { scene, light } = settings;
  const hidden = Object.entries(settings)
    .filter(([, value]) => value === false)
    .map(([name]) => name)
    .join(" ");
  const style = {
    "--hero-image": scene === "plain" ? "none" : "url(" + sceneUrl(scene) + ")",
    "--portrait-size": settings.size / 100,
    "--glow": settings.glow / 100,
    "--fog": settings.fog / 100,
    "--tint": settings.warmth < 0 ? "#4288d0" : "#ff922d",
    "--tint-alpha": Math.abs(settings.warmth) / 320,
    "--shade-alpha": settings.shade / 160,
  } as CSSProperties;
  const [first, ...last] = profile.name.split(" ");
  const seeded = profile.about_heading.startsWith(
    "I craft digital experiences",
  );
  return (
    <>
      <section
        id="home"
        data-scene="intro"
        className="mk-intro"
        data-backdrop={scene}
        data-lamp={light}
        data-hidden={hidden}
        style={style}
      >
        <Header profile={profile} settings={settings} change={change} />
        <div className="mk-stage">
          <div aria-hidden="true" className="mk-dawn">
            <div className="mk-distant" />
            <div className="mk-fort" />
          </div>
          {settings.stars && (
            <div className="mk-starlight" aria-hidden="true" />
          )}
          <div className="mk-vapour" aria-hidden="true" />
          <Birds />
          {settings.fog > 0 && <div aria-hidden="true" className="mk-fog" />}
          {settings.warmth !== 0 && (
            <div aria-hidden="true" className="mk-tint" />
          )}
          {settings.shade > 0 && (
            <div aria-hidden="true" className="mk-vignette" />
          )}
          <div className="mk-light" />
          <div className="mk-sun-position" aria-hidden="true">
            <div className="mk-sun" />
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
        <div className="mk-terrace" aria-hidden="true">
          <div />
        </div>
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
        <div className="mk-bridge" aria-hidden="true">
          <svg viewBox="0 0 360 500" preserveAspectRatio="none" fill="none">
            <defs>
              <path
                id="mk-ribbon"
                pathLength="1"
                d="M72 4 C300 6 344 107 211 115 C68 123 141 28 194 105 S257 214 143 272 S88 366 181 389 S180 453 180 500"
              />
            </defs>
            <use
              href="#mk-ribbon"
              stroke="#ff683d"
              strokeWidth="7"
              opacity=".52"
            />
            <use href="#mk-ribbon" stroke="#b93d34" strokeWidth="2.8" />
            <use href="#mk-ribbon" stroke="#fff4da" strokeWidth="1.35" />
            <use
              href="#mk-ribbon"
              className="mk-tip"
              stroke="#fff9e2"
              strokeWidth="5"
            />
          </svg>
        </div>
      </section>
    </>
  );
}

export function Meridian({ data }: { data: PortfolioData }) {
  const [settings, change] = useState(original);
  useChoreography();
  return (
    <>
      <SunriseLoader restore={change} />
      <main className="meridian">
        <SkylineMask />
        <div className="mk-progress" aria-hidden="true" />
        <Introduction
          profile={data.profile}
          settings={settings}
          change={change}
        />
        {data.projects.length > 0 && <Work projects={data.projects} />}
        <Practice {...data} />
        <Contact {...data} />
      </main>
    </>
  );
}
