"use client";

import dynamic from "next/dynamic";
import { MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import type { MapLocation } from "./marathon-map";

const MarathonMap = dynamic(() => import("./marathon-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] items-center justify-center rounded-2xl border border-brand-navy/10 bg-white text-sm text-brand-navy/50">
      Loading route map…
    </div>
  ),
});

export function RouteMapSection({
  locations,
  path,
  distanceMeters,
  isVerified,
}: {
  locations: MapLocation[];
  path: [number, number][];
  distanceMeters: number | null;
  isVerified: boolean;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <MarathonMap
        locations={locations}
        path={path}
        distanceMeters={distanceMeters}
        isVerified={isVerified}
      />
      <aside className="rounded-2xl border border-brand-navy/10 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">Route Timeline</h3>
          {isVerified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
              <AlertCircle className="h-3.5 w-3.5" /> Provisional
            </span>
          )}
        </div>
        {!isVerified && (
          <p className="mt-2 text-xs text-brand-navy/55">
            Some waypoint coordinates are not yet field-verified. The route line follows
            real road geometry (OSRM) between confirmed anchors; remaining points are
            approximate and will be finalized by the organizers.
          </p>
        )}
        <ol className="mt-4 space-y-0">
          {locations.map((l, i) => (
            <li key={l.id} className="relative flex gap-3 pb-4 last:pb-0">
              {i < locations.length - 1 && (
                <span className="absolute left-[11px] top-6 h-full w-0.5 bg-brand-navy/10" aria-hidden />
              )}
              <span
                className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                  l.is_start ? "bg-brand-green" : l.is_finish ? "bg-brand-red" : "bg-brand-blue"
                }`}
              >
                {l.sequence_order}
              </span>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <MapPin className="h-3.5 w-3.5 text-brand-navy/40" />
                  {l.location_name}
                </p>
                {l.description && (
                  <p className="mt-0.5 text-xs text-brand-navy/55">{l.description}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
