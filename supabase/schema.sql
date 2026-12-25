-- ============================================================================
-- Portfolio Mohit — Supabase Database Schema, RLS Policies, Storage & Seed Data
-- Run this entire script once in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Helper function: locks all write operations to your single admin email.
--    If you create your Supabase Auth admin user with a different email,
--    update the email string below and re-run this function.
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('mohitkumawat23564@gmail.com');
$$;

-- 2. Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- TABLES
-- ============================================================================

-- Single-row site profile & resume settings
create table if not exists public.portfolio_profile (
  id integer primary key default 1 check (id = 1),
  name text not null,
  title text not null,
  subtitle text not null default '',
  hero_roles text[] not null default array['Full-Stack', 'AI Engineer', 'Problem Solver'],
  bio text not null default '',
  about_heading text not null default 'I craft digital experiences that combine cutting-edge technology with thoughtful design.',
  about_paragraphs text[] not null default array[
    'From custom SaaS platforms and AI chatbots to WhatsApp Business API integrations — I handle the full lifecycle. Every line of code serves a purpose. Every feature drives real value.',
    'I believe in clean architecture, fast iteration, and shipping products that actually work in production — not just in demos.'
  ],
  about_specs jsonb not null default '[
    {"label": "Stack", "value": "React, Next.js, Node, Python"},
    {"label": "Focus", "value": "AI Integration & Full-Stack"},
    {"label": "Approach", "value": "Concept → Production → Scale"},
    {"label": "Based", "value": "India — Available worldwide"}
  ]'::jsonb,
  email text not null,
  phone text not null default '',
  whatsapp_number text not null default '',
  location text not null default 'Jaipur, India',
  availability_text text not null default 'Available for SDE roles & freelance projects',
  is_available boolean not null default true,
  resume_url text not null default '/Mohit-Resume-2026.pdf',
  github_username text not null default 'MohitKumawat4',
  booking_url text not null default '',
  updated_at timestamptz not null default now()
);

-- Projects showcase (includes case-study fields for WorkReplacement modal)
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  title text not null,
  description text not null default '',
  details text not null default '',
  problem text not null default '',
  architecture text not null default '',
  outcome text not null default '',
  type text not null default 'Personal Project',
  image_url text not null default '',
  full_image_url text not null default '',
  live_url text not null default '',
  github_url text not null default '',
  tags text[] not null default '{}',
  tech_stack text[] not null default '{}',
  featured boolean not null default true,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Work experiences (supports structured impact highlights)
