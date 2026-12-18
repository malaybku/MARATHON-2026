"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateRouteLocation } from "@/lib/admin/actions";
import { Badge } from "@/components/ui/badge";
import type { RouteLocation } from "@/types/database";

export function RouteLocationEditor({ locations }: { locations: RouteLocation[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [rows, setRows] = useState(
    locations.map((l) => ({
      id: l.id,
      location_name: l.location_name,
      latitude: l.latitude !== null ? String(l.latitude) : "",
      longitude: l.longitude !== null ? String(l.longitude) : "",
      sequence_order: String(l.sequence_order),
      description: l.description ?? "",
      is_verified: l.is_verified,
    }))
  );

  const set = (id: string, key: string, value: string) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)));

  async function save(row: (typeof rows)[number]) {
    setBusy(row.id);
    await updateRouteLocation({
      id: row.id,
      locationName: row.location_name,
      latitude: row.latitude === "" ? null : Number(row.latitude),
      longitude: row.longitude === "" ? null : Number(row.longitude),
      sequenceOrder: Number(row.sequence_order) || 0,
      description: row.description || null,
    });
    router.refresh();
    setBusy(null);
  }

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white p-6 shadow-sm">
      <h2 className="font-display text-lg font-semibold">Route Locations</h2>
      <p className="mt-1 text-sm text-brand-navy/55">
        Correct coordinates once field-verified — the public map and timeline update instantly.
      </p>
      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={row.id} className="grid items-end gap-2 rounded-xl bg-brand-navy/[0.03] p-3 md:grid-cols-[64px_1.2fr_1fr_1fr_1.2fr_auto]">
            <Input value={row.sequence_order} onChange={(e) => set(row.id, "sequence_order", e.target.value)} aria-label="Sequence" className="h-9" />
            <Input value={row.location_name} onChange={(e) => set(row.id, "location_name", e.target.value)} aria-label="Location name" className="h-9" />
            <Input value={row.latitude} onChange={(e) => set(row.id, "latitude", e.target.value)} placeholder="Latitude" className="h-9" />
            <Input value={row.longitude} onChange={(e) => set(row.id, "longitude", e.target.value)} placeholder="Longitude" className="h-9" />
            <Input value={row.description} onChange={(e) => set(row.id, "description", e.target.value)} placeholder="Description" className="h-9" />
            <div className="flex items-center gap-2">
              <Badge variant={row.is_verified ? "verified" : "provisional"}>
                {row.is_verified ? "verified" : "provisional"}
              </Badge>
              <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => save(row)}>
                {busy === row.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
