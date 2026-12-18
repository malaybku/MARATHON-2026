import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PublicRegistration } from "@/types/database";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const reg = req.nextUrl.searchParams.get("reg")?.trim();
  if (!reg) {
    return NextResponse.json({ error: "Missing registration ID." }, { status: 400 });
  }
  const admin = createAdminClient();
  const { data } = await admin
    .from("public_registrations")
    .select("*")
    .eq("registration_id", reg)
    .maybeSingle();
  if (!data) {
    return NextResponse.json({ found: false }, { status: 404 });
  }
  const r = data as PublicRegistration;
  return NextResponse.json({
    found: true,
    registrationId: r.registration_id,
    bibNumber: r.bib_number,
    participantName: r.full_name,
    raceCategory: r.race_category,
    registrationStatus: r.registration_status,
    registeredOn: r.created_at,
  });
}
