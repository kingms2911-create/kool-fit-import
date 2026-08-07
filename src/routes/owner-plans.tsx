import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";
import { AppShell, GlassCard } from "@/components/fitpulse/AppShell";
import { OwnerTabs } from "@/components/fitpulse/Tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore, type PlanExercise, type PlanMeal } from "@/lib/fitpulse-store";

export const Route = createFileRoute("/owner-plans")({
  head: () => ({
    meta: [
      { title: "AI Plan Generator — Kool Fit AI" },
      {
        name: "description",
        content:
          "Generate, customise and assign AI workout and diet routines to any member of your gym in seconds.",
      },
      { property: "og:title", content: "AI Plan Generator — Kool Fit AI" },
      { property: "og:description", content: "Build and assign member workout and diet plans." },
    ],
  }),
  component: OwnerPlans,
});

type Goal = "fat_loss" | "muscle_gain" | "strength" | "general";

const templates: Record<Goal, { label: string; workout: PlanExercise[]; diet: PlanMeal[] }> = {
  fat_loss: {
    label: "Fat loss — calorie deficit + conditioning",
    workout: [
      { name: "Treadmill Incline Walk", sets: "20 min", notes: "Zone 2, incline 8%" },
      { name: "Goblet Squat", sets: "4 × 12", notes: "60s rest" },
      { name: "Dumbbell Row", sets: "4 × 12", notes: "Controlled tempo" },
      { name: "Kettlebell Swing", sets: "5 × 15", notes: "Explosive hips" },
      { name: "Plank Hold", sets: "3 × 45s", notes: "Brace core" },
    ],
    diet: [
      { time: "08:00", meal: "Egg whites + oats", macros: "380 kcal · 32P/44C/6F" },
      { time: "13:00", meal: "Grilled chicken salad", macros: "460 kcal · 45P/28C/14F" },
      { time: "17:00", meal: "Greek yoghurt + berries", macros: "210 kcal · 20P/18C/5F" },
      { time: "20:30", meal: "Fish + sautéed veggies", macros: "430 kcal · 40P/22C/16F" },
    ],
  },
  muscle_gain: {
    label: "Muscle gain — hypertrophy block",
    workout: [
      { name: "Barbell Bench Press", sets: "4 × 8", notes: "90s rest, RPE 8" },
      { name: "Incline Dumbbell Press", sets: "3 × 10", notes: "Slow eccentric" },
      { name: "Barbell Row", sets: "4 × 10", notes: "Strict form" },
      { name: "Romanian Deadlift", sets: "3 × 10", notes: "Hamstring stretch" },
      { name: "Cable Fly", sets: "3 × 15", notes: "Squeeze at midline" },
    ],
    diet: [
      { time: "07:30", meal: "Oats, whey, banana", macros: "560 kcal · 40P/78C/9F" },
      { time: "12:30", meal: "Rice, chicken, dal", macros: "720 kcal · 52P/86C/16F" },
      { time: "16:30", meal: "Peanut butter toast + milk", macros: "420 kcal · 22P/44C/18F" },
      { time: "20:30", meal: "Paneer, roti, salad", macros: "620 kcal · 38P/58C/24F" },
    ],
  },
  strength: {
    label: "Strength — heavy compound focus",
    workout: [
      { name: "Back Squat", sets: "5 × 5", notes: "3 min rest, 80% 1RM" },
      { name: "Deadlift", sets: "3 × 3", notes: "Reset every rep" },
      { name: "Overhead Press", sets: "5 × 5", notes: "Tight core" },
      { name: "Weighted Pull-up", sets: "4 × 6", notes: "Add 5 kg weekly" },
    ],
    diet: [
      { time: "08:00", meal: "Eggs, toast, avocado", macros: "620 kcal · 34P/48C/30F" },
      { time: "13:00", meal: "Beef/soy bowl + rice", macros: "780 kcal · 55P/82C/22F" },
      { time: "20:00", meal: "Salmon, potato, greens", macros: "660 kcal · 46P/54C/26F" },
    ],
  },
  general: {
    label: "General fitness — balanced routine",
    workout: [
      { name: "Full Body Circuit", sets: "3 rounds", notes: "Squat, push-up, row, plank" },
      { name: "Cycling", sets: "15 min", notes: "Moderate pace" },
      { name: "Mobility Flow", sets: "10 min", notes: "Hips + shoulders" },
    ],
    diet: [
      { time: "08:00", meal: "Poha + sprouts", macros: "400 kcal · 18P/58C/10F" },
      { time: "13:00", meal: "Roti, sabzi, curd", macros: "520 kcal · 24P/62C/16F" },
      { time: "20:00", meal: "Soup + grilled protein", macros: "440 kcal · 36P/28C/16F" },
    ],
  },
};

