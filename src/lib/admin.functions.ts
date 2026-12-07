import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const redeemAdminCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { code: string }) => ({ code: String(input.code ?? "").slice(0, 200) }))
  .handler(async ({ data, context }) => {
    const expected = process.env["ADMIN_CODE"];
    if (!expected || data.code.trim() !== expected.trim()) throw new Error("That code isn't right");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("admins").upsert({ user_id: context.userId });
    return { ok: true };
  });

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("is_admin");
    if (!isAdmin) throw new Error("Admins only");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 500 });
    const [{ data: profiles }, { data: roles }, { data: classes }, { count: attemptCount }, { count: taskCount }, { count: todayCount }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, display_name, avatar, kid_username"),
      supabaseAdmin.from("user_roles").select("user_id, role"),
      supabaseAdmin.from("classes").select("id"),
      supabaseAdmin.from("attempts").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("task_assignments").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("attempts").select("id", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - 864e5).toISOString()),
    ]);
    const users = (list?.users ?? []).map((u) => {
      const p = profiles?.find((x) => x.id === u.id);
      return {
        id: u.id,
        email: u.email?.endsWith("@kids.noorsteps.app") ? null : (u.email ?? null),
        name: p?.display_name ?? "",
        avatar: p?.avatar ?? "",
        username: p?.kid_username ?? null,
        role: roles?.find((r) => r.user_id === u.id)?.role ?? "none",
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at ?? null,
      };
    });
    return { users, classCount: classes?.length ?? 0, attemptCount: attemptCount ?? 0, taskCount: taskCount ?? 0, todayCount: todayCount ?? 0 };
  });
