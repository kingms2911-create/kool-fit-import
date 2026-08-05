import { createFileRoute } from "@tanstack/react-router";
import { AppShell, GlassCard } from "@/components/fitpulse/AppShell";
import { useStore, isMembershipExpired } from "@/lib/fitpulse-store";

export const Route = createFileRoute("/super-admin")({
  head: () => ({
    meta: [
      { title: "Super Admin — Kool Fit AI" },
      {
        name: "description",
        content: "Platform-wide view of every gym tenant, staff and member on Kool Fit AI.",
      },
      { property: "og:title", content: "Super Admin — Kool Fit AI" },
      { property: "og:description", content: "Manage all gym tenants across the Kool Fit AI platform." },
    ],
  }),
  component: SuperAdmin,
});

function SuperAdmin() {
  const { state } = useStore();

  const members = state.users.filter((u) => u.role === "member");
  const activeMembers = members.filter((m) => !isMembershipExpired(m));
  const platformRevenue = members.reduce((sum, m) => sum + (m.subscription?.amount ?? 0), 0);
  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  return (
    <AppShell role="super_admin" title="Platform tenants" subtitle="Every gym running on Kool Fit AI">
      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Total gyms onboarded</p>
          <p className="mt-2 text-3xl font-semibold">{state.gyms.length}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Total active members</p>
          <p className="mt-2 text-3xl font-semibold">{activeMembers.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {members.length - activeMembers.length} expired · {state.users.length} accounts
          </p>
        </GlassCard>
        <GlassCard>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Total platform revenue</p>
          <p className="mt-2 text-3xl font-semibold">{inr(platformRevenue)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{state.requests.length} plan requests</p>
        </GlassCard>
      </div>


      <GlassCard className="mt-6">
        <h2 className="text-lg font-semibold">Gym tenants</h2>
        <div className="mt-4 space-y-3">
          {state.gyms.map((g) => (
            <div
              key={g.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 bg-white/[0.03] p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{g.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  /{g.slug} · code {g.code}
                </p>
              </div>
              <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                {g.plan}
              </span>
              <span className="text-sm text-muted-foreground">
                {state.users.filter((u) => u.gymId === g.id && u.role === "member").length} members
              </span>
            </div>
          ))}
        </div>
      </GlassCard>
    </AppShell>
  );
}
