"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireProfile } from "@/lib/auth/session";
import { sendEmail, statusChangeEmailHtml } from "@/lib/email/send";
import type { AdminRole } from "@/types/database";

async function audit(action: string, entityType: string, entityId: string, details: Record<string, unknown>) {
  try {
    const admin = createAdminClient();
    const profile = await requireProfile();
    await admin.from("audit_logs").insert({
      admin_id: profile.id,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    });
  } catch {
    // auditing must never break the action
  }
}

export async function setRegistrationStatus(participantId: string, status: string) {
  const profile = await requireProfile();
  if (!["super_admin", "event_manager"].includes(profile.role)) {
    return { error: "Not authorized." };
  }
  const admin = createAdminClient();
  const { data: participant } = await admin
    .from("participants")
    .select("*")
    .eq("id", participantId)
    .single();
  if (!participant) return { error: "Participant not found." };

  const updates: Record<string, unknown> = { registration_status: status };
  if (status === "rejected") {
    updates.payment_status = participant.payment_status === "completed" ? "refunded" : "not_required";
  }
  if (status === "approved" && !participant.bib_number) {
    const { data: bib } = await admin.rpc("allocate_bib", { p_event_id: participant.event_id });
    if (bib) {
      updates.bib_number = String(bib);
      updates.bib_assigned = true;
    }
  }
  const { error } = await admin.from("participants").update(updates).eq("id", participantId);
  if (error) return { error: error.message };

  await audit("status_change", "participant", participantId, { status });
  if (participant.email) {
    sendEmail({
      to: participant.email,
      subject: `Registration ${status.replace(/_/g, " ")} — ${participant.registration_id}`,
      html: statusChangeEmailHtml({
        participantName: participant.full_name,
        registrationId: participant.registration_id,
        status,
        eventName: "MARATHON-2026",
      }),
    }).catch(() => undefined);
  }
  revalidatePath("/admin/participants");
  revalidatePath(`/admin/participants/${participantId}`);
  return { ok: true };
}

export async function assignBib(participantId: string, bib: string) {
  const profile = await requireProfile();
  if (!["super_admin", "event_manager"].includes(profile.role)) {
    return { error: "Not authorized." };
  }
  const admin = createAdminClient();
  const { error } = await admin
    .from("participants")
    .update({ bib_number: bib, bib_assigned: true })
    .eq("id", participantId);
  if (error) return { error: error.message };
  await audit("assign_bib", "participant", participantId, { bib });
  revalidatePath(`/admin/participants/${participantId}`);
  return { ok: true };
}

export async function updateAdminRemarks(participantId: string, remarks: string) {
  await requireProfile();
  const admin = createAdminClient();
  const { error } = await admin
    .from("participants")
    .update({ admin_remarks: remarks })
    .eq("id", participantId);
  if (error) return { error: error.message };
  await audit("remarks", "participant", participantId, { remarks });
  revalidatePath(`/admin/participants/${participantId}`);
  return { ok: true };
}

export async function updateParticipantField(participantId: string, field: string, value: string | number | boolean | null) {
  const profile = await requireProfile();
  const allowed = ["full_name", "bib_name", "race_category", "t_shirt_size", "email", "medical_conditions"];
  if (!allowed.includes(field)) return { error: "Field not editable." };
  if (profile.role === "registration_operator" && !["email", "medical_conditions"].includes(field)) {
    return { error: "Not authorized to edit this field." };
  }
  const admin = createAdminClient();
  const { error } = await admin.from("participants").update({ [field]: value }).eq("id", participantId);
  if (error) return { error: error.message };
  await audit("edit_participant", "participant", participantId, { field });
  revalidatePath(`/admin/participants/${participantId}`);
  return { ok: true };
}

export async function upsertPayment(input: {
  participantId: string;
  amount: number;
  paymentMethod: string;
  transactionId: string | null;
  paymentStatus: string;
}) {
  const profile = await requireProfile();
  if (!["super_admin", "event_manager"].includes(profile.role)) {
    return { error: "Not authorized." };
  }
  const admin = createAdminClient();
  const { error } = await admin.from("payments").insert({
    participant_id: input.participantId,
    amount: input.amount,
    payment_method: input.paymentMethod,
    transaction_id: input.transactionId,
    payment_status: input.paymentStatus,
    paid_at: input.paymentStatus === "completed" ? new Date().toISOString() : null,
  });
  if (error) return { error: error.message };
  await admin
    .from("participants")
    .update({
      payment_status: input.paymentStatus === "completed" ? "completed" : "pending",
      registration_status:
        input.paymentStatus === "completed" ? "payment_completed" : "payment_pending",
    })
    .eq("id", input.participantId);
  await audit("payment_update", "participant", input.participantId, {
    amount: input.amount,
    status: input.paymentStatus,
  });
  revalidatePath(`/admin/participants/${input.participantId}`);
  revalidatePath("/admin/payments");
  return { ok: true };
}

