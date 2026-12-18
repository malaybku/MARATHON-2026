import Link from "next/link";
import { Hero } from "@/components/landing/hero";
import { Countdown } from "@/components/landing/countdown";
import { About } from "@/components/landing/about";
import { getActiveEvent, getEventSettingsMap, getRouteData } from "@/lib/services/event";
import { Button } from "@/components/ui/button";
import { formatDistance } from "@/lib/utils";
import { RouteMapSection } from "@/components/route-map/route-map-section";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const event = await getActiveEvent();
  const [settings, route] = await Promise.all([
    event ? getEventSettingsMap(event.id) : Promise.resolve({} as Record<string, unknown>),
    event ? getRouteData(event.id) : Promise.resolve({ locations: [], path: null }),
  ]);

  const aboutText =
    typeof settings.about_bengali === "string"
      ? settings.about_bengali
      : event?.description ??
        "ব্যাংকুরার মাটি, প্রকৃতি ও মানুষের প্রাণশক্তিকে একসূত্রে বাঁধতে BANKURA MORNING WALKERS GROUP-এর উদ্যোগে আয়োজিত হচ্ছে MARATHON-2026।";
  const categories = Array.isArray(settings.race_categories)
    ? (settings.race_categories as string[])
    : [];

  const path = route.path
    ? ((route.path.geometry?.[0] ?? []) as [number, number][]).map(
        ([lng, lat]) => [lat, lng] as [number, number]
      )
    : [];

  return (
    <>
      <Hero
        eventName={event?.event_name ?? "MARATHON-2026"}
        organizer="BANKURA MORNING WALKERS GROUP"
        eventDate={event?.event_date ?? null}
        reportingTime={event?.reporting_time ?? null}
        startingPoint={event?.starting_point ?? null}
        categories={categories}
      />

      <section className="bg-brand-navy py-14">
        <Countdown eventDate={event?.event_date ?? null} />
        {event?.event_date && (
          <p className="mt-6 text-center text-sm text-white/60">
            Race day —{" "}
            {new Date(event.event_date + "T00:00:00+05:30").toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        )}
      </section>

      <About aboutText={aboutText} />

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold sm:text-4xl">Official Route</h2>
              <p className="mt-2 text-brand-navy/60">
                Bankura Zilla Parishad Auditorium → Bhairobthan → Lokepur → Rajagram Bridge →
                Puabagan → Dhaldanga → Keranibandh → Lakhatora → Satighat → Junbedia →
                back to the Auditorium (return via Pratapbagan Main Road).
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-bold text-brand-blue">
                {formatDistance(route.path?.distance_meters ?? null)}
              </p>
              <Link href="/route" className="text-sm font-medium text-brand-red hover:underline">
                Open full route map →
              </Link>
            </div>
          </div>
          <div className="mt-8">
            <RouteMapSection
              locations={route.locations}
              path={path}
              distanceMeters={route.path?.distance_meters ?? null}
              isVerified={route.path?.is_verified ?? false}
            />
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-brand-red to-brand-blue py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Ready to run Bankura?
          </h2>
          <p className="max-w-xl text-white/85">
            Register online in minutes, or download the official Bengali form, fill it,
            sign it and upload the scanned copy.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/registration">
              <Button size="lg" variant="outline" className="border-white bg-white text-brand-red hover:bg-white/90">
                REGISTER NOW
              </Button>
            </Link>
            <a href="/forms/MARATHON-2026-Registration-Form-Bengali.docx" download>
              <Button size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10">
                DOWNLOAD REGISTRATION FORM
              </Button>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
