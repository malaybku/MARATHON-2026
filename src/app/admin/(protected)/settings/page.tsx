import { requireRole } from "@/lib/auth/session";
import { getActiveEvent, getEventSettingsMap, getRouteData } from "@/lib/services/event";
import { SettingsForm } from "@/components/admin/settings-form";
import { RouteLocationEditor } from "@/components/admin/route-location-editor";
import { AdminUserManager } from "@/components/admin/admin-user-manager";
import type { Profile } from "@/types/database";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const profile = await requireRole(["super_admin", "event_manager"]);
  const event = await getActiveEvent();
  if (!event) {
    return <p className="text-sm text-brand-navy/60">No event configured.</p>;
  }
  const settings = await getEventSettingsMap(event.id);
  const route = await getRouteData(event.id);

  let admins: Profile[] = [];
  if (profile.role === "super_admin") {
    const admin = createAdminClient();
    const { data } = await admin.from("profiles").select("*").order("created_at");
    admins = (data as Profile[]) ?? [];
  }

  const val = (key: string, fallback = "") =>
    typeof settings[key] === "string" ? (settings[key] as string) : fallback;
  const arr = (key: string) =>
    Array.isArray(settings[key]) ? (settings[key] as string[]).join(", ") : "";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Event Settings</h1>
        <p className="text-sm text-brand-navy/55">
          All public website data is fetched live from these settings
        </p>
      </div>

      <SettingsForm
        event={{
          id: event.id,
          eventName: event.event_name,
          eventYear: String(event.event_year),
          eventDate: event.event_date ?? "",
          reportingTime: event.reporting_time ?? "",
          startingTime: event.starting_time ?? "",
          startingPoint: event.starting_point ?? "",
          finishingPoint: event.finishing_point ?? "",
          registrationOpen: event.registration_open,
          registrationClose: event.registration_close ?? "",
          registrationFee: event.registration_fee !== null ? String(event.registration_fee) : "",
          minimumAge: event.minimum_age !== null ? String(event.minimum_age) : "",
        }}
        settings={{
          aboutBengali: val("about_bengali", event.description ?? ""),
          raceCategories: arr("race_categories"),
          tshirtSizes: arr("tshirt_sizes"),
          contactPhone: val("contact_phone"),
          contactEmail: val("contact_email"),
          contactAddress: val("contact_address"),
          receiptSignatory: val("receipt_organizer_signatory"),
          bibMode: val("bib_assignment_mode", "automatic"),
        }}
      />

      <RouteLocationEditor locations={route.locations} />

      {profile.role === "super_admin" && <AdminUserManager admins={admins} />}
    </div>
  );
}
