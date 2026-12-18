import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireProfile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateTime } from "@/lib/utils";
import type { AuditLog } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const profile = await requireProfile();
  const admin = createAdminClient();
  const { data: logs } = await admin
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  const list = (logs as AuditLog[]) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Reports & Exports</h1>
        <p className="text-sm text-brand-navy/55">
          Download participant data and review the audit trail
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Export CSV</CardTitle>
          </CardHeader>
          <CardContent>
            <a href="/api/export/participants?format=csv">
              <Button variant="outline" className="w-full">Download participants.csv</Button>
            </a>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Export Excel</CardTitle>
          </CardHeader>
          <CardContent>
            <a href="/api/export/participants?format=xlsx">
              <Button variant="outline" className="w-full">Download participants.xlsx</Button>
            </a>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Payment Report</CardTitle>
          </CardHeader>
          <CardContent>
            <a href="/api/export/payments?format=csv">
              <Button variant="outline" className="w-full">Download payments.csv</Button>
            </a>
          </CardContent>
        </Card>
      </div>

      {profile.role === "super_admin" && (
        <Card>
          <CardHeader>
            <CardTitle>Audit Log (latest 100)</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-brand-navy/50">
                  <th className="pb-2 pr-4">Time</th>
                  <th className="pb-2 pr-4">Action</th>
                  <th className="pb-2 pr-4">Entity</th>
                  <th className="pb-2">Details</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="py-2 pr-4 whitespace-nowrap text-brand-navy/60">{formatDateTime(a.created_at)}</td>
                    <td className="py-2 pr-4 font-medium capitalize">{a.action.replace(/_/g, " ")}</td>
                    <td className="py-2 pr-4">{a.entity_type}{a.entity_id ? ` · ${a.entity_id.slice(0, 8)}` : ""}</td>
                    <td className="py-2 max-w-md truncate text-xs text-brand-navy/50">
                      {a.details ? JSON.stringify(a.details) : "—"}
                    </td>
                  </tr>
                ))}
                {list.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-brand-navy/50">No audit entries yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
