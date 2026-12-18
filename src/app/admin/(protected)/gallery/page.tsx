import { GalleryManager } from "@/components/admin/gallery-manager";
import { getActiveEvent } from "@/lib/services/event";
import { createAdminClient } from "@/lib/supabase/admin";
import type { GalleryImage } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const event = await getActiveEvent();
  const admin = createAdminClient();
  const { data } = event
    ? await admin.from("gallery_images").select("*").eq("event_id", event.id).order("sort_order")
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Gallery Management</h1>
        <p className="text-sm text-brand-navy/55">Upload, title and remove event photographs</p>
      </div>
      <GalleryManager
        eventId={event?.id ?? ""}
        initialImages={(data as GalleryImage[]) ?? []}
      />
    </div>
  );
}
