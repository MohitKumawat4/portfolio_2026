"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Briefcase,
  Cpu,
  Share2,
  LogOut,
  Upload,
  Plus,
  Trash2,
  Save,
  ExternalLink,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  FileText,
  GraduationCap,
} from "lucide-react";
import {
  create_supabase_browser_client,
  PORTFOLIO_STORAGE_BUCKET,
} from "@/lib/supabase/client";
import type {
  PortfolioData,
  PortfolioProfile,
  PortfolioProject,
  PortfolioExperience,
  PortfolioEducation,
  PortfolioSkill,
  PortfolioSocial,
} from "@/lib/portfolio-data";

type AdminTab = "profile" | "projects" | "experience" | "skills" | "socials";

interface AdminDashboardProps {
  initial_data: PortfolioData;
  initial_user_email: string | null;
  admin_email: string;
  is_configured: boolean;
}

interface ToastState {
  type: "success" | "error";
  message: string;
}

const SKILL_CATEGORIES = [
  "Frontend",
  "Backend",
  "Database & Cloud",
  "AI & Automation",
  "Tools",
];

const SOCIAL_PLATFORMS = [
  "github",
  "linkedin",
  "instagram",
  "whatsapp",
  "phone",
  "email",
  "x",
  "calendar",
  "website",
];

