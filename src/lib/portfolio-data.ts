import { createClient } from "@supabase/supabase-js";
import {
  personalInfo,
  projects as fallback_projects,
  experiences as fallback_experiences,
  education as fallback_education,
} from "@/data";

// ============================================================================
// Shared Portfolio CMS Types (consumed by / and /admin)
// ============================================================================

export interface AboutSpec {
  label: string;
  value: string;
}

export interface PortfolioProfile {
  id: number;
  name: string;
  title: string;
  subtitle: string;
  hero_roles: string[];
  bio: string;
  about_heading: string;
  about_paragraphs: string[];
  about_specs: AboutSpec[];
  email: string;
  phone: string;
  whatsapp_number: string;
  location: string;
  availability_text: string;
  is_available: boolean;
  resume_url: string;
  github_username: string;
  booking_url: string;
}

export interface PortfolioProject {
  id: string;
  sort_order: number;
  title: string;
  description: string;
  details: string;
  problem: string;
  architecture: string;
  outcome: string;
  type: string;
  image_url: string;
  full_image_url: string;
  live_url: string;
  github_url: string;
  tags: string[];
  tech_stack: string[];
  featured: boolean;
  is_visible: boolean;
}

export interface PortfolioExperience {
  id: string;
  sort_order: number;
  company: string;
  role: string;
  location: string;
  start_date: string;
  duration: string;
  description: string;
  highlights: string[];
  technologies: string[];
  is_visible: boolean;
}

export interface PortfolioEducation {
  id: string;
  sort_order: number;
  institution: string;
  degree: string;
  duration: string;
  description: string;
  is_visible: boolean;
}

export interface PortfolioSkill {
  id: string;
  sort_order: number;
  name: string;
  category: string;
  ring: 0 | 1 | 2;
  icon_url: string;
  invert_icon: boolean;
  is_visible: boolean;
}

export interface PortfolioSocial {
  id: string;
  sort_order: number;
  name: string;
  platform: string;
  href: string;
  action: "link" | "copy";
  is_visible: boolean;
}

export interface PortfolioData {
  source: "supabase" | "fallback";
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  experiences: PortfolioExperience[];
  education: PortfolioEducation[];
  skills: PortfolioSkill[];
  socials: PortfolioSocial[];
}

