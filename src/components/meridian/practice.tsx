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
  SiDocker,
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
  react: [SiReact, "#007999"],
  "next.js": [SiNextdotjs, "currentColor"],
  typescript: [SiTypescript, "#2465ab"],
  tailwind: [SiTailwindcss, "#007f9b"],
  "three.js": [SiThreedotjs, "currentColor"],
  python: [SiPython, "#326891"],
  "node.js": [SiNodedotjs, "#307442"],
  prisma: [SiPrisma, "#364578"],
  express: [SiExpress, "currentColor"],
  java: [FaJava, "#b83920"],
  mongodb: [SiMongodb, "#197041"],
  postgresql: [SiPostgresql, "#305d86"],
  docker: [SiDocker, "#0765ac"],
  supabase: [SiSupabase, "#09785e"],
  "google cloud": [SiGooglecloud, "#275eb4"],
  claude: [SiAnthropic, "#aa422a"],
  gemini: [SiGooglegemini, "#5255b2"],
  chatgpt: [SiOpenai, "currentColor"],
  git: [SiGit, "#c74428"],
};

function Tool({ skill }: { skill: PortfolioSkill }) {
  const name = skill.name.trim().toLowerCase();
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
          stroke="#06765c"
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

// Keep the visitor-facing order independent of the CMS category names.
// Newly published skills still appear under their own category.
const disciplines: [string, string[]][] = [
  ["Languages", ["TypeScript", "Python", "Java"]],
  ["Front end", ["React", "Next.js", "Tailwind", "Three.js"]],
  ["Back end", ["Node.js", "Express", "Prisma"]],
  ["Databases", ["PostgreSQL", "MongoDB", "Supabase", "Neon"]],
  ["Cloud & tools", ["Google Cloud", "Docker", "Git"]],
  ["AI assistants", ["Claude", "ChatGPT", "Gemini", "Cursor"]],
];

function orderedSkills(skills: PortfolioSkill[]) {
  const remaining = new Map(
    skills.map((skill) => [skill.name.trim().toLowerCase(), skill]),
  );
  const groups = new Map<string, PortfolioSkill[]>();
  for (const [label, names] of disciplines) {
    for (const name of names) {
      const key = name.toLowerCase();
      const skill = remaining.get(key);
      if (!skill) continue;
      groups.set(label, [...(groups.get(label) ?? []), skill]);
      remaining.delete(key);
    }
  }
  for (const skill of remaining.values()) {
    const label = skill.category;
    groups.set(label, [...(groups.get(label) ?? []), skill]);
  }
  return Array.from(groups);
}

function KiteSky() {
  return (
    <div className="mk-evening" aria-hidden="true">
      <div className="mk-pink-sky" />
      <div className="mk-patangs">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} viewBox="0 0 100 115" fill="currentColor">
            <path
              d="M50 90 Q52 129 8 153 T-30 200"
              stroke="#522232"
              strokeWidth="0.7"
              fill="none"
              opacity=".6"
            />
            <path d="M50 0 Q71 25 99 44 L50 98 1 44 Q28 25 50 0 M50 94 60 111 50 108 40 111Z" />
            <path d="M50 0 Q71 25 99 44 L50 98Z" fill="#461d39" opacity=".22" />
            <path
              d="M3 43 Q50 -2 97 43 Q50 10 3 43 M16 60 Q50 38 84 60 L74 71 Q50 54 26 71Z"
              fill="#fff2d6"
            />
            <path
              d="M50 0V98 M1 44Q50 -3 99 44"
              fill="none"
              stroke="#532035"
              strokeWidth=".85"
            />
          </svg>
        ))}
      </div>
      <div className="mk-chhatris" />
    </div>
  );
}

function Skills({ skills }: Pick<PortfolioData, "skills">) {
  return (
    <section
      className="mk-skills"
      data-scene="craft"
      aria-labelledby="toolkit-title"
    >
      <span className="mk-arrival" id="skills" aria-hidden="true" />
      <KiteSky />
      <div className="mk-toolbox">
        <header>
          <span className="mk-micro">03 &nbsp; / &nbsp; Skills</span>
          <h2 id="toolkit-title">
            My <i>toolkit.</i>
          </h2>
        </header>
        <div className="mk-disciplines">
          {orderedSkills(skills).map(([label, items]) => (
            <div className="mk-group" key={label}>
              <h3>{label}</h3>
              <ul>
                {items.map((skill) => (
                  <Tool key={skill.id} skill={skill} />
                ))}
              </ul>
            </div>
          ))}
        </div>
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
              <div className="mk-stars" />
              <div className="mk-stars mk-near-stars" />
              <div className="mk-moon" />
              <div className="mk-sky-mist" />
              <div className="mk-first-light" />
            </div>
            <div className="mk-ramparts" aria-hidden="true" />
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
