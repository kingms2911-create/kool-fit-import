import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/fitpulse-store";

export const Route = createFileRoute("/join")({
  head: () => ({
    meta: [
      { title: "Join your gym with a code — Kool Fit AI" },
      {
        name: "description",
        content:
          "Members: enter your gym code to join Kool Fit AI and get AI workout and diet plans approved by your trainer.",
      },
      { property: "og:title", content: "Join your gym with a code — Kool Fit AI" },
      {
        property: "og:description",
        content: "Sign up as a member with your gym's code and start tracking your streak.",
      },
    ],
  }),
  component: JoinMember,
});

function JoinMember() {
  const { joinAsMember } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ code: "", name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <form
        className="glass w-full max-w-md rounded-3xl p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (form.password.length < 8) return setError("Password must be at least 8 characters");
          const res = joinAsMember(form);
          if (!res.ok) return setError(res.error ?? "Could not join gym");
          void navigate({ to: "/member-portal" });
        }}
      >
        <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary glow-ring">
          <KeyRound className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">Join as member</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Self sign-up — you pick your own password, so no reset is needed later. Try code{" "}
          <span className="font-medium text-primary">PULSE24</span>.
        </p>

        <div className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Gym code</Label>
            <Input id="code" value={form.code} onChange={set("code")} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Member name</Label>
            <Input id="name" value={form.name} onChange={set("name")} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={set("email")} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={set("phone")} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={form.password} onChange={set("password")} required />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="h-10 w-full">
            Join gym
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already a member?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
