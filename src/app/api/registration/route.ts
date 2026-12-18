import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { registrationSchema, type RegistrationData } from "@/lib/validations";
import { saveDocument } from "@/lib/storage/documents";
import { calculateAge } from "@/lib/utils";
import {
  sendEmail,
  registrationEmailHtml,
  adminAlertEmailHtml,
} from "@/lib/email/send";
import type { EventRow } from "@/types/database";

export const runtime = "nodejs";
export const maxDuration = 60;

interface OfflinePayload {
  mode: "offline";
  data: {
    eventId: string;
    fullName: string;
    mobileNumber: string;
    raceCategory: string | null;
  };
}

interface OnlinePayload {
  mode: "online";
  data: RegistrationData;
}

export async function POST(req: NextRequest) {
  let admin = createAdminClient();

  try {
    const form = await req.formData();
    const raw = form.get("payload");
    if (typeof raw !== "string") {
      return NextResponse.json({ error: "Missing payload." }, { status: 400 });
    }
    const payload = JSON.parse(raw) as OfflinePayload | OnlinePayload;

    const eventId =
      payload.mode === "offline" ? payload.data.eventId : payload.data.eventId;
    const { data: event } = await admin
      .from("events")
      .select("*")
      .eq("id", eventId)
      .maybeSingle();
    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }
    const ev = event as EventRow;
    if (!ev.registration_open) {
      return NextResponse.json(
        { error: "Registration is not open for this event." },
        { status: 400 }
      );
    }

    const settingsRes = await admin
      .from("event_settings")
      .select("setting_key, setting_value")
      .eq("event_id", ev.id);
    const settings: Record<string, unknown> = {};
    for (const row of settingsRes.data ?? []) settings[row.setting_key] = row.setting_value;
    const bibMode = settings.bib_assignment_mode === "admin_approval" ? "admin_approval" : "automatic";

    let insertRow: Record<string, unknown>;

    if (payload.mode === "offline") {
      const d = payload.data;
      if (!d.fullName || d.fullName.trim().length < 2) {
        return NextResponse.json({ error: "Full name is required." }, { status: 400 });
      }
      if (!/^(\+91)?[6-9]\d{9}$/.test(d.mobileNumber)) {
        return NextResponse.json({ error: "Valid mobile number is required." }, { status: 400 });
      }
      insertRow = {
        event_id: ev.id,
        full_name: d.fullName.trim(),
        mobile_number: d.mobileNumber,
        race_category: d.raceCategory,
        registration_status: "submitted",
        payment_status: ev.registration_fee && ev.registration_fee > 0 ? "pending" : "not_required",
        registration_fee: ev.registration_fee,
        declaration_accepted: false,
      };
    } else {
      const parsed = registrationSchema.safeParse(payload.data);
      if (!parsed.success) {
        const first = parsed.error.issues[0];
        return NextResponse.json(
          { error: `${first.path.join(".")}: ${first.message}` },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const dob = new Date(d.dateOfBirth);
      const age = calculateAge(d.dateOfBirth);
      if (ev.minimum_age !== null && age < ev.minimum_age) {
        return NextResponse.json(
          { error: `Minimum age for this event is ${ev.minimum_age} years.` },
          { status: 400 }
        );
      }
      insertRow = {
        event_id: ev.id,
        full_name: d.fullName.trim(),
        bib_name: d.bibName || null,
        date_of_birth: dob.toISOString().slice(0, 10),
        age,
        gender: d.gender,
        blood_group: d.bloodGroup || null,
        government_id_number: d.governmentIdNumber,
        mobile_number: d.mobileNumber,
        email: d.email || null,
        emergency_contact_name: d.emergencyContactName,
        emergency_relationship: d.emergencyRelationship,
        emergency_phone: d.emergencyPhone,
        residential_address: d.residentialAddress,
        medical_conditions: d.medicalConditions || null,
        allergy: d.allergy || null,
        asthma: d.asthma,
        regular_medication: d.regularMedication || null,
        race_category: d.raceCategory,
        t_shirt_size: d.tShirtSize,
        estimated_finish_time: d.estimatedFinishTime || null,
        previous_timing_link: d.previousTimingLink || null,
        running_club: d.runningClub || null,
        guardian_name: d.guardianName || null,
        guardian_relationship: d.guardianRelationship || null,
        guardian_mobile: d.guardianMobile || null,
        guardian_id_number: d.guardianIdNumber || null,
        guardian_presence: d.guardianPresence ?? null,
        declaration_accepted: d.declarationAccepted,
        registration_status: "submitted",
        payment_status: ev.registration_fee && ev.registration_fee > 0 ? "pending" : "not_required",
        registration_fee: ev.registration_fee,
      };
    }

    const { data: participant, error: insertError } = await admin
      .from("participants")
      .insert(insertRow)
      .select("id")
      .single();
    if (insertError || !participant) {
      console.error("[registration] insert failed", insertError);
      return NextResponse.json(
        { error: "Could not save the registration. Please try again." },
        { status: 500 }
      );
    }
    const participantId = participant.id as string;

    const { data: regIdData, error: regIdError } = await admin.rpc(
      "allocate_registration_id",
      { p_event_id: ev.id }
    );
    if (regIdError || !regIdData) {
      console.error("[registration] id allocation failed", regIdError);
      return NextResponse.json(
        { error: "Could not allocate a registration ID." },
        { status: 500 }
      );
    }
    const registrationId = String(regIdData);

    let bibNumber: string | null = null;
    if (bibMode === "automatic") {
      const { data: bibData } = await admin.rpc("allocate_bib", { p_event_id: ev.id });
      bibNumber = bibData ? String(bibData) : null;
    }

    const updates: Record<string, unknown> = {
      registration_id: registrationId,
      bib_number: bibNumber,
      bib_assigned: bibNumber !== null,
    };

    const docFields: [string, string][] = [
      ["participant_photo", "participant_photo"],
      ["scanned_registration_form", "scanned_registration_form"],
      ["age_proof", "age_proof"],
      ["guardian_id", "guardian_id"],
      ["participant_signature", "participant_signature"],
      ["guardian_signature", "guardian_signature"],
    ];
    for (const [formField, docType] of docFields) {
      const file = form.get(formField);
      if (file instanceof File && file.size > 0) {
        try {
          const saved = await saveDocument(file, ev.id, participantId, docType);
          updates.participant_signature_document_id =
            docType === "participant_signature" ? saved.id : updates.participant_signature_document_id;
          if (docType === "guardian_signature") {
            updates.guardian_signature_document_id = saved.id;
          }
        } catch (err) {
          console.error("[registration] document upload failed", docType, err);
          return NextResponse.json(
            {
              error:
                err instanceof Error
                  ? err.message
                  : "Document upload failed. Please check file type and size (PDF/JPG/PNG, max 10 MB).",
            },
            { status: 400 }
          );
        }
      }
    }

    if (payload.mode === "offline") {
      const scanned = form.get("scanned_registration_form");
      if (!(scanned instanceof File) || scanned.size === 0) {
        await admin.from("participants").delete().eq("id", participantId);
        return NextResponse.json(
          { error: "The scanned registration form file is required." },
          { status: 400 }
        );
      }
    }

    const { error: updateError } = await admin
      .from("participants")
      .update(updates)
      .eq("id", participantId);
    if (updateError) {
      console.error("[registration] update failed", updateError);
      return NextResponse.json({ error: "Could not finalize the registration." }, { status: 500 });
    }

    const email = payload.mode === "online" ? payload.data.email : null;
    const fullName =
      payload.mode === "online" ? payload.data.fullName : payload.data.fullName;
    const raceCategory =
      payload.mode === "online" ? payload.data.raceCategory : payload.data.raceCategory;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
    if (email) {
      sendEmail({
        to: email,
        subject: `Registration received — ${registrationId} | ${ev.event_name}`,
        html: registrationEmailHtml({
          participantName: fullName,
          registrationId,
          eventName: ev.event_name,
          status: "Submitted",
          receiptUrl: `${appUrl}/api/receipts/${registrationId}`,
        }),
      }).catch(() => undefined);
    }
    const adminAlert = process.env.ADMIN_ALERT_EMAIL;
    if (adminAlert) {
      sendEmail({
        to: adminAlert,
        subject: `New Registration: ${registrationId} — ${fullName}`,
        html: adminAlertEmailHtml({
          registrationId,
          participantName: fullName,
          raceCategory: raceCategory ?? "—",
        }),
      }).catch(() => undefined);
    }

    return NextResponse.json({ registrationId, bibNumber }, { status: 201 });
  } catch (err) {
    console.error("[registration] unexpected error", err);
    return NextResponse.json(
      { error: "Unexpected server error. Please try again." },
      { status: 500 }
    );
  }
}
