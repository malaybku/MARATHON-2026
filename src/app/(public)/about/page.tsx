import type { Metadata } from "next";
import { About } from "@/components/landing/about";
import { getActiveEvent, getEventSettingsMap } from "@/lib/services/event";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Marathon",
  description:
    "About MARATHON-2026 by BANKURA MORNING WALKERS GROUP — a celebration of Bankura's land, nature and human spirit.",
};

export default async function AboutPage() {
  const event = await getActiveEvent();
  const settings = event ? await getEventSettingsMap(event.id) : {};
  const aboutText =
    typeof settings.about_bengali === "string"
      ? settings.about_bengali
      : event?.description ?? "";

  return (
    <div className="pt-16">
      <section className="hero-gradient py-16 text-center">
        <h1 className="font-display text-4xl font-bold text-white">About MARATHON-2026</h1>
        <p className="mt-3 text-white/70">Run for Fitness. Run for Unity. Run for Bankura.</p>
      </section>
      <About aboutText={aboutText} />
      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <div className="grid gap-6 rounded-2xl border border-brand-navy/10 bg-white p-8 shadow-sm sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-navy/50">Organizer</p>
            <p className="mt-1 font-semibold">BANKURA MORNING WALKERS GROUP</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-navy/50">Location</p>
            <p className="mt-1 font-semibold">Bankura, West Bengal, India</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-navy/50">Starting Point</p>
            <p className="mt-1 font-semibold">{event?.starting_point ?? "Bankura Zilla Parishad Auditorium"}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