function OwnerPlans() {
  const { state, currentUser, assignPlan } = useStore();
  const members = state.users.filter((u) => u.role === "member" && u.gymId === currentUser?.gymId);
  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  const [goal, setGoal] = useState<Goal>("muscle_gain");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState("");

  const template = templates[goal];

  return (
    <AppShell
      role="gym_owner"
      title="AI plan generator"
      subtitle="Create, customise and assign workout & diet routines"
      nav={<OwnerTabs />}
    >
      <GlassCard>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="member">Member</Label>
            <select
              id="member"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white/5 px-3 text-sm outline-none"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id} className="bg-background">
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal">Goal</Label>
            <select
              id="goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value as Goal)}
              className="h-9 w-full rounded-md border border-input bg-white/5 px-3 text-sm outline-none"
            >
              {(Object.keys(templates) as Goal[]).map((g) => (
                <option key={g} value={g} className="bg-background">
                  {templates[g].label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Custom note</Label>
            <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. knee-friendly" />
          </div>
        </div>

        <Button
          className="mt-4"
          disabled={!memberId}
          onClick={() => {
            const member = members.find((m) => m.id === memberId);
            assignPlan(memberId, {
              goal: note.trim() ? `${template.label} · ${note.trim()}` : template.label,
              workout: template.workout,
              diet: template.diet,
            });
            setSaved(`Plan assigned to ${member?.name ?? "member"}.`);
          }}
        >
          <Wand2 className="size-4" /> Generate & assign plan
        </Button>
        {saved ? <p className="mt-3 text-sm text-primary">{saved}</p> : null}
      </GlassCard>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="text-lg font-semibold">Workout preview</h2>
          <div className="mt-3 space-y-2">
            {template.workout.map((w) => (
              <div key={w.name} className="rounded-xl border border-border/60 bg-white/[0.03] p-3">
                <p className="text-sm font-medium">{w.name}</p>
                <p className="text-xs text-muted-foreground">
                  {w.sets} · {w.notes}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard>
          <h2 className="text-lg font-semibold">Diet preview</h2>
          <div className="mt-3 space-y-2">
            {template.diet.map((d) => (
              <div key={d.time} className="rounded-xl border border-border/60 bg-white/[0.03] p-3">
                <p className="text-sm font-medium">
                  {d.time} · {d.meal}
                </p>
                <p className="text-xs text-muted-foreground">{d.macros}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="mt-6">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <h2 className="text-lg font-semibold">Assigned plans</h2>
        </div>
        <div className="mt-3 space-y-2">
          {members.filter((m) => m.assignedPlan).length === 0 ? (
            <p className="rounded-xl border border-border/60 bg-white/[0.03] p-3 text-sm text-muted-foreground">
              No plans assigned yet.
            </p>
          ) : (
            members
              .filter((m) => m.assignedPlan)
              .map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 bg-white/[0.03] p-3 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate font-medium">{m.name}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                    {m.assignedPlan?.goal}
                  </span>
                </div>
              ))
          )}
        </div>
      </GlassCard>
    </AppShell>
  );
}
