import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { kidEmail, kidPassword, normalizeUsername } from "@/lib/kid-auth";

export const createChild = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { name: string; username: string; pin: string; avatar: string }) => {
    const username = normalizeUsername(input.username);
    if (username.length < 3) throw new Error("Username needs at least 3 letters or numbers");
    if (!/^\d{4}$/.test(input.pin)) throw new Error("PIN must be 4 digits");
    const name = input.name.trim().slice(0, 40);
    if (!name) throw new Error("Please enter a name");
    return { name, username, pin: input.pin, avatar: input.avatar.slice(0, 8) || "🌙" };
  })
  .handler(async ({ data, context }) => {
    const { data: isParent } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "parent",
    });
    if (!isParent) throw new Error("Only parent accounts can add children");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: kidEmail(data.username),
      password: kidPassword(data.pin),
      email_confirm: true,
      user_metadata: { display_name: data.name },
    });
    if (error || !created.user) {
      throw new Error(error?.message.includes("already") ? "That username is taken" : (error?.message ?? "Could not create child"));
    }
    const id = created.user.id;
    await supabaseAdmin.from("profiles").update({ kid_username: data.username, avatar: data.avatar, display_name: data.name }).eq("id", id);
    await supabaseAdmin.from("user_roles").insert({ user_id: id, role: "kid" });
    await supabaseAdmin.from("parent_children").insert({ parent_id: context.userId, child_id: id });
    await supabaseAdmin.from("child_settings").insert({ child_id: id });
    return { id };
  });
