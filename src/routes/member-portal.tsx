import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Flame, Sparkles, CheckCircle2, Circle, CalendarClock } from "lucide-react";
import { AppShell, GlassCard } from "@/components/fitpulse/AppShell";
import { Button } from "@/components/ui/button";
import { useStore, type ChecklistItem } from "@/lib/fitpulse-store";


export const Route = createFileRoute("/member-portal")({
  head: () => ({
    meta: [
      { title: "Member Portal — Kool Fit AI" },
      {
        name: "description",
        content:
          "Track your attendance streak, tick off today's workout and diet checklist, and request a new AI plan from your trainer.",
      },
      { property: "og:title", content: "Member Portal — Kool Fit AI" },
      {
        property: "og:description",
        content: "Your streak, today's routine and trainer-approved AI plans.",
      },
    ],
  }),
  component: MemberPortal,
});

function MemberPortal() {
  const { state, currentUser, toggleChecklist, requestPlan } = useStore();
  const [goal, setGoal] = useState("");
  const [sent, setSent] = useState(false);

  const myRequests = state.requests.filter((r) => r.memberId === currentUser?.id);
  const trainer = state.users.find((u) => u.id === currentUser?.trainerId);

  return (
    <AppShell role="member" title="Today's session" subtitle={`Coached by ${trainer?.name ?? "your gym"}`}>
      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="sm:col-span-1">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary glow-ring">
              <Flame className="size-5" />
            </span>
            <div>
              <p className="text-2xl font-semibold">{currentUser?.streak ?? 0} Days Streak 🔥</p>
              <p className="text-xs text-muted-foreground">
                {currentUser?.attendanceToday ? "Checked in today" : "Not checked in yet today"}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="sm:col-span-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Need a fresh AI plan?</p>
              <p className="text-xs text-muted-foreground">
                Requests go straight to {trainer?.name ?? "your trainer"}&apos;s approval queue.
              </p>
            </div>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Your goal, e.g. lean bulk"
              className="h-9 min-w-0 flex-1 rounded-md border border-input bg-white/5 px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
            />
            <Button
              onClick={() => {
                requestPlan(goal.trim() || "General fitness — trainer's pick");
                setGoal("");
                setSent(true);
              }}
            >
              <Sparkles className="size-4" /> Request New Plan
            </Button>
          </div>
          {sent ? <p className="mt-3 text-sm text-primary">Sent to your trainer for approval.</p> : null}
          {myRequests.length ? (
            <div className="mt-4 space-y-2">
              {myRequests.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-2 rounded-lg border border-border/60 bg-white/[0.03] px-3 py-2 text-xs"
                >
                  <span className="min-w-0 flex-1 truncate">{r.goal}</span>
                  <span className="capitalize text-primary">{r.status}</span>
                </div>
              ))}
            </div>
          ) : null}
        </GlassCard>
      </div>

      <GlassCard className="mt-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary">
            <CalendarClock className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{currentUser?.subscription?.plan ?? "No active plan"}</p>
            <p className="text-xs text-muted-foreground">
              {currentUser?.subscription?.expiryDate
                ? `Valid until ${new Date(currentUser.subscription.expiryDate).toLocaleDateString("en-IN")}`
                : "Pay online to activate your membership"}
            </p>
          </div>
          <Button asChild variant="outline" className="border-border/70 bg-white/5">
            <Link to="/checkout">Renew / change plan</Link>
          </Button>
        </div>
      </GlassCard>


      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Checklist title="Today's workout" kind="workout" items={state.workoutChecklist} onToggle={toggleChecklist} />
        <Checklist title="Today's diet" kind="diet" items={state.dietChecklist} onToggle={toggleChecklist} />
      </div>
    </AppShell>
  );
}

function Checklist({
  title,
  kind,
  items,
  onToggle,
}: {
  title: string;
  kind: "workout" | "diet";
  items: ChecklistItem[];
  onToggle: (kind: "workout" | "diet", id: string) => void;
}) {
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <GlassCard>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <span className="text-sm text-primary">{pct}%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-4 space-y-2">
        {items.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => onToggle(kind, i.id)}
            className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-white/[0.03] p-3 text-left transition-colors hover:bg-white/[0.06]"
          >
            {i.done ? (
              <CheckCircle2 className="size-5 shrink-0 text-primary" />
            ) : (
              <Circle className="size-5 shrink-0 text-muted-foreground" />
            )}
            <span className="min-w-0 flex-1">
              <span
                className={`block truncate text-sm font-medium ${i.done ? "text-muted-foreground line-through" : ""}`}
              >
                {i.label}
              </span>
              <span className="block truncate text-xs text-muted-foreground">{i.detail}</span>
            </span>
          </button>
        ))}
      </div>
    </GlassCard>
  );
}
