import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const HEADERS = [
  "registration_id", "bib_number", "full_name", "bib_name", "date_of_birth", "age",
  "gender", "blood_group", "mobile_number", "email", "emergency_contact_name",
  "emergency_relationship", "emergency_phone", "residential_address",
  "medical_conditions", "allergy", "asthma", "regular_medication",
  "race_category", "t_shirt_size", "estimated_finish_time", "running_club",
  "guardian_name", "guardian_relationship", "guardian_mobile",
  "registration_status", "payment_status", "registration_fee",
  "admin_remarks", "created_at",
];

function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET(req: NextRequest) {
  const profile = await getProfile();
  if (!profile || !["super_admin", "event_manager"].includes(profile.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const format = req.nextUrl.searchParams.get("format") ?? "csv";
  const admin = createAdminClient();
  const { data } = await admin.from("participants").select("*").order("created_at");
  const rows = data ?? [];

  if (format === "xlsx") {
    const ExcelJS = (await import("exceljs")).default;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Participants");
    ws.addRow(HEADERS);
    for (const r of rows) {
      ws.addRow(HEADERS.map((h) => (r as Record<string, unknown>)[h] ?? ""));
    }
    ws.getRow(1).font = { bold: true };
    const buffer = await wb.xlsx.writeBuffer();
    return new NextResponse(new Uint8Array(buffer as ArrayBuffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="participants.xlsx"',
      },
    });
  }

  const lines = [HEADERS.join(",")];
  for (const r of rows) {
    lines.push(HEADERS.map((h) => csvEscape((r as Record<string, unknown>)[h])).join(","));
  }
  return new NextResponse("\uFEFF" + lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="participants.csv"',
    },
  });
}
