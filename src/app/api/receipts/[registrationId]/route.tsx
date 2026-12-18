import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { ReceiptDocument, type ReceiptData } from "@/lib/pdf/receipt";
import { getActiveEvent, getEventSettingsMap } from "@/lib/services/event";
import type { Participant } from "@/types/database";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ registrationId: string }> }
) {
  const { registrationId } = await params;
  const admin = createAdminClient();

  const { data: participant } = await admin
    .from("participants")
    .select("*")
    .eq("registration_id", registrationId)
    .maybeSingle();
  if (!participant) {
    return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  }
  const p = participant as Participant;
  const event = await getActiveEvent();
  const settings = event ? await getEventSettingsMap(event.id) : {};

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const verifyUrl = `${appUrl}/verify?reg=${encodeURIComponent(p.registration_id)}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 240, margin: 1 });

  let logoDataUrl: string | null = null;
  try {
    const logoPath = path.join(process.cwd(), "public", "logo", "logo.jpg");
    logoDataUrl = `data:image/jpeg;base64,${fs.readFileSync(logoPath).toString("base64")}`;
  } catch {
    logoDataUrl = null;
  }

  const data: ReceiptData = {
    eventName: event?.event_name ?? "MARATHON-2026",
    organization: "BANKURA MORNING WALKERS GROUP",
    tagline: "Run for Fitness. Run for Unity. Run for Bankura.",
    registrationId: p.registration_id,
    bibNumber: p.bib_number,
    fullName: p.full_name,
    age: p.age,
    gender: p.gender,
    raceCategory: p.race_category,
    tShirtSize: p.t_shirt_size,
    mobileNumber: p.mobile_number,
    registrationDate: new Date(p.created_at).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    eventDate: event?.event_date ?? "To be announced",
    startingLocation: event?.starting_point ?? "Bankura Zilla Parishad Auditorium",
    registrationFee:
      p.registration_fee !== null ? `₹${Number(p.registration_fee).toLocaleString("en-IN")}` : "—",
    paymentStatus: p.payment_status,
    transactionId: null,
    registrationStatus: p.registration_status,
    qrDataUrl,
    signatory:
      typeof settings.receipt_organizer_signatory === "string"
        ? settings.receipt_organizer_signatory
        : "General Secretary, BANKURA MORNING WALKERS GROUP",
    logoDataUrl,
  };

  const buffer = await renderToBuffer(<ReceiptDocument data={data} />);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="receipt-${p.registration_id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
