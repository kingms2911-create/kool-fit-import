import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Flame,
  Sparkles,
  CheckCircle2,
  Circle,
  CalendarClock,
  Building2,
  Phone,
  MessageCircle,
  MapPin,
} from "lucide-react";
import { AppShell, GlassCard } from "@/components/fitpulse/AppShell";
import { MemberTabs } from "@/components/fitpulse/Tabs";
import { Button } from "@/components/ui/button";
import {
  useStore,
  budgetLabel,
  dietGoalLabel,
  foodPreferenceLabel,
  DEFAULT_DIET_PREFS,
  type DietPrefs,
  type ChecklistItem,
} from "@/lib/fitpulse-store";
import { telHref, waHref } from "@/lib/contact";

export const Route = createFileRoute("/member-portal")({
  head: () => ({
    meta: [
      { title: "Member Portal — Kool Fit AI" },
      {
        name: "description",
        content:
          "Track your attendance streak, tick off today's workout and diet checklist, request renewals and reach your trainer instantly.",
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
  const { state, currentUser, currentGym, toggleChecklist, requestPlan, requestRenewal, setCalorieTarget, logFood, removeFoodLog } =
    useStore();
  const [goal, setGoal] = useState("");
  const [prefs, setPrefs] = useState<DietPrefs>({
    ...DEFAULT_DIET_PREFS,
    calorieTarget: currentUser?.calorieTarget ?? DEFAULT_DIET_PREFS.calorieTarget,
  });
  const [sent, setSent] = useState(false);

  const guest = state.guest;
  const myRequests = state.requests.filter((r) => r.memberId === currentUser?.id);
  const trainer = state.users.find((u) => u.id === currentUser?.trainerId);
  const owner = state.users.find((u) => u.role === "gym_owner" && u.gymId === currentUser?.gymId);
  const ownerPhone = currentGym?.ownerPhone ?? owner?.phone;
  const ownerWa = currentGym?.ownerWhatsapp ?? ownerPhone;
  const trainerPhone = currentGym?.trainerPhone ?? trainer?.phone;
  const trainerWa = currentGym?.trainerWhatsapp ?? trainerPhone;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    currentGym?.address ?? currentGym?.name ?? "gym near me",
  )}`;


  return (
    <AppShell
      role="member"
      title="Today's session"
      subtitle={`Coached by ${trainer?.name ?? "your gym"}`}
      nav={<MemberTabs />}
    >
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
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Food preference">
              <Select
                value={prefs.foodPreference}
                onChange={(v) => setPrefs({ ...prefs, foodPreference: v as DietPrefs["foodPreference"] })}
                options={Object.entries(foodPreferenceLabel)}
              />
            </Field>
            <Field label="Primary goal">
              <Select
                value={prefs.goal}
                onChange={(v) => setPrefs({ ...prefs, goal: v as DietPrefs["goal"] })}
                options={Object.entries(dietGoalLabel)}
              />
            </Field>
            <Field label="Budget tier">
              <Select
                value={prefs.budget}
                onChange={(v) => setPrefs({ ...prefs, budget: v as DietPrefs["budget"] })}
                options={Object.entries(budgetLabel)}
              />
            </Field>
            <Field label="Meals per day">
              <Select
                value={String(prefs.mealsPerDay)}
                onChange={(v) => setPrefs({ ...prefs, mealsPerDay: Number(v) })}
                options={[2, 3, 4, 5, 6].map((n) => [String(n), `${n} meals`] as [string, string])}
              />
            </Field>
            <Field label="Daily calorie target (kcal)">
              <input
                type="number"
                min={1200}
                max={4000}
                step={50}
                value={prefs.calorieTarget}
                onChange={(e) => setPrefs({ ...prefs, calorieTarget: Number(e.target.value) })}
                className="h-9 w-full rounded-md border border-input bg-white/5 px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </Field>

            <Field label="Favourite / must-include foods">
              <input
                value={prefs.favouriteFoods}
                onChange={(e) => setPrefs({ ...prefs, favouriteFoods: e.target.value })}
                placeholder="Paneer, eggs, oats, soya…"
                className="h-9 w-full rounded-md border border-input bg-white/5 px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
              />
            </Field>
            <Field label="Restrictions / allergies">
              <input
                value={prefs.restrictions}
                onChange={(e) => setPrefs({ ...prefs, restrictions: e.target.value })}
                placeholder="Lactose, nuts, gluten…"
                className="h-9 w-full rounded-md border border-input bg-white/5 px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
              />
            </Field>
          </div>

          <Button
            className="mt-4"
            disabled={guest}
            onClick={() => {
              requestPlan(goal.trim() || "General fitness — trainer's pick", prefs);
              setGoal("");
              setSent(true);
            }}
          >
            <Sparkles className="size-4" /> Request New Plan
          </Button>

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
            <Link to="/checkout">Renew online</Link>
          </Button>
          <Button
            variant="outline"
            className="border-chart-3/50 bg-chart-3/10 text-chart-3"
            disabled={guest || currentUser?.renewalPending}
            onClick={() => requestRenewal()}
          >
            <Building2 className="size-4" />
            {currentUser?.renewalPending ? "Pending Approval at Gym" : "Pay at Gym / Request Renewal"}
          </Button>
        </div>
        {currentUser?.renewalPending ? (
          <p className="mt-3 rounded-xl border border-chart-3/40 bg-chart-3/[0.06] p-3 text-xs text-chart-3">
            Renewal requested — pay at the front desk and the owner will mark it active.
          </p>
        ) : null}
      </GlassCard>

      <CalorieTracker
        target={currentUser?.calorieTarget ?? prefs.calorieTarget}
        log={currentUser?.foodLog ?? []}
        disabled={guest}
        onTarget={(v) => {
          setCalorieTarget(v);
          setPrefs((p) => ({ ...p, calorieTarget: v }));
        }}
        onLog={logFood}
        onRemove={removeFoodLog}
      />



      <GlassCard className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">Gym info & quick actions</h2>
            <p className="text-xs text-muted-foreground">
              {currentGym?.timings ?? "Timings not set"} · {currentGym?.address ?? "Address not added"}
            </p>
          </div>
          <Button asChild variant="outline" className="border-border/70 bg-white/5">
            <a href={mapsUrl} target="_blank" rel="noreferrer">
              <MapPin className="size-4" /> Navigate to Gym
            </a>
          </Button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Quick icon={<Phone className="size-4" />} label="Call Owner" href={telHref(ownerPhone)} />
          <Quick icon={<MessageCircle className="size-4" />} label="WhatsApp Owner" href={waHref(ownerWa)} />
          <Quick icon={<Phone className="size-4" />} label="Call Trainer" href={telHref(trainerPhone)} />
          <Quick
            icon={<MessageCircle className="size-4" />}
            label="WhatsApp Trainer"
            href={waHref(trainerWa)}
          />
        </div>

      </GlassCard>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Checklist
          title="Today's target workout"
          kind="workout"
          items={state.workoutChecklist}
          onToggle={toggleChecklist}
          disabled={guest}
        />
        <Checklist
          title="Today's diet"
          kind="diet"
          items={state.dietChecklist}
          onToggle={toggleChecklist}
          disabled={guest}
        />
      </div>
    </AppShell>
  );
}

function Quick({ icon, label, href }: { icon: React.ReactNode; label: string; href: string }) {
  return (
    <Button asChild variant="outline" className="h-11 w-full border-border/70 bg-white/5 text-xs">
      <a href={href} target="_blank" rel="noreferrer">
        {icon} {label}
      </a>
    </Button>
  );
}

function Checklist({
  title,
  kind,
  items,
  onToggle,
  disabled,
}: {
  title: string;
  kind: "workout" | "diet";
  items: ChecklistItem[];
  onToggle: (kind: "workout" | "diet", id: string) => void;
  disabled?: boolean;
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
            disabled={disabled}
            onClick={() => onToggle(kind, i.id)}
            className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-white/[0.03] p-3 text-left transition-colors hover:bg-white/[0.06] disabled:opacity-60"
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full rounded-md border border-input bg-white/5 px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
    >
      {options.map(([v, l]) => (
        <option key={v} value={v} className="bg-card">
          {l}
        </option>
      ))}
    </select>
  );
}
