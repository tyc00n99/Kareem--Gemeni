import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Role = "kid" | "parent" | "teacher";

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const user = u.user;
      if (!user) return null;
      const [{ data: roles }, { data: profile }, { data: admin }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user.id),
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle(),
      ]);
      return {
        id: user.id,
        email: user.email,
        role: (roles?.[0]?.role ?? null) as Role | null,
        isAdmin: !!admin,
        profile,
      };
    },
  });
}