export async function updateEventSettings(formData: FormData) {
  const profile = await requireProfile();
  if (!["super_admin", "event_manager"].includes(profile.role)) {
    return { error: "Not authorized." };
  }
  const admin = createAdminClient();
  const eventId = String(formData.get("eventId"));
  const num = (k: string) => {
    const v = formData.get(k);
    return v === "" || v === null ? null : Number(v);
  };
  const str = (k: string) => {
    const v = formData.get(k);
    return v === "" || v === null ? null : String(v);
  };

  const { error } = await admin
    .from("events")
    .update({
      event_name: str("eventName"),
      event_year: num("eventYear"),
      event_date: str("eventDate"),
      reporting_time: str("reportingTime"),
      starting_time: str("startingTime"),
      starting_point: str("startingPoint"),
      finishing_point: str("finishingPoint"),
      registration_open: formData.get("registrationOpen") === "on",
      registration_close: str("registrationClose"),
      registration_fee: num("registrationFee"),
      minimum_age: num("minimumAge"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", eventId);
  if (error) return { error: error.message };

  const settingUpdates: [string, unknown][] = [
    ["about_bengali", String(formData.get("aboutBengali") ?? "")],
    [
      "race_categories",
      String(formData.get("raceCategories") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ],
    [
      "tshirt_sizes",
      String(formData.get("tshirtSizes") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ],
    ["contact_phone", String(formData.get("contactPhone") ?? "")],
    ["contact_email", String(formData.get("contactEmail") ?? "")],
    ["contact_address", String(formData.get("contactAddress") ?? "")],
    ["receipt_organizer_signatory", String(formData.get("receiptSignatory") ?? "")],
    ["bib_assignment_mode", String(formData.get("bibMode") ?? "automatic")],
  ];
  for (const [key, value] of settingUpdates) {
    await admin
      .from("event_settings")
      .upsert(
        { event_id: eventId, setting_key: key, setting_value: value, updated_at: new Date().toISOString() },
        { onConflict: "event_id,setting_key" }
      );
  }

  await audit("update_event_settings", "event", eventId, {});
  revalidatePath("/admin/settings");
  revalidatePath("/");
  return { ok: true };
}

export async function updateRouteLocation(input: {
  id: string;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  sequenceOrder: number;
  description: string | null;
}) {
  const profile = await requireProfile();
  if (!["super_admin", "event_manager"].includes(profile.role)) {
    return { error: "Not authorized." };
  }
  const admin = createAdminClient();
  const { error } = await admin
    .from("marathon_routes")
    .update({
      location_name: input.locationName,
      latitude: input.latitude,
      longitude: input.longitude,
      sequence_order: input.sequenceOrder,
      description: input.description,
    })
    .eq("id", input.id);
  if (error) return { error: error.message };
  await audit("update_route_location", "route", input.id, {
    location: input.locationName,
  });
  revalidatePath("/admin/settings");
  revalidatePath("/route");
  return { ok: true };
}

export async function uploadGalleryImage(input: {
  eventId: string;
  file: File;
  title: string;
  category: string;
}) {
  const profile = await requireProfile();
  if (!["super_admin", "event_manager"].includes(profile.role)) {
    return { error: "Not authorized." };
  }
  const admin = createAdminClient();
  const ext = input.file.name.includes(".") ? input.file.name.slice(input.file.name.lastIndexOf(".")) : ".jpg";
  const storagePath = `gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const buffer = Buffer.from(await input.file.arrayBuffer());
  const { error } = await admin.storage
    .from("event-gallery")
    .upload(storagePath, buffer, { contentType: input.file.type, upsert: false });
  if (error) return { error: error.message };
  const { data: publicUrl } = admin.storage.from("event-gallery").getPublicUrl(storagePath);
  await admin.from("gallery_images").insert({
    event_id: input.eventId,
    image_path: publicUrl.publicUrl,
    title: input.title,
    category: input.category,
    sort_order: 0,
  });
  await audit("gallery_upload", "gallery", input.eventId, { title: input.title });
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { ok: true };
}

export async function deleteGalleryImage(id: string) {
  const profile = await requireProfile();
  if (!["super_admin", "event_manager"].includes(profile.role)) {
    return { error: "Not authorized." };
  }
  const admin = createAdminClient();
  await admin.from("gallery_images").delete().eq("id", id);
  await audit("gallery_delete", "gallery", id, {});
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { ok: true };
}

export async function createAdminUser(input: {
  email: string;
  password: string;
  fullName: string;
  role: AdminRole;
}) {
  const profile = await requireProfile();
  if (profile.role !== "super_admin") {
    return { error: "Only a Super Admin can create admin accounts." };
  }
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.fullName },
  });
  if (error) return { error: error.message };
  if (data.user) {
    await admin
      .from("profiles")
      .update({ role: input.role, full_name: input.fullName, email: input.email })
      .eq("id", data.user.id);
  }
  await audit("create_admin", "profile", data.user?.id ?? "", { role: input.role });
  revalidatePath("/admin/settings");
  return { ok: true };
}
