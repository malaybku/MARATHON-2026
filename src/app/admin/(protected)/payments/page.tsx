import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateTime, formatInr } from "@/lib/utils";
import type { Payment, Participant } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const admin = createAdminClient();
  const [{ data: payments }, { data: participants }] = await Promise.all([
    admin.from("payments").select("*").order("created_at", { ascending: false }).limit(100),
    admin.from("participants").select("id, full_name, registration_id, payment_status, registration_fee"),
  ]);
  const list = (payments as Payment[]) ?? [];
  const pMap = new Map(((participants ?? []) as Pick<Participant, "id" | "full_name" | "registration_id">[]).map((p) => [p.id, p]));

  const completed = list.filter((p) => p.payment_status === "completed");
  const total = completed.reduce((s, p) => s + Number(p.amount), 0);
  const pendingCount = ((participants ?? []) as Pick<Participant, "payment_status">[]).filter(
    (p) => p.payment_status === "pending"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Payment Management</h1>
        <p className="text-sm text-brand-navy/55">
          Offline payment verification (UPI / Card / Cash / Other)
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-0">
            <p className="text-sm text-brand-navy/55">Total Collected</p>
            <CardTitle className="text-2xl text-brand-green">{formatInr(total)}</CardTitle>
          </CardHeader>
          <CardContent />
        </Card>
        <Card>
          <CardHeader className="pb-0">
            <p className="text-sm text-brand-navy/55">Completed Payments</p>
            <CardTitle className="text-2xl">{completed.length}</CardTitle>
          </CardHeader>
          <CardContent />
        </Card>
        <Card>
          <CardHeader className="pb-0">
            <p className="text-sm text-brand-navy/55">Participants Pending Payment</p>
            <CardTitle className="text-2xl text-amber-600">{pendingCount}</CardTitle>
          </CardHeader>
          <CardContent />
        </Card>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-brand-navy/10 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-brand-navy/[0.02] text-left text-xs uppercase tracking-wide text-brand-navy/50">
              <th className="px-4 py-3">Participant</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Transaction ID</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Paid At</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-brand-navy/50">
                  No payments recorded yet. Record payments from a participant&rsquo;s detail page.
                </td>
              </tr>
            )}
            {list.map((pay) => {
              const p = pMap.get(pay.participant_id);
              return (
                <tr key={pay.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">
                    <a href={`/admin/participants/${pay.participant_id}`} className="text-brand-blue hover:underline">
                      {p?.full_name ?? pay.participant_id.slice(0, 8)}
                    </a>
                    <span className="ml-2 text-xs text-brand-navy/50">{p?.registration_id}</span>
                  </td>
                  <td className="px-4 py-3">{formatInr(Number(pay.amount))}</td>
                  <td className="px-4 py-3 uppercase">{pay.payment_method}</td>
                  <td className="px-4 py-3">{pay.transaction_id ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant={pay.payment_status === "completed" ? "approved" : "pending"}>
                      {pay.payment_status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-brand-navy/60">{formatDateTime(pay.paid_at ?? pay.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
