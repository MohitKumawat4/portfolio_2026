import { personalInfo, projects, experiences, education, skills } from "@/data";

// Server-rendered crawlable SEO content for search engine indexation
export default function SeoContent() {
  return (
    <div className="sr-only" aria-hidden="false">
      <h1>Mohit Kumawat — Full Stack & Front-End Developer | India</h1>
      <p>
        Mohit Kumawat (mohitkumawat.in) is a software engineer, front-end and full-stack web developer
        based in Jaipur, India. Specializing in modern web applications, Next.js, React, Three.js 3D web experiences,
        and full-stack software development. Available for high-impact engineering roles and freelance projects.
      </p>

      <section>
        <h2>About Mohit Kumawat — Software Developer</h2>
        <p>
          {personalInfo.bio} Mohit Kumawat is pursuing B.Tech in Computer Science and Engineering at Sri Balaji College
          of Engineering and Technology (2022–2026). His work includes high-velocity task orchestration engines,
          AI alert dashboards, encrypted real-time chat platforms, and immersive 3D WebGL web experiences.
          His technical toolkit spans Next.js, React, TypeScript, Node.js, Express, Supabase, PostgreSQL, and Tailwind CSS.
        </p>
      </section>

      <section>
        <h2>Technical Skills</h2>
        {skills.map((category) => (
          <div key={category.category}>
            <h3>{category.category}</h3>
            <ul>
              {category.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>Featured Projects by Mohit Kumawat</h2>
        {projects.map((project) => (
          <article key={project.id}>
            <h3>{project.title} — by Mohit Kumawat</h3>
            <p>{project.description}</p>
            <p>Technologies used: {project.tags.join(", ")}</p>
            {project.liveUrl && <a href={project.liveUrl}>View live project: {project.title}</a>}
          </article>
        ))}
      </section>

      <section>
        <h2>Work Experience</h2>
        {experiences.map((exp) => (
          <article key={exp.id}>
            <h3>{exp.role} at {exp.company}</h3>
            <time>{exp.startDate} — {exp.duration}</time>
            <p>{exp.description}</p>
            <p>Technologies: {exp.technologies.join(", ")}</p>
          </article>
        ))}
      </section>

      <section>
        <h2>Education</h2>
        {education.map((edu) => (
          <article key={edu.id}>
            <h3>{edu.degree}</h3>
            <p>{edu.institution} ({edu.duration})</p>
            <p>{edu.description}</p>
          </article>
        ))}
      </section>

      <section>
        <h2>Hire Mohit Kumawat — Web Developer for Hire</h2>
        <p>
          Looking to hire a front-end or full-stack developer in India? Mohit Kumawat offers professional web
          development services including modern web application development, 3D interactive experiences,
          API development, and cloud deployment.
        </p>
        <p>Email: {personalInfo.email}</p>
        <p>Location: {personalInfo.location} — Available for remote opportunities worldwide</p>
        <p>Website: mohitkumawat.in</p>
        <nav aria-label="Mohit Kumawat social profiles">
          <a href="https://github.com/MohitKumawat4" rel="me">Mohit Kumawat on GitHub</a>
          <a href="https://www.linkedin.com/in/mohit-kumawat" rel="me">Mohit Kumawat on LinkedIn</a>
        </nav>
      </section>

      <section>
        <h2>Services Offered</h2>
        <ul>
          <li>Custom Web Application Development (Next.js, React, Node.js, TypeScript)</li>
          <li>Interactive 3D Web Experiences (Three.js, React Three Fiber, WebGL)</li>
          <li>Database Architecture & Real-Time Sync (Supabase, PostgreSQL, MongoDB)</li>
          <li>API Engineering & Third-Party Integrations</li>
          <li>Performance Optimization & Modern Responsive UI Design</li>
        </ul>
      </section>
    </div>
  );
}