// Default skills fallback (mirrors the original orbit stack)
const FALLBACK_SKILLS: PortfolioSkill[] = [
  { id: "sk-1", sort_order: 1, name: "React", category: "Frontend", ring: 0, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-2", sort_order: 2, name: "Next.js", category: "Frontend", ring: 0, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg", invert_icon: true, is_visible: true },
  { id: "sk-3", sort_order: 3, name: "TypeScript", category: "Frontend", ring: 0, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-4", sort_order: 4, name: "Python", category: "Backend", ring: 0, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-5", sort_order: 5, name: "Node.js", category: "Backend", ring: 0, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-6", sort_order: 6, name: "Tailwind", category: "Frontend", ring: 0, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-7", sort_order: 7, name: "MongoDB", category: "Database & Cloud", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-8", sort_order: 8, name: "PostgreSQL", category: "Database & Cloud", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-9", sort_order: 9, name: "AWS", category: "Database & Cloud", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-plain-wordmark.svg", invert_icon: true, is_visible: true },
  { id: "sk-10", sort_order: 10, name: "Docker", category: "Database & Cloud", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-11", sort_order: 11, name: "Firebase", category: "Database & Cloud", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg", invert_icon: false, is_visible: true },
  { id: "sk-12", sort_order: 12, name: "Supabase", category: "Database & Cloud", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-13", sort_order: 13, name: "Neon", category: "Database & Cloud", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/neon/neon-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-14", sort_order: 14, name: "Prisma", category: "Backend", ring: 1, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/prisma/prisma-original.svg", invert_icon: true, is_visible: true },
  { id: "sk-15", sort_order: 15, name: "Claude", category: "AI & Automation", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/anthropic.svg", invert_icon: true, is_visible: true },
  { id: "sk-16", sort_order: 16, name: "Gemini", category: "AI & Automation", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/googlegemini.svg", invert_icon: true, is_visible: true },
  { id: "sk-17", sort_order: 17, name: "ChatGPT", category: "AI & Automation", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/openai.svg", invert_icon: true, is_visible: true },
  { id: "sk-18", sort_order: 18, name: "Cursor", category: "Tools", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/cursor.svg", invert_icon: true, is_visible: true },
  { id: "sk-19", sort_order: 19, name: "Git", category: "Tools", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-20", sort_order: 20, name: "Three.js", category: "Frontend", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg", invert_icon: true, is_visible: true },
  { id: "sk-21", sort_order: 21, name: "Express", category: "Backend", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg", invert_icon: true, is_visible: true },
  { id: "sk-22", sort_order: 22, name: "Java", category: "Backend", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg", invert_icon: false, is_visible: true },
  { id: "sk-23", sort_order: 23, name: "Google Cloud", category: "Database & Cloud", ring: 2, icon_url: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/googlecloud/googlecloud-original.svg", invert_icon: false, is_visible: true },
];

const FALLBACK_SOCIALS: PortfolioSocial[] = [
  { id: "soc-1", sort_order: 1, name: "GitHub", platform: "github", href: "https://github.com/MohitKumawat4", action: "link", is_visible: true },
  { id: "soc-2", sort_order: 2, name: "LinkedIn", platform: "linkedin", href: "https://www.linkedin.com/in/mohitkumawat9/", action: "link", is_visible: true },
  { id: "soc-3", sort_order: 3, name: "Instagram", platform: "instagram", href: "https://www.instagram.com/mohit_kumawat44/", action: "link", is_visible: true },
  { id: "soc-4", sort_order: 4, name: "WhatsApp", platform: "whatsapp", href: "https://wa.me/919772777565", action: "link", is_visible: true },
  { id: "soc-5", sort_order: 5, name: "Call", platform: "phone", href: "tel:+919772777565", action: "link", is_visible: true },
  { id: "soc-6", sort_order: 6, name: "Email", platform: "email", href: "mohitkumawat23564@gmail.com", action: "copy", is_visible: true },
];

export function get_fallback_portfolio_data(): PortfolioData {
  return {
    source: "fallback",
    profile: {
      id: 1,
      name: personalInfo.name,
      title: personalInfo.title,
      subtitle: personalInfo.subtitle,
      hero_roles: ["Full-Stack", "AI Engineer", "Problem Solver"],
      bio: personalInfo.bio,
      about_heading: "I craft digital experiences that combine cutting-edge technology with thoughtful design.",
      about_paragraphs: [
        "From custom SaaS platforms and AI chatbots to WhatsApp Business API integrations — I handle the full lifecycle. Every line of code serves a purpose. Every feature drives real value.",
        "I believe in clean architecture, fast iteration, and shipping products that actually work in production — not just in demos.",
      ],
      about_specs: [
        { label: "Stack", value: "React, Next.js, Node, Python" },
        { label: "Focus", value: "AI Integration & Full-Stack" },
        { label: "Approach", value: "Concept → Production → Scale" },
        { label: "Based", value: "India — Available worldwide" },
      ],
      email: personalInfo.email,
      phone: "+91 97727 77565",
      whatsapp_number: "919772777565",
      location: personalInfo.location,
      availability_text: "Open to SDE roles & select freelance builds",
      is_available: true,
      resume_url: personalInfo.resumeUrl,
      github_username: "MohitKumawat4",
      booking_url: "",
    },
    projects: fallback_projects.map((proj, idx) => ({
      id: String(proj.id),
      sort_order: idx + 1,
      title: proj.title,
      description: proj.description,
      details: proj.details || proj.description,
      problem:
        idx === 0
          ? "Managers needed a complete view of team assignments without exposing one employee’s work to another."
          : idx === 1
          ? "High-priority client and production emails got buried under inbox noise, delaying responses."
          : "Static portfolios quickly go stale and rarely show interactive engineering depth.",
      architecture:
        idx === 0
          ? "Next.js 16 App Router + Supabase Realtime + Postgres RLS + dnd-kit optimistic updates + Resend."
          : idx === 1
          ? "Google OAuth 2.0 → Gmail Watch + Cloud Pub/Sub → Gemini urgency scoring → WhatsApp Cloud API."
          : "Next.js 16 + React Three Fiber WebGL + Supabase Postgres/Storage CMS + Framer Motion.",
      outcome:
        idx === 0
          ? "PostgreSQL triggers record each status change in a task history, and row-level policies restrict employee access."
          : idx === 1
          ? "Combining triage and summarization in a single call roughly halved AI token use. Alerts queue until the WhatsApp messaging window reopens."
          : "Live CMS-driven portfolio with zero-deploy content updates and interactive 3D visuals.",
      type: proj.type || "Personal Project",
      image_url: proj.image,
      full_image_url: proj.fullImage || proj.image,
      live_url: proj.liveUrl,
      github_url: proj.githubUrl || "https://github.com/MohitKumawat4",
      tags: proj.tags,
      tech_stack: proj.techStack || proj.tags,
      featured: proj.featured,
      is_visible: true,
    })),
    experiences: [...fallback_experiences].reverse().map((exp, idx) => ({
      id: String(exp.id),
      sort_order: idx + 1,
      company: exp.company,
      role: exp.role,
      location: "Jaipur, India",
      start_date: exp.startDate,
      duration: exp.duration,
      description: exp.description,
      highlights: [exp.description],
      technologies: exp.technologies,
      is_visible: true,
    })),
    education: fallback_education.map((edu, idx) => ({
      id: String(edu.id),
      sort_order: idx + 1,
      institution: edu.institution,
      degree: edu.degree,
      duration: edu.duration,
      description: edu.description,
      is_visible: true,
    })),
    skills: FALLBACK_SKILLS,
    socials: FALLBACK_SOCIALS,
  };
}

/**
 * Loads live portfolio content from Supabase in parallel.
 * Falls back transparently to src/data/index.ts if Supabase isn't configured or tables aren't seeded yet.
 */
export async function get_portfolio_data(options?: {
  include_hidden?: boolean;
}): Promise<PortfolioData> {
  const fallback = get_fallback_portfolio_data();
  const supabase_url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabase_anon_key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabase_url || !supabase_anon_key) {
    return fallback;
  }

  // Stateless anonymous client avoids reading next/headers so this module stays client-safe
  const supabase = createClient(supabase_url, supabase_anon_key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const include_hidden = options?.include_hidden ?? false;

    const projects_query = supabase
      .from("portfolio_projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    const experiences_query = supabase
      .from("portfolio_experiences")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    const education_query = supabase
      .from("portfolio_education")
      .select("*")
      .order("sort_order", { ascending: true });

    const skills_query = supabase
      .from("portfolio_skills")
      .select("*")
      .order("ring", { ascending: true })
      .order("sort_order", { ascending: true });

    const socials_query = supabase
      .from("portfolio_socials")
      .select("*")
      .order("sort_order", { ascending: true });

    if (!include_hidden) {
      projects_query.eq("is_visible", true);
      experiences_query.eq("is_visible", true);
      education_query.eq("is_visible", true);
      skills_query.eq("is_visible", true);
      socials_query.eq("is_visible", true);
    }

    const [
      profile_res,
      projects_res,
      experiences_res,
      education_res,
      skills_res,
      socials_res,
    ] = await Promise.all([
      supabase.from("portfolio_profile").select("*").eq("id", 1).maybeSingle(),
      projects_query,
      experiences_query,
      education_query,
      skills_query,
      socials_query,
    ]);

    // If the core schema hasn't been created yet, gracefully return fallback
    if (profile_res.error && projects_res.error) {
      return fallback;
    }

    const profile_row = profile_res.data as Partial<PortfolioProfile> | null;

    return {
      source: "supabase",
      profile: profile_row
        ? {
            ...fallback.profile,
            ...profile_row,
            hero_roles:
              Array.isArray(profile_row.hero_roles) && profile_row.hero_roles.length > 0
                ? profile_row.hero_roles
                : fallback.profile.hero_roles,
            about_paragraphs:
              Array.isArray(profile_row.about_paragraphs) && profile_row.about_paragraphs.length > 0
                ? profile_row.about_paragraphs
                : fallback.profile.about_paragraphs,
            about_specs:
              Array.isArray(profile_row.about_specs) && profile_row.about_specs.length > 0
                ? profile_row.about_specs
                : fallback.profile.about_specs,
          }
        : fallback.profile,
      projects:
        !projects_res.error && projects_res.data && projects_res.data.length > 0
          ? (projects_res.data as PortfolioProject[])
          : include_hidden
          ? []
          : fallback.projects,
      experiences:
        !experiences_res.error && experiences_res.data && experiences_res.data.length > 0
          ? (experiences_res.data as PortfolioExperience[])
          : include_hidden
          ? []
          : fallback.experiences,
      education:
        !education_res.error && education_res.data && education_res.data.length > 0
          ? (education_res.data as PortfolioEducation[])
          : include_hidden
          ? []
          : fallback.education,
      skills:
        !skills_res.error && skills_res.data && skills_res.data.length > 0
          ? (skills_res.data as PortfolioSkill[])
          : include_hidden
          ? []
          : fallback.skills,
      socials:
        !socials_res.error && socials_res.data && socials_res.data.length > 0
          ? (socials_res.data as PortfolioSocial[])
          : include_hidden
          ? []
          : fallback.socials,
    };
  } catch (error) {
    console.error("Failed to fetch portfolio data from Supabase, using fallback:", error);
    return fallback;
  }
}
