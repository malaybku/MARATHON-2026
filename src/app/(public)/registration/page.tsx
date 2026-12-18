import type { Metadata } from "next";
import { RegistrationTabs } from "@/components/registration/registration-tabs";
import { getActiveEvent, getEventSettingsMap } from "@/lib/services/event";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Registration",
  description:
    "Register for MARATHON-2026 online, or download the official Bengali form, fill, sign, scan and upload it.",
};

export default async function RegistrationPage() {
  const event = await getActiveEvent();
  const settings = event ? await getEventSettingsMap(event.id) : {};

  const raceCategories = Array.isArray(settings.race_categories)
    ? (settings.race_categories as string[])
    : [];
  const tshirtSizes = Array.isArray(settings.tshirt_sizes)
    ? (settings.tshirt_sizes as string[])
    : ["XS", "S", "M", "L", "XL", "XXL"];

  return (
    <div className="pt-16">
      <section className="hero-gradient py-14 text-center">
        <h1 className="font-display text-4xl font-bold text-white">Registration</h1>
        <p className="mt-3 text-white/70">
          {event?.event_name ?? "MARATHON-2026"} · BANKURA MORNING WALKERS GROUP
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          <a href="/forms/MARATHON-2026-Registration-Form-Bengali.docx" download>
            <span className="inline-flex h-10 items-center rounded-lg bg-brand-green px-5 text-sm font-semibold text-white shadow hover:bg-brand-green/90">
              ⬇ Download DOCX Form
            </span>
          </a>
          <a href="/api/forms/registration/pdf" target="_blank" rel="noopener">
            <span className="inline-flex h-10 items-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white shadow hover:bg-brand-blue/90">
              ⬇ Download PDF Form
            </span>
          </a>
        </div>

        <RegistrationTabs
          eventId={event?.id ?? ""}
          raceCategories={raceCategories}
          tshirtSizes={tshirtSizes}
          minimumAge={event?.minimum_age ?? null}
          registrationOpen={event?.registration_open ?? false}
          registrationFee={event?.registration_fee ?? null}
        />
      </section>
    </div>
  );
}
