import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { getActiveEvent } from "@/lib/services/event";
import { formatDateTime } from "@/lib/utils";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Participant } from "@/types/database";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function ParticipantsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status ?? "";
  const category = sp.category ?? "";
  const gender = sp.gender ?? "";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const admin = createAdminClient();
  const event = await getActiveEvent();

  let query = admin
    .from("participants")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (q) {
    query = query.or(
      `full_name.ilike.%${q}%,registration_id.ilike.%${q}%,bib_number.ilike.%${q}%,mobile_number.ilike.%${q}%,email.ilike.%${q}%`
    );
  }
  if (status) query = query.eq("registration_status", status);
  if (category) query = query.eq("race_category", category);
  if (gender) query = query.eq("gender", gender);

  const [{ data, count }, { data: allForCategories }] = await Promise.all([
    query,
    admin.from("participants").select("race_category"),
  ]);
  const list = (data as Participant[]) ?? [];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const categories = [
    ...new Set((allForCategories ?? []).map((r: { race_category: string | null }) => r.race_category).filter(Boolean)),
  ] as string[];

  const queryStr = (over: Record<string, string | number>) => {
    const params = new URLSearchParams({ ...(q && { q }), ...(status && { status }), ...(category && { category }), ...(gender && { gender }), page: String(page), ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, String(v)])) });
    return `/admin/participants?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Participants</h1>
          <p className="text-sm text-brand-navy/55">{total} records</p>
        </div>
        <div className="flex gap-2">
          <a href="/api/export/participants?format=csv">
            <Button variant="outline" size="sm">Export CSV</Button>
          </a>
          <a href="/api/export/participants?format=xlsx">
            <Button variant="outline" size="sm">Export Excel</Button>
          </a>
        </div>
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-2xl border border-brand-navy/10 bg-white p-4 shadow-sm">
        <div className="min-w-52 flex-1">
          <label className="mb-1 block text-xs font-medium text-brand-navy/60">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-brand-navy/40" />
            <Input name="q" defaultValue={q} placeholder="Name, Reg ID, BIB, mobile, email" className="pl-9" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-navy/60">Status</label>
          <Select name="status" defaultValue={status} className="w-40">
            <option value="">All</option>
            {["submitted", "under_review", "approved", "rejected", "payment_pending", "payment_completed"].map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-navy/60">Category</label>
          <Select name="category" defaultValue={category} className="w-44">
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-navy/60">Gender</label>
          <Select name="gender" defaultValue={gender} className="w-32">
            <option value="">All</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </Select>
        </div>
        <Button type="submit" variant="primary">Apply</Button>
        <Link href="/admin/participants">
          <Button type="button" variant="ghost">Reset</Button>
        </Link>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-brand-navy/10 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-brand-navy/[0.02] text-left text-xs uppercase tracking-wide text-brand-navy/50">
              <th className="px-4 py-3">Reg ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">BIB</th>
              <th className="px-4 py-3">Registration</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Registered</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-brand-navy/50">
                  No participants found.
                </td>
              </tr>
            )}
            {list.map((p) => (
              <tr key={p.id} className="border-b last:border-0 hover:bg-brand-navy/[0.02]">
                <td className="px-4 py-3 font-medium">
                  <Link href={`/admin/participants/${p.id}`} className="text-brand-blue hover:underline">
                    {p.registration_id || "—"}
                  </Link>
                </td>
                <td className="px-4 py-3">{p.full_name}</td>
                <td className="px-4 py-3">{p.mobile_number}</td>
                <td className="px-4 py-3">{p.race_category ?? "—"}</td>
                <td className="px-4 py-3">{p.bib_number ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge variant={p.registration_status}>{p.registration_status.replace(/_/g, " ")}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={p.payment_status}>{p.payment_status.replace(/_/g, " ")}</Badge>
                </td>
                <td className="px-4 py-3 text-brand-navy/60">{formatDateTime(p.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={queryStr({ page: page - 1 })}>
              <Button variant="outline" size="sm">← Prev</Button>
            </Link>
          )}
          <span className="text-sm text-brand-navy/60">Page {page} of {pages}</span>
          {page < pages && (
            <Link href={queryStr({ page: page + 1 })}>
              <Button variant="outline" size="sm">Next →</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
