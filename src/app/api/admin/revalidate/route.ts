import { revalidatePath } from "next/cache";
import { create_supabase_server_client } from "@/lib/supabase/server";

/**
 * Revalidates public portfolio routes after authenticated admin edits.
 * Verifies both Supabase session and admin email before flushing cache.
 */
export async function POST() {
  try {
    const supabase = await create_supabase_server_client();
    if (!supabase) {
      return Response.json(
        { error: "Supabase is not configured" },
        { status: 500 }
      );
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin_email = (
      process.env.NEXT_PUBLIC_ADMIN_EMAIL || "mohitkumawat23564@gmail.com"
    ).toLowerCase();

    if ((user.email || "").toLowerCase() !== admin_email) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // Revalidate the public homepage and admin.
    revalidatePath("/");
    revalidatePath("/admin");

    return Response.json({ revalidated: true, timestamp: Date.now() });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Revalidation failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
