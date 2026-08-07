import { createFileRoute } from "@tanstack/react-router";
import { Clock3, MapPin, Phone, MessageCircle } from "lucide-react";
import { AppShell, GlassCard } from "@/components/fitpulse/AppShell";
import { MemberTabs } from "@/components/fitpulse/Tabs";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/fitpulse-store";

export const Route = createFileRoute("/member-gym")({
  head: () => ({
    meta: [
      { title: "Gym info & contacts — Kool Fit AI" },
      {
        name: "description",
        content:
          "Gym timings, directions on Google Maps and one-tap call or WhatsApp to your gym owner and trainer.",
      },
      { property: "og:title", content: "Gym info & contacts — Kool Fit AI" },
      { property: "og:description", content: "Timings, directions and one-tap contact for your gym." },
    ],
  }),
  component: MemberGymPage,
});

export const telHref = (phone?: string) => `tel:${(phone ?? "").replace(/[^\d+]/g, "")}`;
export const waHref = (phone?: string, text = "Hi! I have a question about my membership.") =>
  `https://wa.me/${(phone ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

function MemberGymPage() {
  const { state, currentUser, currentGym } = useStore();
  const owner = state.users.find((u) => u.role === "gym_owner" && u.gymId === currentUser?.gymId);
  const trainer = state.users.find((u) => u.id === currentUser?.trainerId);
  const ownerPhone = currentGym?.ownerPhone ?? owner?.phone;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    currentGym?.address ?? currentGym?.name ?? "gym near me",
  )}`;

  return (
    <AppShell
      role="member"
      title="Gym info & contacts"
      subtitle={currentGym?.name ?? "Your gym"}
      nav={<MemberTabs />}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <GlassCard>
          <div className="flex items-center gap-2">
            <Clock3 className="size-4 text-primary" />
            <h2 className="text-lg font-semibold">Gym timings</h2>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {currentGym?.timings ?? "Timings not set by your gym yet."}
          </p>
          <p className="mt-3 text-sm">{currentGym?.address ?? "Address not added yet."}</p>
          <Button asChild className="mt-4 w-full">
            <a href={mapsUrl} target="_blank" rel="noreferrer">
              <MapPin className="size-4" /> Navigate to gym
            </a>
          </Button>
        </GlassCard>

        <GlassCard>
          <h2 className="text-lg font-semibold">Quick contact</h2>
          <p className="mt-1 text-xs text-muted-foreground">One tap to reach your owner or trainer.</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <ContactButton icon={<Phone className="size-4" />} label="Call Owner" href={telHref(ownerPhone)} />
            <ContactButton
              icon={<MessageCircle className="size-4" />}
              label="WhatsApp Owner"
              href={waHref(ownerPhone)}
            />
            <ContactButton icon={<Phone className="size-4" />} label="Call Trainer" href={telHref(trainer?.phone)} />
            <ContactButton
              icon={<MessageCircle className="size-4" />}
              label="WhatsApp Trainer"
              href={waHref(trainer?.phone)}
            />
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}

function ContactButton({ icon, label, href }: { icon: React.ReactNode; label: string; href: string }) {
  return (
    <Button asChild variant="outline" className="h-11 w-full border-border/70 bg-white/5 text-xs">
      <a href={href} target="_blank" rel="noreferrer">
        {icon} {label}
      </a>
    </Button>
  );
}
