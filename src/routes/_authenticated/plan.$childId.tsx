import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { GrownUpShell } from "@/components/GrownUpShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMe } from "@/hooks/use-me";
import { ExtraLevels } from "@/components/plan/ExtraLevels";
import { ProfileForm, GoalsAndPathway, StepEditor, SkillTracking } from "@/components/plan/PlanSections";

export const Route = createFileRoute("/_authenticated/plan/$childId")({
  head: () => ({ meta: [{ title: "Learning plan — Kareem Learning Explorer" }, { name: "description", content: "Customize a child’s supports, sensory settings and learning goals." }, { property: "og:title", content: "Learning plan — Kareem Learning Explorer" }, { property: "og:description", content: "Customize a child’s supports, sensory settings and learning goals." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: PlanPage,
});

function PlanPage() {
  const { childId } = Route.useParams();
  const { data: me } = useMe();
  const { data: child } = useQuery({
    queryKey: ["profile", childId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", childId).maybeSingle()).data,
  });
  const { data: authorized } = useQuery({
    queryKey: ["child-editor", childId, me?.id],
    enabled: !!me && (me.role === "parent" || me.role === "teacher"),
    queryFn: async () => {
      const { data, error } = await supabase.rpc(me?.role === "teacher" ? "is_teacher_of" : "is_parent_of", { _child: childId });
      if (error) throw error;
      return data === true;
    },
  });
  const canEditProfile = authorized === true;
  return (
    <GrownUpShell>
      <Link to="/progress/$childId" params={{ childId }} className="text-sm text-primary">← Back to progress</Link>
      <div className="mt-3 flex items-center gap-4">
        <span className="text-5xl">{child?.avatar}</span>
        <div>
          <h1 className="text-3xl font-bold">{child?.display_name}'s learning plan</h1>
          <p className="text-muted-foreground">Individualized, ABA-informed settings. Follow your child's BCBA plan where you have one.</p>
        </div>
      </div>
      <Tabs defaultValue="tracking" className="mt-6">
        <TabsList className="flex h-auto flex-wrap">
          <TabsTrigger value="tracking">Progress & sessions</TabsTrigger>
          <TabsTrigger value="profile">Learning profile</TabsTrigger>
          <TabsTrigger value="goals">Goals & pathway</TabsTrigger>
          <TabsTrigger value="steps">Task steps</TabsTrigger>
          <TabsTrigger value="levels">More levels</TabsTrigger>
        </TabsList>
        <TabsContent value="tracking"><SkillTracking childId={childId} /></TabsContent>
        <TabsContent value="profile"><ProfileForm childId={childId} canEdit={canEditProfile} /></TabsContent>
        <TabsContent value="goals"><GoalsAndPathway childId={childId} canEdit={canEditProfile} /></TabsContent>
        <TabsContent value="steps"><StepEditor childId={childId} /></TabsContent>
        <TabsContent value="levels"><ExtraLevels childId={childId} /></TabsContent>
      </Tabs>
    </GrownUpShell>
  );
}
