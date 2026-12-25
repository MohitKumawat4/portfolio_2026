import type { PortfolioData, PortfolioProject } from "@/lib/portfolio-data";

// Client commissions from the December résumé. A matching CMS entry takes
// precedence, including when its owner deliberately unpublishes it.
const commissions = [
  {
    title: "Aravali Roots",
    type: "Travel & hospitality",
    image_url: "/meridian/jawai.webp",
    live_url: "https://www.aravaliroots.com/",
    description:
      "A tour operator in Jawai needed a way to change prices with the seasons. I built the booking enquiry flow and a publishing desk the owner can run independently.",
    tags: ["Next.js", "Supabase", "Clerk"],
    outcome:
      "Seven experiences, with per-guest and per-group pricing. The owner can publish a new itinerary, moderate reviews and update photos across 17 admin sections.",
  },
  {
    title: "Registration360",
    type: "Legal & finance",
    image_url: "/meridian/registration.svg",
    live_url: "https://www.registration360.in/",
    description:
      "I brought clients, professionals and administrators into one marketplace for tax filings, registrations and legal advice.",
    tags: ["TypeScript", "PostgreSQL", "Razorpay"],
    outcome:
      "I designed a 59-table database and built three portals. An order moves from private document intake through quote comparison, milestone payments and a final invoice.",
  },
  {
    title: "OM Advertising",
    type: "Signage & print",
    image_url: "/meridian/storefront.webp",
    live_url: "https://omadvertising.in/",
    description:
      "A bilingual storefront for a Jaipur signage studio. A scroll through the shop leads to the work, then straight to a quote in English or Hindi.",
    tags: ["React", "Canvas", "Tailwind CSS"],
    outcome:
      "I built a 240-frame storefront sequence with a still for phones and reduced motion. Customers can compare installations and send a service-specific enquiry without creating an account.",
  },
];

const domain = (url: string) => url.split("/")[2]?.replace(/^www\./, "");
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const DEFAULT_WHATSAPP_MESSAGE =
  "Hi Mohit! I came across your portfolio and would love to collaborate with you.";

/**
 * Builds a direct WhatsApp click-to-chat URL with a short collaboration prompt.
 * Shared by the navbar "Say hello" CTA and footer WhatsApp link.
 */
export function build_whatsapp_url(whatsapp_number: string): string {
  const digits = whatsapp_number.replace(/\D/g, "");
  if (!digits) return "";
  return `https://wa.me/${digits}?text=${encodeURIComponent(DEFAULT_WHATSAPP_MESSAGE)}`;
}

export function landingData(data: PortfolioData) {
  const { profile, projects, experiences } = data;
  const additions: PortfolioProject[] = commissions.flatMap((item, i) => {
    if (
      projects.some(
        (p) =>
          domain(p.live_url) === domain(item.live_url) ||
          key(p.title) === key(item.title),
      )
    )
      return [];
    return [
      {
        ...item,
        id: "commission-" + i,
        sort_order: i,
        featured: true,
        is_visible: true,
        github_url: "",
        full_image_url: "",
        tech_stack: item.tags,
        details: "",
        problem: "",
        architecture: "",
      },
    ];
  });
  const oldRole = "Software Developer Intern";
  return {
    ...data,
    skills: data.skills.filter(
      (skill) =>
        !["aws", "amazonwebservices", "firebase", "googlefirebase"].includes(
          key(skill.name),
        ),
    ),
    education: data.education.filter(
      (e) => !/^sri balaji college\b/i.test(e.institution.trim()),
    ),
    profile: {
      ...profile,
      title: [
        "Front-end Developer",
        "Full-Stack & Front-End Developer",
      ].includes(profile.title)
        ? "Full-Stack Developer"
        : profile.title,
      resume_url:
        !profile.resume_url || profile.resume_url === "/Mohit-Resume-2026.pdf"
          ? "/Mohit_Kumawat_Resume.pdf"
          : profile.resume_url,
    },
    projects: [...additions, ...projects.filter((p) => p.is_visible)],
    experiences: experiences
      .filter(
        (job) => !/^learn\s*(?:&|and)\s*build\b/i.test(job.company.trim()),
      )
      .map((job) => {
        if (job.company === "LawDocs.in" && job.role === oldRole)
          return {
            ...job,
            company: "LawDocs Comply",
            role: "Software Development Engineer",
            duration: "Aug 2026",
            description:
              "I built compliance dashboards, AI-assisted policy drafting and secure bulk document processing for legal teams.",
          };
        if (job.company.startsWith("Sunrays") && job.role === oldRole)
          return {
            ...job,
            company: "Sunrays Image Pvt. Ltd.",
            role: "Software Developer Engineer",
            description:
              "I built responsive web features with React, Next.js and Tailwind CSS.",
          };
        return job;
      }),
  };
}