// Helpers to convert between comma/newline form inputs and Postgres arrays
function split_csv(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function split_lines(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AdminDashboard({
  initial_data,
  initial_user_email,
  admin_email,
  is_configured,
}: AdminDashboardProps) {
  const [user_email, set_user_email] = useState<string | null>(initial_user_email);
  const [active_tab, set_active_tab] = useState<AdminTab>("profile");
  const [toast, set_toast] = useState<ToastState | null>(null);
  const [busy_label, set_busy_label] = useState<string | null>(null);

  // Login form state
  const [login_email, set_login_email] = useState(admin_email);
  const [login_password, set_login_password] = useState("");
  const [login_error, set_login_error] = useState<string | null>(null);
  const [is_logging_in, set_is_logging_in] = useState(false);

  // Editable portfolio state
  const [profile, set_profile] = useState<PortfolioProfile>(initial_data.profile);
  const [projects, set_projects] = useState<PortfolioProject[]>(initial_data.projects);
  const [experiences, set_experiences] = useState<PortfolioExperience[]>(
    initial_data.experiences
  );
  const [education_list, set_education_list] = useState<PortfolioEducation[]>(
    initial_data.education
  );
  const [skills, set_skills] = useState<PortfolioSkill[]>(initial_data.skills);
  const [socials, set_socials] = useState<PortfolioSocial[]>(initial_data.socials);

  // Selected/editing draft states for CRUD modals/panels
  const [editing_project, set_editing_project] = useState<PortfolioProject | null>(
    null
  );
  const [editing_exp, set_editing_exp] = useState<PortfolioExperience | null>(null);
  const [editing_edu, set_editing_edu] = useState<PortfolioEducation | null>(null);
  const [editing_skill, set_editing_skill] = useState<PortfolioSkill | null>(null);
  const [editing_social, set_editing_social] = useState<PortfolioSocial | null>(null);

  const is_authorized =
    Boolean(user_email) &&
    user_email?.toLowerCase() === admin_email.toLowerCase();

  const show_toast = useCallback(
    (type: "success" | "error", message: string) => {
      set_toast({ type, message });
      setTimeout(() => {
        set_toast((prev) => (prev?.message === message ? null : prev));
      }, 4500);
    },
    []
  );

  /**
   * Refreshes the homepage and admin after a successful Supabase write.
   */
  const trigger_revalidate = useCallback(async () => {
    try {
      await fetch("/api/admin/revalidate", { method: "POST" });
    } catch {
      // Non-fatal: DB write already succeeded
    }
  }, []);

  /**
   * Reloads all tables directly from Supabase so UI stays strictly in sync with DB IDs.
   */
  const refresh_from_db = useCallback(async () => {
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    const [p_res, pr_res, ex_res, ed_res, sk_res, so_res] = await Promise.all([
      supabase.from("portfolio_profile").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_experiences")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_education")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_skills")
        .select("*")
        .order("ring", { ascending: true })
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_socials")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

    if (p_res.data) set_profile(p_res.data as PortfolioProfile);
    if (pr_res.data) set_projects(pr_res.data as PortfolioProject[]);
    if (ex_res.data) set_experiences(ex_res.data as PortfolioExperience[]);
    if (ed_res.data) set_education_list(ed_res.data as PortfolioEducation[]);
    if (sk_res.data) set_skills(sk_res.data as PortfolioSkill[]);
    if (so_res.data) set_socials(so_res.data as PortfolioSocial[]);
  }, []);

  /**
   * Uploads a file (Resume PDF or project screenshot) to the portfolio-mohit Storage bucket.
   */
  const upload_asset = async (folder: string, file: File): Promise<string> => {
    const supabase = create_supabase_browser_client();
    if (!supabase) throw new Error("Supabase client unavailable");

    const clean_name = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const object_path = `${folder}/${Date.now()}-${clean_name}`;

    const { error } = await supabase.storage
      .from(PORTFOLIO_STORAGE_BUCKET)
      .upload(object_path, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type || undefined,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from(PORTFOLIO_STORAGE_BUCKET)
      .getPublicUrl(object_path);

    return data.publicUrl;
  };

  // ==========================================================================
  // Auth Handlers
  // ==========================================================================

  const handle_login = async (e: React.FormEvent) => {
    e.preventDefault();
    set_login_error(null);
    set_is_logging_in(true);

    try {
      const supabase = create_supabase_browser_client();
      if (!supabase) {
        set_login_error("Supabase environment variables are missing.");
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: login_email.trim(),
        password: login_password,
      });

      if (error) {
        set_login_error(error.message);
        return;
      }

      const signed_email = data.user?.email ?? "";
      if (signed_email.toLowerCase() !== admin_email.toLowerCase()) {
        await supabase.auth.signOut();
        set_login_error(
          `Access denied. Only ${admin_email} is permitted to manage this portfolio.`
        );
        return;
      }

      set_user_email(signed_email);
      set_login_password("");
      await refresh_from_db();
      show_toast("success", "Signed in to Portfolio Admin.");
    } catch (err: unknown) {
      set_login_error(err instanceof Error ? err.message : "Login failed.");
    } finally {
      set_is_logging_in(false);
    }
  };

  const handle_logout = async () => {
    const supabase = create_supabase_browser_client();
    if (supabase) {
      await supabase.auth.signOut();
    }
    set_user_email(null);
    show_toast("success", "Signed out.");
  };

  // ==========================================================================
  // Profile & Resume Save Handlers
  // ==========================================================================

  const handle_save_profile = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    set_busy_label("Saving profile...");
    try {
      const { error } = await supabase
        .from("portfolio_profile")
        .upsert({ ...profile, id: 1 }, { onConflict: "id" });
      if (error) throw error;
      await trigger_revalidate();
      show_toast("success", "Profile & resume settings saved and published.");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Failed to save profile."
      );
    } finally {
      set_busy_label(null);
    }
  };

  const handle_resume_upload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      show_toast("error", "Please upload a PDF file for your resume.");
      return;
    }

    set_busy_label("Uploading resume PDF...");
    try {
      const public_url = await upload_asset("resume", file);
      const updated_profile = { ...profile, resume_url: public_url };
      set_profile(updated_profile);

      const supabase = create_supabase_browser_client();
      if (supabase) {
        const { error } = await supabase
          .from("portfolio_profile")
          .upsert({ ...updated_profile, id: 1 }, { onConflict: "id" });
        if (error) throw error;
      }

      await trigger_revalidate();
      show_toast("success", "New resume PDF uploaded and live across the site!");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Resume upload failed."
      );
    } finally {
      set_busy_label(null);
      e.target.value = "";
    }
  };

  // ==========================================================================
  // Projects CRUD
  // ==========================================================================

  const start_new_project = () => {
    set_editing_project({
      id: "",
      sort_order: projects.length + 1,
      title: "",
      description: "",
      details: "",
      problem: "",
      architecture: "",
      outcome: "",
      type: "Personal Project",
      image_url: "",
      full_image_url: "",
      live_url: "",
      github_url: `https://github.com/${profile.github_username}`,
      tags: [],
      tech_stack: [],
      featured: true,
      is_visible: true,
    });
  };

  const handle_save_project = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing_project) return;
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    set_busy_label("Saving project...");
    try {
      const payload = {
        sort_order: Number(editing_project.sort_order) || 0,
        title: editing_project.title.trim(),
        description: editing_project.description.trim(),
        details: editing_project.details.trim(),
        problem: editing_project.problem.trim(),
        architecture: editing_project.architecture.trim(),
        outcome: editing_project.outcome.trim(),
        type: editing_project.type.trim() || "Personal Project",
        image_url: editing_project.image_url.trim(),
        full_image_url: editing_project.full_image_url.trim(),
        live_url: editing_project.live_url.trim(),
        github_url: editing_project.github_url.trim(),
        tags: editing_project.tags,
        tech_stack: editing_project.tech_stack,
        featured: editing_project.featured,
        is_visible: editing_project.is_visible,
      };

      const is_new = !editing_project.id || editing_project.id.length < 10;
      const { error } = is_new
        ? await supabase.from("portfolio_projects").insert(payload)
        : await supabase
            .from("portfolio_projects")
            .update(payload)
            .eq("id", editing_project.id);

      if (error) throw error;
      await refresh_from_db();
      await trigger_revalidate();
      set_editing_project(null);
      show_toast("success", is_new ? "Project added!" : "Project updated!");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Failed to save project."
      );
    } finally {
      set_busy_label(null);
    }
  };

  const handle_project_image_upload = async (
    field: "image_url" | "full_image_url",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editing_project) return;

    set_busy_label("Uploading project image...");
    try {
      const url = await upload_asset("projects", file);
      set_editing_project({ ...editing_project, [field]: url });
      show_toast("success", "Image uploaded to portfolio-mohit bucket.");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      set_busy_label(null);
      e.target.value = "";
    }
  };

  const handle_delete_row = async (table: string, id: string, label: string) => {
    if (!confirm(`Delete "${label}" permanently?`)) return;
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    set_busy_label(`Deleting ${label}...`);
    try {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
      await refresh_from_db();
      await trigger_revalidate();
      show_toast("success", `Deleted "${label}".`);
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Delete failed."
      );
    } finally {
      set_busy_label(null);
    }
  };

  const handle_toggle_visibility = async (
    table: string,
    id: string,
    next_visible: boolean
  ) => {
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from(table)
        .update({ is_visible: next_visible })
        .eq("id", id);
      if (error) throw error;
      await refresh_from_db();
      await trigger_revalidate();
      show_toast("success", next_visible ? "Item published." : "Item hidden.");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Toggle failed."
      );
    }
  };

  // ==========================================================================
  // Experience & Education CRUD
  // ==========================================================================

  const handle_save_experience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing_exp) return;
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    set_busy_label("Saving experience...");
    try {
      const payload = {
        sort_order: Number(editing_exp.sort_order) || 0,
        company: editing_exp.company.trim(),
        role: editing_exp.role.trim(),
        location: editing_exp.location.trim(),
        start_date: editing_exp.start_date.trim(),
        duration: editing_exp.duration.trim(),
        description: editing_exp.description.trim(),
        highlights: editing_exp.highlights,
        technologies: editing_exp.technologies,
        is_visible: editing_exp.is_visible,
      };

      const is_new = !editing_exp.id || editing_exp.id.length < 10;
      const { error } = is_new
        ? await supabase.from("portfolio_experiences").insert(payload)
        : await supabase
            .from("portfolio_experiences")
            .update(payload)
            .eq("id", editing_exp.id);

      if (error) throw error;
      await refresh_from_db();
      await trigger_revalidate();
      set_editing_exp(null);
      show_toast("success", is_new ? "Experience added!" : "Experience updated!");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Failed to save experience."
      );
    } finally {
      set_busy_label(null);
    }
  };

  const handle_save_education = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing_edu) return;
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    set_busy_label("Saving education...");
    try {
      const payload = {
        sort_order: Number(editing_edu.sort_order) || 0,
        institution: editing_edu.institution.trim(),
        degree: editing_edu.degree.trim(),
        duration: editing_edu.duration.trim(),
        description: editing_edu.description.trim(),
        is_visible: editing_edu.is_visible,
      };

      const is_new = !editing_edu.id || editing_edu.id.length < 10;
      const { error } = is_new
        ? await supabase.from("portfolio_education").insert(payload)
        : await supabase
            .from("portfolio_education")
            .update(payload)
            .eq("id", editing_edu.id);

      if (error) throw error;
      await refresh_from_db();
      await trigger_revalidate();
      set_editing_edu(null);
      show_toast("success", is_new ? "Education added!" : "Education updated!");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Failed to save education."
      );
    } finally {
      set_busy_label(null);
    }
  };

  // ==========================================================================
  // Skills & Socials CRUD
  // ==========================================================================

  const handle_save_skill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing_skill) return;
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    set_busy_label("Saving skill...");
    try {
      const payload = {
        sort_order: Number(editing_skill.sort_order) || 0,
        name: editing_skill.name.trim(),
        category: editing_skill.category,
        ring: Number(editing_skill.ring) as 0 | 1 | 2,
        icon_url: editing_skill.icon_url.trim(),
        invert_icon: editing_skill.invert_icon,
        is_visible: editing_skill.is_visible,
      };

      const is_new = !editing_skill.id || editing_skill.id.length < 10;
      const { error } = is_new
        ? await supabase.from("portfolio_skills").insert(payload)
        : await supabase
            .from("portfolio_skills")
            .update(payload)
            .eq("id", editing_skill.id);

      if (error) throw error;
      await refresh_from_db();
      await trigger_revalidate();
      set_editing_skill(null);
      show_toast("success", is_new ? "Skill added!" : "Skill updated!");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Failed to save skill."
      );
    } finally {
      set_busy_label(null);
    }
  };

  const handle_save_social = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing_social) return;
    const supabase = create_supabase_browser_client();
    if (!supabase) return;

    set_busy_label("Saving social link...");
    try {
      const payload = {
        sort_order: Number(editing_social.sort_order) || 0,
        name: editing_social.name.trim(),
        platform: editing_social.platform,
        href: editing_social.href.trim(),
        action: editing_social.action,
        is_visible: editing_social.is_visible,
      };

      const is_new = !editing_social.id || editing_social.id.length < 10;
      const { error } = is_new
        ? await supabase.from("portfolio_socials").insert(payload)
        : await supabase
            .from("portfolio_socials")
            .update(payload)
            .eq("id", editing_social.id);

      if (error) throw error;
      await refresh_from_db();
      await trigger_revalidate();
      set_editing_social(null);
      show_toast("success", is_new ? "Social link added!" : "Social link updated!");
    } catch (err: unknown) {
      show_toast(
        "error",
        err instanceof Error ? err.message : "Failed to save social link."
      );
    } finally {
      set_busy_label(null);
    }
  };

  // ==========================================================================
  // Unconfigured Supabase Setup Screen
  // ==========================================================================
  if (!is_configured) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
        <div className="max-w-xl w-full rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10 backdrop-blur-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#89AACC]/30 bg-[#89AACC]/10 px-3 py-1 text-xs text-[#89AACC] mb-6">
            <Lock className="w-3.5 h-3.5" /> Supabase Setup Required
          </div>
          <h1 className="text-3xl font-display italic mb-3">
            Connect your Portfolio Mohit Supabase project
          </h1>
          <p className="text-sm text-[#888] leading-relaxed mb-6">
            Once you create your <strong className="text-white">Portfolio Mohit</strong> project
            in Supabase, complete these 3 quick steps and refresh this page:
          </p>
          <ol className="space-y-4 text-sm text-[#ccc] mb-8 list-decimal list-inside">
            <li>
              Open <strong className="text-white">SQL Editor</strong> in Supabase and run{" "}
              <code className="text-[#89AACC] bg-white/5 px-2 py-0.5 rounded">
                supabase/schema.sql
              </code>{" "}
              (creates tables, RLS, seed data, and the{" "}
              <code className="text-[#89AACC] bg-white/5 px-1.5 py-0.5 rounded">
                portfolio-mohit
              </code>{" "}
              bucket).
            </li>
            <li>
              In Supabase <strong className="text-white">Authentication → Users</strong>, create
              your admin user with{" "}
              <code className="text-[#89AACC] bg-white/5 px-2 py-0.5 rounded">
                {admin_email}
              </code>{" "}
              and a strong password.
            </li>
            <li>
              Add <code className="text-[#89AACC]">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="text-[#89AACC]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
              <code className="text-[#89AACC]">NEXT_PUBLIC_ADMIN_EMAIL</code> to{" "}
              <code className="text-[#89AACC] bg-white/5 px-2 py-0.5 rounded">
                .env.local
              </code>
              .
            </li>
          </ol>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:brightness-90 transition"
            >
              Back to Live Site
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ==========================================================================
  // Admin Login Gate
  // ==========================================================================
  if (!is_authorized) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#89AACC]/30 bg-[#89AACC]/10 px-3 py-1 text-xs text-[#89AACC]">
              <Lock className="w-3.5 h-3.5" /> Portfolio CMS
            </div>
            <Link
              href="/"
              className="text-xs text-[#888] hover:text-white transition"
            >
              ← Portfolio
            </Link>
          </div>

          <h1 className="text-3xl font-display italic mb-2">Admin Sign In</h1>
          <p className="text-xs text-[#888] mb-6">
            Locked to <span className="text-white/80">{admin_email}</span> via
            Supabase Auth &amp; Row-Level Security.
          </p>

          <form onSubmit={handle_login} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#888] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={login_email}
                onChange={(e) => set_login_email(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#4E85BF]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#888] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={login_password}
                onChange={(e) => set_login_password(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#4E85BF]"
              />
            </div>

            {login_error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{login_error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={is_logging_in}
              className="w-full rounded-full bg-gradient-to-r from-[#89AACC] to-[#4E85BF] py-3.5 text-sm font-medium text-white flex items-center justify-center gap-2 hover:brightness-110 transition disabled:opacity-50 cursor-pointer"
            >
              {is_logging_in ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              {is_logging_in ? "Authenticating..." : "Enter Admin Dashboard"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // ==========================================================================
  // Authenticated CMS Workspace
  // ==========================================================================
  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "profile", label: "Profile & Resume", icon: <User className="w-4 h-4" /> },
    {
      id: "projects",
      label: "Projects",
      icon: <FolderGit2 className="w-4 h-4" />,
      count: projects.length,
    },
    {
      id: "experience",
      label: "Experience & Edu",
      icon: <Briefcase className="w-4 h-4" />,
      count: experiences.length,
    },
    {
      id: "skills",
      label: "Skills",
      icon: <Cpu className="w-4 h-4" />,
      count: skills.length,
    },
    {
      id: "socials",
      label: "Links & Socials",
      icon: <Share2 className="w-4 h-4" />,
      count: socials.length,
    },
  ];

  const input_cls =
    "w-full rounded-xl bg-white/[0.04] border border-white/10 px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#89AACC]/60 transition";
  const label_cls = "block text-[11px] uppercase tracking-wider text-[#888] mb-1.5";

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#4E85BF]/20 border border-[#89AACC]/30 flex items-center justify-center text-[#89AACC]">
              <LayoutDashboard className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight">
                Portfolio Mohit — Admin CMS
              </h1>
              <p className="text-[11px] text-[#888]">
                {user_email} •{" "}
                <span className="text-emerald-400">
                  {initial_data.source === "supabase" ? "Supabase Live" : "Connected"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {busy_label && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#89AACC] bg-[#89AACC]/10 px-3 py-1.5 rounded-full">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {busy_label}
              </span>
            )}
            <Link
              href="/"
              target="_blank"
              aria-label="Open live site"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs text-white/80 hover:text-white hover:border-white/25 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Site</span>
            </Link>
            <button
              onClick={handle_logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/30 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm backdrop-blur-xl shadow-2xl ${
              toast.type === "success"
                ? "border-emerald-500/30 bg-emerald-950/80 text-emerald-200"
                : "border-red-500/30 bg-red-950/80 text-red-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Tab Bar */}
        <nav className="flex flex-wrap gap-2 mb-8">
          {tabs.map((tab) => {
            const active = active_tab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => set_active_tab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-white text-black shadow-lg"
                    : "border border-white/10 bg-white/[0.03] text-[#aaa] hover:text-white hover:border-white/20"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active ? "bg-black/15 text-black" : "bg-white/10 text-white/70"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ================================================================ */}
        {/* TAB 1: PROFILE & RESUME */}
        {/* ================================================================ */}
        {active_tab === "profile" && (
          <form onSubmit={handle_save_profile} className="space-y-6">
            {/* Resume Upload Highlight Card */}
            <div className="rounded-3xl border border-[#89AACC]/25 bg-gradient-to-br from-[#89AACC]/[0.08] to-transparent p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#89AACC]/15 border border-[#89AACC]/30 flex items-center justify-center text-[#89AACC] shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-semibold">Resume PDF</h2>
                  <p className="text-xs text-[#999] mt-0.5">
                    Upload a new PDF anytime — stored in Supabase bucket{" "}
                    <code className="text-[#89AACC]">{PORTFOLIO_STORAGE_BUCKET}</code>{" "}
                    and updated live instantly.
                  </p>
                  {profile.resume_url && (
                    <a
                      href={profile.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#89AACC] hover:underline mt-2"
                    >
                      Current Resume <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <label className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-xs font-semibold hover:brightness-90 transition cursor-pointer shrink-0">
                <Upload className="w-4 h-4" />
                Upload New Resume PDF
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handle_resume_upload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Identity & Contact Grid */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-8 space-y-5">
              <h2 className="text-lg font-display italic">Identity &amp; Hero</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={label_cls}>Full Name</label>
                  <input
                    className={input_cls}
                    value={profile.name}
                    onChange={(e) => set_profile({ ...profile, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={label_cls}>Primary Title</label>
                  <input
                    className={input_cls}
                    value={profile.title}
                    onChange={(e) => set_profile({ ...profile, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={label_cls}>
                    Hero Rotating Roles (comma separated)
                  </label>
                  <input
                    className={input_cls}
                    value={profile.hero_roles.join(", ")}
                    onChange={(e) =>
                      set_profile({
                        ...profile,
                        hero_roles: split_csv(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className={label_cls}>Location</label>
                  <input
                    className={input_cls}
                    value={profile.location}
                    onChange={(e) =>
                      set_profile({ ...profile, location: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={label_cls}>GitHub Username (for live Bento stats)</label>
                  <input
                    className={input_cls}
                    value={profile.github_username}
                    onChange={(e) =>
                      set_profile({ ...profile, github_username: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={label_cls}>Resume URL (auto-filled on PDF upload)</label>
                  <input
                    className={input_cls}
                    value={profile.resume_url}
                    onChange={(e) =>
                      set_profile({ ...profile, resume_url: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className={label_cls}>Hero Bio</label>
                <textarea
                  rows={2}
                  className={input_cls}
                  value={profile.bio}
                  onChange={(e) => set_profile({ ...profile, bio: e.target.value })}
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className={label_cls}>Email</label>
                  <input
                    type="email"
                    className={input_cls}
                    value={profile.email}
                    onChange={(e) => set_profile({ ...profile, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className={label_cls}>Phone Display</label>
                  <input
                    className={input_cls}
                    value={profile.phone}
                    onChange={(e) => set_profile({ ...profile, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className={label_cls}>WhatsApp Digits (with country code)</label>
                  <input
                    className={input_cls}
                    value={profile.whatsapp_number}
                    onChange={(e) =>
                      set_profile({ ...profile, whatsapp_number: e.target.value })
                    }
                    placeholder="919772777565"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={label_cls}>Availability Banner Text</label>
                  <input
                    className={input_cls}
                    value={profile.availability_text}
                    onChange={(e) =>
                      set_profile({ ...profile, availability_text: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={label_cls}>Booking Link (Cal.com / Calendly, optional)</label>
                  <input
                    className={input_cls}
                    value={profile.booking_url}
                    onChange={(e) =>
                      set_profile({ ...profile, booking_url: e.target.value })
                    }
                    placeholder="https://cal.com/mohitkumawat"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.is_available}
                  onChange={(e) =>
                    set_profile({ ...profile, is_available: e.target.checked })
                  }
                  className="rounded border-white/20"
                />
                Show green &ldquo;Available&rdquo; pulse indicator on portfolio
              </label>

              <div className="pt-4 border-t border-white/10 space-y-4">
                <h3 className="text-base font-display italic">About Section Copy</h3>
                <div>
                  <label className={label_cls}>About Heading</label>
                  <input
                    className={input_cls}
                    value={profile.about_heading}
                    onChange={(e) =>
                      set_profile({ ...profile, about_heading: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={label_cls}>
                    About Paragraphs (one paragraph per line)
                  </label>
                  <textarea
                    rows={4}
                    className={input_cls}
                    value={profile.about_paragraphs.join("\n")}
                    onChange={(e) =>
                      set_profile({
                        ...profile,
                        about_paragraphs: split_lines(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#89AACC] to-[#4E85BF] px-6 py-3 text-sm font-medium text-white hover:brightness-110 transition cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Save Profile Changes
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ================================================================ */}
        {/* TAB 2: PROJECTS */}
        {/* ================================================================ */}
        {active_tab === "projects" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-display italic">Projects</h2>
                <p className="text-xs text-[#888]">
                  Add case-study details (Problem, Architecture, Outcome), GitHub links,
                  and upload screenshots directly.
                </p>
              </div>
              <button
                onClick={start_new_project}
                className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-xs font-semibold hover:brightness-90 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Project
              </button>
            </div>

            {editing_project && (
              <form
                onSubmit={handle_save_project}
                className="rounded-3xl border border-[#89AACC]/30 bg-white/[0.03] p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-display italic">
                    {editing_project.id ? `Edit: ${editing_project.title}` : "New Project"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => set_editing_project(null)}
                    className="text-xs text-[#888] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className={label_cls}>Title</label>
                    <input
                      required
                      className={input_cls}
                      value={editing_project.title}
                      onChange={(e) =>
                        set_editing_project({ ...editing_project, title: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Project Type</label>
                    <input
                      className={input_cls}
                      value={editing_project.type}
                      onChange={(e) =>
                        set_editing_project({ ...editing_project, type: e.target.value })
                      }
                      placeholder="Personal Project / Client Build"
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Sort Order</label>
                    <input
                      type="number"
                      className={input_cls}
                      value={editing_project.sort_order}
                      onChange={(e) =>
                        set_editing_project({
                          ...editing_project,
                          sort_order: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className={label_cls}>Live URL</label>
                    <input
                      className={input_cls}
                      value={editing_project.live_url}
                      onChange={(e) =>
                        set_editing_project({ ...editing_project, live_url: e.target.value })
                      }
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className={label_cls}>GitHub Repository URL</label>
                    <input
                      className={input_cls}
                      value={editing_project.github_url}
                      onChange={(e) =>
                        set_editing_project({
                          ...editing_project,
                          github_url: e.target.value,
                        })
                      }
                      placeholder="https://github.com/MohitKumawat4/repo"
                    />
                  </div>
                </div>

                <div>
                  <label className={label_cls}>Short Description</label>
                  <textarea
                    rows={2}
                    className={input_cls}
                    value={editing_project.description}
                    onChange={(e) =>
                      set_editing_project({
                        ...editing_project,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className={label_cls}>Extended Summary</label>
                  <textarea
                    rows={2}
                    className={input_cls}
                    value={editing_project.details}
                    onChange={(e) =>
                      set_editing_project({ ...editing_project, details: e.target.value })
                    }
                  />
                </div>

                {/* Project case study fields */}
                <div className="grid md:grid-cols-3 gap-4 pt-2 border-t border-white/10">
                  <div>
                    <label className={label_cls}>Case Study — Problem</label>
                    <textarea
                      rows={3}
                      className={input_cls}
                      value={editing_project.problem}
                      onChange={(e) =>
                        set_editing_project({ ...editing_project, problem: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Case Study — Architecture</label>
                    <textarea
                      rows={3}
                      className={input_cls}
                      value={editing_project.architecture}
                      onChange={(e) =>
                        set_editing_project({
                          ...editing_project,
                          architecture: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Case Study — Outcome</label>
                    <textarea
                      rows={3}
                      className={input_cls}
                      value={editing_project.outcome}
                      onChange={(e) =>
                        set_editing_project({ ...editing_project, outcome: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className={label_cls}>Top Tags (comma separated)</label>
                    <input
                      className={input_cls}
                      value={editing_project.tags.join(", ")}
                      onChange={(e) =>
                        set_editing_project({
                          ...editing_project,
                          tags: split_csv(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Full Tech Stack (comma separated)</label>
                    <input
                      className={input_cls}
                      value={editing_project.tech_stack.join(", ")}
                      onChange={(e) =>
                        set_editing_project({
                          ...editing_project,
                          tech_stack: split_csv(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                {/* Image Uploads */}
                <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                  <div>
                    <label className={label_cls}>Cover Screenshot URL</label>
                    <div className="flex gap-2">
                      <input
                        className={input_cls}
                        value={editing_project.image_url}
                        onChange={(e) =>
                          set_editing_project({
                            ...editing_project,
                            image_url: e.target.value,
                          })
                        }
                      />
                      <label className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs hover:bg-white/10 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handle_project_image_upload("image_url", e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className={label_cls}>Full-Page Scroll Preview URL</label>
                    <div className="flex gap-2">
                      <input
                        className={input_cls}
                        value={editing_project.full_image_url}
                        onChange={(e) =>
                          set_editing_project({
                            ...editing_project,
                            full_image_url: e.target.value,
                          })
                        }
                      />
                      <label className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs hover:bg-white/10 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handle_project_image_upload("full_image_url", e)
                          }
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => set_editing_project(null)}
                    className="rounded-full border border-white/15 px-5 py-2.5 text-xs text-white/80 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#89AACC] to-[#4E85BF] px-6 py-2.5 text-xs font-medium text-white cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Project
                  </button>
                </div>
              </form>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#89AACC]">
                          #{proj.sort_order} • {proj.type}
                        </span>
                        <h3 className="text-base font-semibold mt-0.5">{proj.title}</h3>
                      </div>
                      <button
                        onClick={() =>
                          handle_toggle_visibility(
                            "portfolio_projects",
                            proj.id,
                            !proj.is_visible
                          )
                        }
                        title={proj.is_visible ? "Visible" : "Hidden"}
                        className="p-1.5 rounded-lg border border-white/10 text-[#999] hover:text-white cursor-pointer"
                      >
                        {proj.is_visible ? (
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                        )}
                      </button>
                    </div>
                    {proj.image_url && (
                      <img
                        src={proj.image_url}
                        alt={proj.title}
                        className="w-full h-32 object-cover object-top rounded-xl mb-3 border border-white/10"
                      />
                    )}
                    <p className="text-xs text-[#999] line-clamp-2">{proj.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <button
                      onClick={() => set_editing_project(proj)}
                      className="text-xs text-[#89AACC] hover:underline cursor-pointer"
                    >
                      Edit Project
                    </button>
                    <button
                      onClick={() =>
                        handle_delete_row("portfolio_projects", proj.id, proj.title)
                      }
                      className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: EXPERIENCE & EDUCATION */}
        {/* ================================================================ */}
        {active_tab === "experience" && (
          <div className="space-y-10">
            {/* Work Experience Block */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display italic">Work Experience</h2>
                  <p className="text-xs text-[#888]">
                    Add concrete bullet highlights and real tech stacks for each role.
                  </p>
                </div>
                <button
                  onClick={() =>
                    set_editing_exp({
                      id: "",
                      sort_order: experiences.length + 1,
                      company: "",
                      role: "",
                      location: "Jaipur, India",
                      start_date: "",
                      duration: "Present",
                      description: "",
                      highlights: [],
                      technologies: [],
                      is_visible: true,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Role
                </button>
              </div>

              {editing_exp && (
                <form
                  onSubmit={handle_save_experience}
                  className="rounded-3xl border border-[#89AACC]/30 bg-white/[0.03] p-6 space-y-4"
                >
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className={label_cls}>Company</label>
                      <input
                        required
                        className={input_cls}
                        value={editing_exp.company}
                        onChange={(e) =>
                          set_editing_exp({ ...editing_exp, company: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={label_cls}>Role / Title</label>
                      <input
                        required
                        className={input_cls}
                        value={editing_exp.role}
                        onChange={(e) =>
                          set_editing_exp({ ...editing_exp, role: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={label_cls}>Sort Order</label>
                      <input
                        type="number"
                        className={input_cls}
                        value={editing_exp.sort_order}
                        onChange={(e) =>
                          set_editing_exp({
                            ...editing_exp,
                            sort_order: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={label_cls}>Start Date</label>
                      <input
                        required
                        className={input_cls}
                        value={editing_exp.start_date}
                        onChange={(e) =>
                          set_editing_exp({ ...editing_exp, start_date: e.target.value })
                        }
                        placeholder="Feb 2026"
                      />
                    </div>
                    <div>
                      <label className={label_cls}>End Date / Duration</label>
                      <input
                        required
                        className={input_cls}
                        value={editing_exp.duration}
                        onChange={(e) =>
                          set_editing_exp({ ...editing_exp, duration: e.target.value })
                        }
                        placeholder="Present"
                      />
                    </div>
                    <div>
                      <label className={label_cls}>Location</label>
                      <input
                        className={input_cls}
                        value={editing_exp.location}
                        onChange={(e) =>
                          set_editing_exp({ ...editing_exp, location: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={label_cls}>Summary Description</label>
                    <textarea
                      rows={2}
                      className={input_cls}
                      value={editing_exp.description}
                      onChange={(e) =>
                        set_editing_exp({ ...editing_exp, description: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={label_cls}>
                      Impact Highlights (one bullet per line)
                    </label>
                    <textarea
                      rows={3}
                      className={input_cls}
                      value={editing_exp.highlights.join("\n")}
                      onChange={(e) =>
                        set_editing_exp({
                          ...editing_exp,
                          highlights: split_lines(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Technologies (comma separated)</label>
                    <input
                      className={input_cls}
                      value={editing_exp.technologies.join(", ")}
                      onChange={(e) =>
                        set_editing_exp({
                          ...editing_exp,
                          technologies: split_csv(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => set_editing_exp(null)}
                      className="rounded-full border border-white/15 px-5 py-2 text-xs text-white/80 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#89AACC] to-[#4E85BF] px-6 py-2 text-xs font-medium text-white cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Role
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#89AACC]">
                        #{exp.sort_order} • {exp.start_date} — {exp.duration}
                      </span>
                      <h3 className="text-base font-semibold mt-0.5">
                        {exp.role}{" "}
                        <span className="text-[#888] font-normal">@ {exp.company}</span>
                      </h3>
                      <p className="text-xs text-[#999] mt-1">{exp.description}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => set_editing_exp(exp)}
                        className="text-xs text-[#89AACC] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          handle_delete_row(
                            "portfolio_experiences",
                            exp.id,
                            `${exp.role} at ${exp.company}`
                          )
                        }
                        className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Education Block */}
            <div className="space-y-4 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-display italic flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#89AACC]" /> Education &amp;
                  Certifications
                </h2>
                <button
                  onClick={() =>
                    set_editing_edu({
                      id: "",
                      sort_order: education_list.length + 1,
                      institution: "",
                      degree: "",
                      duration: "",
                      description: "",
                      is_visible: true,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white hover:bg-white/5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Education
                </button>
              </div>

              {editing_edu && (
                <form
                  onSubmit={handle_save_education}
                  className="rounded-3xl border border-[#89AACC]/30 bg-white/[0.03] p-6 space-y-4"
                >
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className={label_cls}>Institution</label>
                      <input
                        required
                        className={input_cls}
                        value={editing_edu.institution}
                        onChange={(e) =>
                          set_editing_edu({ ...editing_edu, institution: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={label_cls}>Degree</label>
                      <input
                        required
                        className={input_cls}
                        value={editing_edu.degree}
                        onChange={(e) =>
                          set_editing_edu({ ...editing_edu, degree: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={label_cls}>Duration</label>
                      <input
                        required
                        className={input_cls}
                        value={editing_edu.duration}
                        onChange={(e) =>
                          set_editing_edu({ ...editing_edu, duration: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={label_cls}>Certifications / Details</label>
                    <textarea
                      rows={2}
                      className={input_cls}
                      value={editing_edu.description}
                      onChange={(e) =>
                        set_editing_edu({ ...editing_edu, description: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => set_editing_edu(null)}
                      className="rounded-full border border-white/15 px-4 py-2 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-[#4E85BF] px-5 py-2 text-xs font-medium text-white cursor-pointer"
                    >
                      Save Education
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {education_list.map((edu) => (
                  <div
                    key={edu.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-sm font-semibold">{edu.degree}</h3>
                      <p className="text-xs text-[#999]">
                        {edu.institution} • {edu.duration}
                      </p>
                      {edu.description && (
                        <p className="text-xs text-[#777] mt-1">{edu.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => set_editing_edu(edu)}
                        className="text-xs text-[#89AACC] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          handle_delete_row("portfolio_education", edu.id, edu.degree)
                        }
                        className="text-xs text-red-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: SKILLS */}
        {/* ================================================================ */}
        {active_tab === "skills" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-display italic">Skills &amp; Tech Stack</h2>
                <p className="text-xs text-[#888]">
                  Powers both your classic Orbit and the new filterable Skills section.
                </p>
              </div>
              <button
                onClick={() =>
                  set_editing_skill({
                    id: "",
                    sort_order: skills.length + 1,
                    name: "",
                    category: "Frontend",
                    ring: 0,
                    icon_url: "",
                    invert_icon: false,
                    is_visible: true,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Skill
              </button>
            </div>

            {editing_skill && (
              <form
                onSubmit={handle_save_skill}
                className="rounded-3xl border border-[#89AACC]/30 bg-white/[0.03] p-6 space-y-4"
              >
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <label className={label_cls}>Skill Name</label>
                    <input
                      required
                      className={input_cls}
                      value={editing_skill.name}
                      onChange={(e) =>
                        set_editing_skill({ ...editing_skill, name: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Category</label>
                    <select
                      className={input_cls}
                      value={editing_skill.category}
                      onChange={(e) =>
                        set_editing_skill({ ...editing_skill, category: e.target.value })
                      }
                    >
                      {SKILL_CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#111]">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={label_cls}>Orbit Ring</label>
                    <select
                      className={input_cls}
                      value={editing_skill.ring}
                      onChange={(e) =>
                        set_editing_skill({
                          ...editing_skill,
                          ring: Number(e.target.value) as 0 | 1 | 2,
                        })
                      }
                    >
                      <option value={0} className="bg-[#111]">
                        0 — Inner (Core)
                      </option>
                      <option value={1} className="bg-[#111]">
                        1 — Middle (Infra / DB)
                      </option>
                      <option value={2} className="bg-[#111]">
                        2 — Outer (AI / Tools)
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className={label_cls}>Sort Order</label>
                    <input
                      type="number"
                      className={input_cls}
                      value={editing_skill.sort_order}
                      onChange={(e) =>
                        set_editing_skill({
                          ...editing_skill,
                          sort_order: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-[1fr_auto] gap-4 items-end">
                  <div>
                    <label className={label_cls}>Icon SVG URL (Devicon / SimpleIcons)</label>
                    <input
                      className={input_cls}
                      value={editing_skill.icon_url}
                      onChange={(e) =>
                        set_editing_skill({ ...editing_skill, icon_url: e.target.value })
                      }
                      placeholder="https://cdn.jsdelivr.net/gh/devicons/devicon/..."
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-white/80 pb-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing_skill.invert_icon}
                      onChange={(e) =>
                        set_editing_skill({
                          ...editing_skill,
                          invert_icon: e.target.checked,
                        })
                      }
                    />
                    Invert dark icon
                  </label>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => set_editing_skill(null)}
                    className="rounded-full border border-white/15 px-4 py-2 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#4E85BF] px-5 py-2 text-xs font-medium text-white cursor-pointer"
                  >
                    Save Skill
                  </button>
                </div>
              </form>
            )}

            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {skills.map((skill) => (
                <div
                  key={skill.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                      {skill.icon_url ? (
                        <img
                          src={skill.icon_url}
                          alt={skill.name}
                          className={`w-5 h-5 ${
                            skill.invert_icon ? "invert brightness-200" : ""
                          }`}
                        />
                      ) : (
                        <Cpu className="w-4 h-4 text-[#89AACC]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{skill.name}</p>
                      <p className="text-[10px] text-[#888] truncate">
                        {skill.category} • Ring {skill.ring}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => set_editing_skill(skill)}
                      className="text-xs text-[#89AACC] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        handle_delete_row("portfolio_skills", skill.id, skill.name)
                      }
                      className="text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 5: SOCIAL & CONTACT LINKS */}
        {/* ================================================================ */}
        {active_tab === "socials" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-display italic">Social &amp; Contact Links</h2>
                <p className="text-xs text-[#888]">
                  Manage every link displayed in the Social Dock, Footer, and Contact sections.
                </p>
              </div>
              <button
                onClick={() =>
                  set_editing_social({
                    id: "",
                    sort_order: socials.length + 1,
                    name: "",
                    platform: "github",
                    href: "",
                    action: "link",
                    is_visible: true,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Link
              </button>
            </div>

            {editing_social && (
              <form
                onSubmit={handle_save_social}
                className="rounded-3xl border border-[#89AACC]/30 bg-white/[0.03] p-6 space-y-4"
              >
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <label className={label_cls}>Label</label>
                    <input
                      required
                      className={input_cls}
                      value={editing_social.name}
                      onChange={(e) =>
                        set_editing_social({ ...editing_social, name: e.target.value })
                      }
                      placeholder="GitHub"
                    />
                  </div>
                  <div>
                    <label className={label_cls}>Platform Icon</label>
                    <select
                      className={input_cls}
                      value={editing_social.platform}
                      onChange={(e) =>
                        set_editing_social({
                          ...editing_social,
                          platform: e.target.value,
                        })
                      }
                    >
                      {SOCIAL_PLATFORMS.map((p) => (
                        <option key={p} value={p} className="bg-[#111]">
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={label_cls}>Action</label>
                    <select
                      className={input_cls}
                      value={editing_social.action}
                      onChange={(e) =>
                        set_editing_social({
                          ...editing_social,
                          action: e.target.value as "link" | "copy",
                        })
                      }
                    >
                      <option value="link" className="bg-[#111]">
                        Open Link
                      </option>
                      <option value="copy" className="bg-[#111]">
                        Copy to Clipboard
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className={label_cls}>Sort Order</label>
                    <input
                      type="number"
                      className={input_cls}
                      value={editing_social.sort_order}
                      onChange={(e) =>
                        set_editing_social({
                          ...editing_social,
                          sort_order: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className={label_cls}>URL or Value to Copy</label>
                  <input
                    required
                    className={input_cls}
                    value={editing_social.href}
                    onChange={(e) =>
                      set_editing_social({ ...editing_social, href: e.target.value })
                    }
                    placeholder="https://github.com/MohitKumawat4"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => set_editing_social(null)}
                    className="rounded-full border border-white/15 px-4 py-2 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#4E85BF] px-5 py-2 text-xs font-medium text-white cursor-pointer"
                  >
                    Save Link
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {socials.map((soc) => (
                <div
                  key={soc.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{soc.name}</span>
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-[#89AACC]">
                        {soc.platform} • {soc.action}
                      </span>
                    </div>
                    <p className="text-xs text-[#888] truncate mt-0.5">{soc.href}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => set_editing_social(soc)}
                      className="text-xs text-[#89AACC] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        handle_delete_row("portfolio_socials", soc.id, soc.name)
                      }
                      className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