create table if not exists public.portfolio_experiences (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  company text not null,
  role text not null,
  location text not null default '',
  start_date text not null,
  duration text not null,
  description text not null default '',
  highlights text[] not null default '{}',
  technologies text[] not null default '{}',
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Education & certifications
create table if not exists public.portfolio_education (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  institution text not null,
  degree text not null,
  duration text not null,
  description text not null default '',
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Skills & tech stack icons
create table if not exists public.portfolio_skills (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  name text not null,
  category text not null default 'Frontend',
  ring integer not null default 0 check (ring in (0, 1, 2)),
  icon_url text not null default '',
  invert_icon boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- Social & quick-contact links
create table if not exists public.portfolio_socials (
  id uuid primary key default gen_random_uuid(),
  sort_order integer not null default 0,
  name text not null,
  platform text not null default 'website',
  href text not null,
  action text not null default 'link' check (action in ('link', 'copy')),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- Helpful ordering indexes
create index if not exists idx_portfolio_projects_sort on public.portfolio_projects (sort_order asc, created_at desc);
create index if not exists idx_portfolio_experiences_sort on public.portfolio_experiences (sort_order asc, created_at desc);
create index if not exists idx_portfolio_education_sort on public.portfolio_education (sort_order asc);
create index if not exists idx_portfolio_skills_sort on public.portfolio_skills (ring asc, sort_order asc);
create index if not exists idx_portfolio_socials_sort on public.portfolio_socials (sort_order asc);

-- Updated_at triggers
drop trigger if exists trg_profile_updated_at on public.portfolio_profile;
create trigger trg_profile_updated_at before update on public.portfolio_profile
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.portfolio_projects;
create trigger trg_projects_updated_at before update on public.portfolio_projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_experiences_updated_at on public.portfolio_experiences;
create trigger trg_experiences_updated_at before update on public.portfolio_experiences
  for each row execute function public.set_updated_at();

drop trigger if exists trg_education_updated_at on public.portfolio_education;
create trigger trg_education_updated_at before update on public.portfolio_education
  for each row execute function public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (Public read, strict single-admin write)
-- ============================================================================

alter table public.portfolio_profile enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_experiences enable row level security;
alter table public.portfolio_education enable row level security;
alter table public.portfolio_skills enable row level security;
alter table public.portfolio_socials enable row level security;

-- Public read policies
drop policy if exists "Public can read profile" on public.portfolio_profile;
create policy "Public can read profile" on public.portfolio_profile for select using (true);

drop policy if exists "Public can read projects" on public.portfolio_projects;
create policy "Public can read projects" on public.portfolio_projects for select using (true);

drop policy if exists "Public can read experiences" on public.portfolio_experiences;
create policy "Public can read experiences" on public.portfolio_experiences for select using (true);

drop policy if exists "Public can read education" on public.portfolio_education;
create policy "Public can read education" on public.portfolio_education for select using (true);

drop policy if exists "Public can read skills" on public.portfolio_skills;
create policy "Public can read skills" on public.portfolio_skills for select using (true);

drop policy if exists "Public can read socials" on public.portfolio_socials;
create policy "Public can read socials" on public.portfolio_socials for select using (true);

-- Admin write policies (INSERT / UPDATE / DELETE)
drop policy if exists "Admin can manage profile" on public.portfolio_profile;
create policy "Admin can manage profile" on public.portfolio_profile
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage projects" on public.portfolio_projects;
create policy "Admin can manage projects" on public.portfolio_projects
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage experiences" on public.portfolio_experiences;
create policy "Admin can manage experiences" on public.portfolio_experiences
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage education" on public.portfolio_education;
create policy "Admin can manage education" on public.portfolio_education
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage skills" on public.portfolio_skills;
create policy "Admin can manage skills" on public.portfolio_skills
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin can manage socials" on public.portfolio_socials;
create policy "Admin can manage socials" on public.portfolio_socials
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- ============================================================================
-- STORAGE BUCKET: portfolio-mohit (Resume PDFs & Project Screenshots)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-mohit',
  'portfolio-mohit',
  true,
  10485760,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read portfolio-mohit assets" on storage.objects;
create policy "Public read portfolio-mohit assets"
  on storage.objects for select
  using (bucket_id = 'portfolio-mohit');

drop policy if exists "Admin upload portfolio-mohit assets" on storage.objects;
create policy "Admin upload portfolio-mohit assets"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-mohit' and public.is_portfolio_admin());

drop policy if exists "Admin update portfolio-mohit assets" on storage.objects;
create policy "Admin update portfolio-mohit assets"
  on storage.objects for update
  using (bucket_id = 'portfolio-mohit' and public.is_portfolio_admin());

drop policy if exists "Admin delete portfolio-mohit assets" on storage.objects;
create policy "Admin delete portfolio-mohit assets"
  on storage.objects for delete
  using (bucket_id = 'portfolio-mohit' and public.is_portfolio_admin());

-- ============================================================================
-- INITIAL SEED DATA (Safe to re-run — skips if already populated)
-- ============================================================================

insert into public.portfolio_profile (
  id, name, title, subtitle, hero_roles, bio, email, phone, whatsapp_number, location,
  availability_text, is_available, resume_url, github_username
)
values (
  1,
  'Mohit Kumawat',
  'Full-Stack & Front-End Developer',
  'Modern Web Development',
  array['Full-Stack', 'AI Engineer', 'Problem Solver'],
  'Building custom web solutions, AI integrations, and automation systems. From concept to deployment.',
  'mohitkumawat23564@gmail.com',
  '+91 97727 77565',
  '919772777565',
  'Jaipur, India',
  'Open to SDE roles & select freelance builds',
  true,
  '/Mohit-Resume-2026.pdf',
  'MohitKumawat4'
)
on conflict (id) do nothing;

insert into public.portfolio_projects (
  sort_order, title, description, details, problem, architecture, outcome, type,
  image_url, full_image_url, live_url, github_url, tags, tech_stack, featured
)
select * from (values
  (
    1,
    'Ultima',
    'Precision task orchestration platform with drag-and-drop workload balancing, role isolation, and sub-second live state sync.',
    'High-velocity task orchestration engine featuring direct-manipulation workload balancing, sub-second Supabase realtime state sync, automated Resend email dispatch, and enterprise Row-Level Security policies.',
    'Engineering teams struggled with sluggish task boards and leaky role permissions across concurrent sprints.',
    'Next.js 16 App Router + Supabase Realtime channels + Postgres RLS policies + optimistic dnd-kit drag state + automated Resend triggers.',
    'Delivered sub-second multi-client sync with strict tenant/role isolation and zero stale-board conflicts.',
    'Personal Project',
    '/projects/ultima.png',
    '/projects/ultima-full.png',
    'https://ultima-five.vercel.app',
    'https://github.com/MohitKumawat4',
    array['Next.js 16', 'Supabase', 'TypeScript', 'Tailwind CSS'],
    array['Next.js 16', 'Supabase', 'TypeScript', 'Tailwind CSS', 'dnd-kit', 'Resend', 'RLS Security'],
    true
  ),
  (
    2,
    'Strike',
    'Personal email intelligence dashboard that ingests Gmail via Google Pub/Sub, synthesizes AI summaries with Gemini, and delivers real-time WhatsApp alerts.',
    'Real-time mailbox triage and alert engine. Authorizes Google OAuth 2.0 with limited-use compliance, streams incoming emails via Pub/Sub, scores urgency & generates executive summaries with Gemini, and dispatches actionable WhatsApp alerts.',
    'High-priority client and production emails got buried under newsletter noise, causing delayed responses.',
    'Google OAuth 2.0 -> Gmail Watch + Cloud Pub/Sub webhook -> Gemini structured urgency scorer -> WhatsApp Cloud API dispatcher.',
    'Cut inbox triage latency to seconds with structured mobile alerts for only high-urgency threads.',
    'Personal Project',
    '/projects/strike.png',
    '/projects/strike-full.png',
    'https://strike-lac.vercel.app',
    'https://github.com/MohitKumawat4',
    array['Next.js', 'Gemini AI', 'WhatsApp API', 'Pub/Sub'],
    array['Next.js', 'Google Gemini', 'WhatsApp Cloud API', 'Google Cloud Pub/Sub', 'TypeScript', 'Tailwind CSS'],
    true
  ),
  (
    3,
    '3D Portfolio',
    'Immersive 3D interactive portfolio featuring custom WebGL shaders, live Supabase CMS, and sleek micro-interactions.',
    'Built an immersive personal 3D experience utilizing React Three Fiber WebGL scenes, scroll-driven storytelling, dynamic Supabase admin CMS, and Razorpay support checkout.',
    'Static developer portfolios quickly go stale and fail to demonstrate real-time engineering depth.',
    'Next.js 16 App Router + React Three Fiber / Three.js + Supabase Postgres/Storage CMS + Framer Motion.',
    'Instant content/resume updates via protected /admin dashboard paired with interactive 3D presentation.',
    'Personal Project',
    '/projects/portfolio.png',
    '/projects/portfolio-full.png',
    '#home',
    'https://github.com/MohitKumawat4',
    array['Next.js 16', 'Three.js / R3F', 'Supabase', 'Tailwind CSS'],
    array['Next.js 16', 'React Three Fiber', 'Three.js', 'Supabase', 'Framer Motion', 'Tailwind CSS', 'Razorpay API', 'TypeScript'],
    true
  )
) as seed(sort_order, title, description, details, problem, architecture, outcome, type, image_url, full_image_url, live_url, github_url, tags, tech_stack, featured)
where not exists (select 1 from public.portfolio_projects);

insert into public.portfolio_experiences (
  sort_order, company, role, location, start_date, duration, description, highlights, technologies
)
select * from (values
  (
    1,
    'LawDocs.in',
    'Software Developer Intern',
    'Jaipur, India',
    'Feb 2026',
    'Present',
    'Working on RBI compliance software and loan origination system.',
    array[
      'Building workflows and UI modules for RBI compliance tracking and loan origination.',
      'Collaborating on full-stack features, validation rules, and API integrations.'
    ],
    array['Next.js', 'TypeScript', 'Compliance Software', 'Loan Origination']
  ),
  (
    2,
    'Sunrays Image Pvt LTD',
    'Software Developer Intern',
    'Jaipur, India',
    'Nov 2025',
    'Jan 2026',
    'Worked as a Software Developer Intern building modern web interfaces and backend integrations.',
    array[
      'Developed responsive front-end components and integrated REST APIs.',
      'Improved UI reliability and collaborated across product sprints.'
    ],
    array['React', 'Node.js', 'TypeScript', 'Software Development']
  ),
  (
    3,
    'Learn & Build',
    'Web Development Intern',
    'Jaipur, India',
    'Jul 2024',
    'Sept 2024',
    'Worked as a web development intern in Jaipur, delivering responsive web interfaces.',
    array[
      'Built responsive web pages and interactive UI features using modern JS/CSS.',
      'Practiced Git workflows and component-based front-end architecture.'
    ],
    array['React', 'JavaScript', 'Tailwind CSS', 'Web Development']
  )
) as seed(sort_order, company, role, location, start_date, duration, description, highlights, technologies)
where not exists (select 1 from public.portfolio_experiences);

insert into public.portfolio_education (sort_order, institution, degree, duration, description)
select * from (values
  (
    1,
    'Sri Balaji College of Engineering and Technology',
    'B.Tech in Computer Science and Engineering',
    'Sept 2022 - Sept 2026',
    'Certifications: Programming in Java (NPTEL, IIT Kharagpur) | Google Cloud Computing Foundations (NPTEL, IIT Kharagpur)'
  )
) as seed(sort_order, institution, degree, duration, description)
where not exists (select 1 from public.portfolio_education);

insert into public.portfolio_skills (sort_order, name, category, ring, icon_url, invert_icon)
select * from (values
  (1, 'React', 'Frontend', 0, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', false),
  (2, 'Next.js', 'Frontend', 0, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg', true),
  (3, 'TypeScript', 'Frontend', 0, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg', false),
  (4, 'Python', 'Backend', 0, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', false),
  (5, 'Node.js', 'Backend', 0, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg', false),
  (6, 'Tailwind', 'Frontend', 0, 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg', false),
  (7, 'MongoDB', 'Database & Cloud', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg', false),
  (8, 'PostgreSQL', 'Database & Cloud', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg', false),
  (9, 'AWS', 'Database & Cloud', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-plain-wordmark.svg', true),
  (10, 'Docker', 'Database & Cloud', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg', false),
  (11, 'Firebase', 'Database & Cloud', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg', false),
  (12, 'Supabase', 'Database & Cloud', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg', false),
  (13, 'Neon', 'Database & Cloud', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/neon/neon-original.svg', false),
  (14, 'Prisma', 'Backend', 1, 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/prisma/prisma-original.svg', true),
  (15, 'Claude', 'AI & Automation', 2, 'https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/anthropic.svg', true),
  (16, 'Gemini', 'AI & Automation', 2, 'https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/googlegemini.svg', true),
  (17, 'ChatGPT', 'AI & Automation', 2, 'https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/openai.svg', true),
  (18, 'Cursor', 'Tools', 2, 'https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/cursor.svg', true),
  (19, 'Git', 'Tools', 2, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', false),
  (20, 'Three.js', 'Frontend', 2, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg', true),
  (21, 'Express', 'Backend', 2, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg', true),
  (22, 'Java', 'Backend', 2, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg', false),
  (23, 'Google Cloud', 'Database & Cloud', 2, 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/googlecloud/googlecloud-original.svg', false)
) as seed(sort_order, name, category, ring, icon_url, invert_icon)
where not exists (select 1 from public.portfolio_skills);

insert into public.portfolio_socials (sort_order, name, platform, href, action)
select * from (values
  (1, 'GitHub', 'github', 'https://github.com/MohitKumawat4', 'link'),
  (2, 'LinkedIn', 'linkedin', 'https://www.linkedin.com/in/mohitkumawat9/', 'link'),
  (3, 'Instagram', 'instagram', 'https://www.instagram.com/mohit_kumawat44/', 'link'),
  (4, 'WhatsApp', 'whatsapp', 'https://wa.me/919772777565', 'link'),
  (5, 'Call', 'phone', 'tel:+919772777565', 'link'),
  (6, 'Email', 'email', 'mohitkumawat23564@gmail.com', 'copy')
) as seed(sort_order, name, platform, href, action)
where not exists (select 1 from public.portfolio_socials);
