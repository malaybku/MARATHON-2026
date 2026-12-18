import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getActiveEvent, getEventSettingsMap } from "@/lib/services/event";
import { formatInr } from "@/lib/utils";
import type { Participant } from "@/types/database";
import { createAdminClient } from "@/lib/supabase/admin";
import { DashboardCharts } from "@/components/admin/dashboard-charts";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = createAdminClient();
  const event = await getActiveEvent();
  const { data: participants } = await admin
    .from("participants")
    .select("*")
    .order("created_at", { ascending: false });
  const list = (participants as Participant[]) ?? [];

  const today = new Date().toDateString();
  const totalRevenue = list
    .filter((p) => p.payment_status === "completed")
    .reduce((sum, p) => sum + Number(p.registration_fee ?? 0), 0);

  const stats = {
    totalParticipants: list.length,
    totalRegistrations: list.filter((p) => p.registration_id).length,
    todayRegistrations: list.filter((p) => new Date(p.created_at).toDateString() === today).length,
    approved: list.filter((p) => p.registration_status === "approved" || p.registration_status === "payment_completed").length,
    pending: list.filter((p) => ["submitted", "under_review", "payment_pending"].includes(p.registration_status)).length,
    rejected: list.filter((p) => p.registration_status === "rejected").length,
    totalRevenue,
    paymentCompleted: list.filter((p) => p.payment_status === "completed").length,
    paymentPending: list.filter((p) => p.payment_status === "pending").length,
  };

  const byDay = new Map<string, number>();
  for (const p of list) {
    const day = new Date(p.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const growthData = [...byDay.entries()].slice(-14).map(([day, count]) => ({ day, count }));

  const byCategory = new Map<string, number>();
  for (const p of list) {
    const c = p.race_category ?? "Unassigned";
    byCategory.set(c, (byCategory.get(c) ?? 0) + 1);
  }
  const categoryData = [...byCategory.entries()].map(([category, count]) => ({ category, count }));

  const paymentData = [
    { name: "Completed", value: stats.paymentCompleted },
    { name: "Pending", value: stats.paymentPending },
    {
      name: "Not required",
      value: list.filter((p) => p.payment_status === "not_required").length,
    },
  ];

  const cards = [
    { title: "Total Participants", value: stats.totalParticipants, color: "text-brand-blue" },
    { title: "Total Registrations", value: stats.totalRegistrations, color: "text-brand-navy" },
    { title: "Today's Registrations", value: stats.todayRegistrations, color: "text-brand-green" },
    { title: "Approved", value: stats.approved, color: "text-brand-green" },
    { title: "Pending", value: stats.pending, color: "text-amber-600" },
    { title: "Rejected", value: stats.rejected, color: "text-red-600" },
    { title: "Total Revenue", value: formatInr(stats.totalRevenue), color: "text-brand-blue" },
    { title: "Payments Completed", value: stats.paymentCompleted, color: "text-brand-green" },
    { title: "Payments Pending", value: stats.paymentPending, color: "text-amber-600" },
  ];

  const recent = list.slice(0, 8);
  const settings = event ? await getEventSettingsMap(event.id) : {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-brand-navy/55">
          {event?.event_name ?? "MARATHON-2026"} · Registration{" "}
          {event?.registration_open ? (
            <Badge variant="approved" className="ml-1">Open</Badge>
          ) : (
            <Badge variant="neutral" className="ml-1">Closed</Badge>
          )}
          {" · "}Race categories:{" "}
          {Array.isArray(settings.race_categories) && (settings.race_categories as string[]).length > 0
            ? (settings.race_categories as string[]).join(", ")
            : "not configured yet"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardHeader className="pb-0">
              <CardDescription>{c.title}</CardDescription>
              <CardTitle className={`text-2xl ${c.color}`}>{c.value}</CardTitle>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </div>

      <DashboardCharts growthData={growthData} categoryData={categoryData} paymentData={paymentData} />

      <Card>
        <CardHeader>
          <CardTitle>Recent Registrations</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-brand-navy/50">No registrations yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-brand-navy/50">
                  <th className="pb-2 pr-4">Registration ID</th>
                  <th className="pb-2 pr-4">Name</th>
                  <th className="pb-2 pr-4">Category</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2">BIB</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2.5 pr-4 font-medium">
                      <a href={`/admin/participants/${p.id}`} className="text-brand-blue hover:underline">
                        {p.registration_id || "—"}
                      </a>
                    </td>
                    <td className="py-2.5 pr-4">{p.full_name}</td>
                    <td className="py-2.5 pr-4">{p.race_category ?? "—"}</td>
                    <td className="py-2.5 pr-4">
                      <Badge variant={p.registration_status}>{p.registration_status.replace(/_/g, " ")}</Badge>
                    </td>
                    <td className="py-2.5">{p.bib_number ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
