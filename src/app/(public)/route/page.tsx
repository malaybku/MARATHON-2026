import type { Metadata } from "next";
import { RouteMapSection } from "@/components/route-map/route-map-section";
import { getActiveEvent, getRouteData } from "@/lib/services/event";
import { formatDistance } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Route Map",
  description:
    "Official interactive MARATHON-2026 route: Bankura Zilla Parishad Auditorium and surrounding locations, with live route animation.",
};

export default async function RoutePage() {
  const event = await getActiveEvent();
  const route = event ? await getRouteData(event.id) : { locations: [], path: null };
  const path = route.path
    ? ((route.path.geometry?.[0] ?? []) as [number, number][]).map(
        ([lng, lat]) => [lat, lng] as [number, number]
      )
    : [];

  return (
    <div className="pt-16">
      <section className="hero-gradient py-14 text-center">
        <h1 className="font-display text-4xl font-bold text-white">Marathon Route</h1>
        <p className="mt-3 text-white/70">
          {event?.starting_point ?? "Bankura Zilla Parishad Auditorium"} ·{" "}
          {formatDistance(route.path?.distance_meters ?? null)}
          {route.path && !route.path.is_verified ? " (provisional)" : ""}
        </p>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <RouteMapSection
          locations={route.locations}
          path={path}
          distanceMeters={route.path?.distance_meters ?? null}
          isVerified={route.path?.is_verified ?? false}
        />
      </section>
    </div>
  );
}
