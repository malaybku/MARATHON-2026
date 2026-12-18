import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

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
  const admin = createAdminClient();
  const { data: payments } = await admin.from("payments").select("*").order("created_at");
  const { data: participants } = await admin.from("participants").select("id, registration_id, full_name");
  const pMap = new Map((participants ?? []).map((p: { id: string; registration_id: string; full_name: string }) => [p.id, p]));

  const headers = ["registration_id", "participant_name", "amount", "payment_method", "transaction_id", "payment_status", "paid_at"];
  const lines = [headers.join(",")];
  for (const pay of payments ?? []) {
    const p = pMap.get(pay.participant_id);
    lines.push(
      [
        p?.registration_id ?? "",
        p?.full_name ?? "",
        pay.amount,
        pay.payment_method,
        pay.transaction_id,
        pay.payment_status,
        pay.paid_at ?? pay.created_at,
      ]
        .map(csvEscape)
        .join(",")
    );
  }
  return new NextResponse("\uFEFF" + lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="payments.csv"',
    },
  });
}
