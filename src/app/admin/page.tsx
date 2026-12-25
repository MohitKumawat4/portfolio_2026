import type { Metadata } from "next";
import { get_portfolio_data } from "@/lib/portfolio-data";
import { create_supabase_server_client } from "@/lib/supabase/server";
import AdminDashboard from "./admin-dashboard";

// Admin dashboard always reads fresh auth and database state
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio Admin | Mohit Kumawat",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const is_configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const admin_email =
    process.env.NEXT_PUBLIC_ADMIN_EMAIL || "mohitkumawat23564@gmail.com";

  let initial_user_email: string | null = null;
  if (is_configured) {
    const supabase = await create_supabase_server_client();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      initial_user_email = user?.email ?? null;
    }
  }

  const initial_data = await get_portfolio_data({ include_hidden: true });

  return (
    <AdminDashboard
      initial_data={initial_data}
      initial_user_email={initial_user_email}
      admin_email={admin_email}
      is_configured={is_configured}
    />
  );
}
