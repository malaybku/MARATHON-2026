import { createAdminClient } from "@/lib/supabase/admin";
import type { EventRow, RouteLocation, RoutePath } from "@/types/database";

export const DEFAULT_EVENT_ID = "00000000-0000-0000-0000-0000000000a1";

export async function getActiveEvent(): Promise<EventRow | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("events")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return (data as EventRow) ?? null;
}

export type SettingsMap = Record<string, unknown>;

export async function getEventSettingsMap(
  eventId: string
): Promise<Record<string, unknown>> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("event_settings")
    .select("setting_key, setting_value")
    .eq("event_id", eventId);
  const map: Record<string, unknown> = {};
  for (const row of data ?? []) map[row.setting_key] = row.setting_value;
  return map;
}

export async function getRouteData(
  eventId: string
): Promise<{ locations: RouteLocation[]; path: RoutePath | null }> {
  const admin = createAdminClient();
  const [{ data: locations }, { data: paths }] = await Promise.all([
    admin
      .from("marathon_routes")
      .select("*")
      .eq("event_id", eventId)
      .order("sequence_order", { ascending: true }),
    admin.from("route_paths").select("*").eq("event_id", eventId).maybeSingle(),
  ]);
  return {
    locations: (locations as RouteLocation[]) ?? [],
    path: (paths as RoutePath) ?? null,
  };
}
