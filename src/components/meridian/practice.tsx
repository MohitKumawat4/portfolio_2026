import { type CSSProperties } from "react";
import type { PortfolioData, PortfolioSkill } from "@/lib/portfolio-data";
import type { IconType } from "react-icons";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiThreedotjs,
  SiPython,
  SiNodedotjs,
  SiPrisma,
  SiExpress,
  SiMongodb,
  SiPostgresql,
  SiAmazonwebservices,
  SiDocker,
  SiFirebase,
  SiSupabase,
  SiGooglecloud,
  SiAnthropic,
  SiGooglegemini,
  SiOpenai,
  SiGit,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import {
  GraduationCap,
  CodeXml,
  PanelsTopLeft,
  Files,
  BriefcaseBusiness,
} from "lucide-react";

const icons: Record<string, [IconType, string]> = {
  react: [SiReact, "#62dafc"],
  "next.js": [SiNextdotjs, "white"],
  typescript: [SiTypescript, "#65a9fa"],
  tailwind: [SiTailwindcss, "#53d4fa"],
  "three.js": [SiThreedotjs, "white"],
  python: [SiPython, "#91c9fe"],
  "node.js": [SiNodedotjs, "#85d487"],
  prisma: [SiPrisma, "#b5c7ff"],
  express: [SiExpress, "white"],
  java: [FaJava, "#ff9887"],
  mongodb: [SiMongodb, "#62ce82"],
  postgresql: [SiPostgresql, "#8dc6f3"],
  aws: [SiAmazonwebservices, "#ffb479"],
  docker: [SiDocker, "#5caefb"],
  firebase: [SiFirebase, "#ff906b"],
  supabase: [SiSupabase, "#56dfa7"],
  "google cloud": [SiGooglecloud, "#7eb6ff"],
  claude: [SiAnthropic, "#f49c7f"],
  gemini: [SiGooglegemini, "#9bb3ff"],
  chatgpt: [SiOpenai, "white"],
  git: [SiGit, "#fc8267"],
};

function Tool({ skill }: { skill: PortfolioSkill }) {
  const name = skill.name.toLowerCase();
  const icon = icons[name];
  const Logo = icon?.[0];
  return (
    <li>
      {Logo ? (
        <Logo color={icon[1]} aria-hidden />
      ) : name === "neon" ? (
        <svg
          viewBox="0 0 32 32"
          fill="none"
          stroke="#5af0c9"
          strokeWidth="4"
          aria-hidden="true"
        >
          <path
            strokeLinejoin="round"
            d="M4 27V6Q4 4 6 4H26Q28 4 28 6V25Q28 29 25 26L15 16V27H4Z"
          />
        </svg>
      ) : name === "cursor" ? (
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M16 1 30 9 16 17 2 9 16 1ZM2 10 15 18V31L2 23ZM17 18 30 10 17 31Z" />
        </svg>
      ) : skill.icon_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img loading="lazy" src={skill.icon_url} alt="" />
      ) : (
        <CodeXml aria-hidden />
      )}
      {skill.name}
    </li>
  );
}

function Skills({ skills }: Pick<PortfolioData, "skills">) {
  const categories = Array.from(new Set(skills.map((s) => s.category)));
  return (
    <section className="mk-skills" data-scene="craft" id="skills">
      <div className="mk-evening" aria-hidden="true">
        <div className="mk-twilight" />
        <div className="mk-haze" />
        <div className="mk-lake">
          <div className="mk-shore" />
          <div className="mk-ripples" />
          <div className="mk-lights">
            {Array.from({ length: 18 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 98) + "%",
                  bottom: ((i * 13) % 36) + "%",
                  animationDelay: -i * 1.7 + "s",
                  animationDuration: 7 + (i % 6) + "s",
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mk-toolbox">
        <h2>Skills</h2>
        {categories.map((category) => (
          <div className="mk-group" key={category} data-scene="skill">
            <h3>{category}</h3>
            <ul>
              {skills
                .filter((s) => s.category === category)
                .map((s) => (
                  <Tool skill={s} key={s.id} />
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Practice({
  skills,
  experiences,
  education,
  projects,
}: PortfolioData) {
  const stops = [
    ...education.map((e) => ({
      id: "edu-" + e.id,
      when: e.duration,
      name: e.institution,
      role: e.degree,
      text: "",
      icon: GraduationCap,
    })),
    ...[...experiences].reverse().map((job, i) => ({
      id: job.id,
      when: job.start_date + " — " + job.duration,
      name: job.company,
      role: job.role,
      text: job.description,
      icon: [CodeXml, PanelsTopLeft, Files][i] || BriefcaseBusiness,
    })),
    ...(projects.some((p) => p.id.startsWith("commission-"))
      ? [
          {
            id: "independent",
            when: "Independent work",
            name: "Client projects",
            role: "Freelance full-stack developer",
            text: "I took three products from client interviews to launch, designing the databases, building customer and admin interfaces and handling deployment.",
            icon: BriefcaseBusiness,
          },
        ]
      : []),
  ];
  const points = stops.map((_, i) => {
    const t = i / Math.max(1, stops.length - 1);
    return { x: 8 + t * 84, y: 86 - t * 32 + Math.sin(t * 3 * Math.PI) * 3.8 };
  });
  const segments = points.slice(1).map(({ x, y }, i) => {
    const prev = points[i];
    const mid = (x + prev.x) / 2;
    return `M${prev.x} ${prev.y} C${mid} ${prev.y} ${mid} ${y} ${x} ${y}`;
  });
  return (
    <>
      <Skills skills={skills} />
      {stops.length > 0 && (
        <section
          id="experience"
          data-scene="career"
          className="mk-career"
          style={{ "--count": stops.length } as CSSProperties}
        >
          <div className="mk-stops" aria-hidden="true">
            {stops.map((s) => (
              <div key={s.id} id={"stop-" + s.id} />
            ))}
          </div>
          <div className="mk-hillside">
            <div className="mk-sky" aria-hidden="true">
              <div className="mk-cosmos" />
              <div className="mk-moon" />
              <div className="mk-first-light" />
            </div>
            <h2>Experience</h2>
            <div className="mk-milestones">
              {stops.map(({ id, when, name, role, text, icon: Icon }) => (
                <article className="mk-job" key={id}>
                  <span className="mk-micro">
                    <Icon size={17} aria-hidden />
                    {when}
                  </span>
                  <h3>{name}</h3>
                  <strong>{role}</strong>
                  {text && <p>{text}</p>}
                </article>
              ))}
            </div>
            <nav className="mk-route" aria-label="Experience milestones">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                fill="none"
              >
                {segments.map((d, i) => (
                  <g key={stops[i].id}>
                    <path
                      d={d}
                      stroke="#eae9ff77"
                      strokeDasharray="3 5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path d={d} className="mk-drawing" pathLength="1" />
                  </g>
                ))}
              </svg>
              <div className="mk-beacon" aria-hidden="true" />
              {stops.map(({ id, name, when, icon: Icon }, i) => (
                <a
                  key={id}
                  href={"#stop-" + id}
                  aria-label={name}
                  style={{ left: points[i].x + "%", top: points[i].y + "%" }}
                >
                  <Icon size={18} aria-hidden />
                  <span>{when.match(/\d{4}/)?.[0] ?? "Freelance"}</span>
                </a>
              ))}
            </nav>
          </div>
        </section>
      )}
    </>
  );
}
