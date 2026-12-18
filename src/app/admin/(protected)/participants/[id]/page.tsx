import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ParticipantActions, QuickEditField } from "@/components/admin/participant-actions";
import { requireProfile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateTime, formatInr } from "@/lib/utils";
import type { Participant, UploadedDocument, Payment, AuditLog } from "@/types/database";

export const dynamic = "force-dynamic";

async function DocList({ participantId }: { participantId: string }) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("uploaded_documents")
    .select("*")
    .eq("participant_id", participantId)
    .order("created_at");
  const docs = (data as UploadedDocument[]) ?? [];

  if (docs.length === 0) {
    return <p className="text-sm text-brand-navy/50">No documents uploaded.</p>;
  }
  return (
    <ul className="space-y-2">
      {docs.map((d) => (
        <li key={d.id} className="flex items-center justify-between gap-3 rounded-lg bg-brand-navy/[0.03] px-3 py-2 text-sm">
          <div>
            <p className="font-medium capitalize">{d.document_type.replace(/_/g, " ")}</p>
            <p className="text-xs text-brand-navy/50">
              {d.original_filename} · {(d.file_size / 1024).toFixed(0)} KB · {formatDateTime(d.created_at)}
            </p>
          </div>
          <a
            href={`/api/documents/${d.id}`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-navy/15 px-3 py-1.5 text-xs font-semibold hover:bg-brand-navy/5"
          >
            <Download className="h-3.5 w-3.5" /> View
          </a>
        </li>
      ))}
    </ul>
  );
}

export default async function ParticipantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const admin = createAdminClient();

  const [{ data: participant }, { data: payments }, { data: activity }] = await Promise.all([
    admin.from("participants").select("*").eq("id", id).maybeSingle(),
    admin.from("payments").select("*").eq("participant_id", id).order("created_at"),
    admin.from("audit_logs").select("*").eq("entity_type", "participant").eq("entity_id", id).order("created_at"),
  ]);
  if (!participant) notFound();
  const p = participant as Participant;
  const paymentList = (payments as Payment[]) ?? [];
  const activityList = (activity as AuditLog[]) ?? [];
  const canManage = ["super_admin", "event_manager"].includes(profile.role);

  const fields: [string, string][] = [
    ["Full Name", p.full_name],
    ["BIB Name", p.bib_name ?? "—"],
    ["Date of Birth", p.date_of_birth ?? "—"],
    ["Age", p.age !== null ? String(p.age) : "—"],
    ["Gender", p.gender ?? "—"],
    ["Blood Group", p.blood_group ?? "—"],
    ["Govt ID Number", p.government_id_number ?? "—"],
    ["Mobile", p.mobile_number],
    ["Email", p.email ?? "—"],
    ["Emergency Contact", `${p.emergency_contact_name ?? "—"} (${p.emergency_relationship ?? "—"}) · ${p.emergency_phone ?? ""}`],
    ["Address", p.residential_address ?? "—"],
    ["Medical Conditions", p.medical_conditions ?? "—"],
    ["Allergy", p.allergy ?? "—"],
    ["Asthma", p.asthma ? "Yes" : "No"],
    ["Regular Medication", p.regular_medication ?? "—"],
    ["Estimated Finish", p.estimated_finish_time ?? "—"],
    ["Running Club", p.running_club ?? "—"],
    ["Guardian", p.guardian_name ? `${p.guardian_name} (${p.guardian_relationship ?? "—"}) · ${p.guardian_mobile ?? ""} · ID: ${p.guardian_id_number ?? "—"} · Present: ${p.guardian_presence ? "Yes" : "No"}` : "—"],
    ["Declaration Accepted", p.declaration_accepted ? "Yes" : "No"],
    ["Registered On", formatDateTime(p.created_at)],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/participants" className="mb-1 inline-flex items-center gap-1 text-xs text-brand-navy/50 hover:text-brand-navy">
            <ArrowLeft className="h-3.5 w-3.5" /> All participants
          </Link>
          <h1 className="font-display text-2xl font-bold">{p.full_name}</h1>
          <p className="text-sm text-brand-navy/55">
            {p.registration_id} · BIB {p.bib_number ?? "unassigned"} ·{" "}
            <Badge variant={p.registration_status}>{p.registration_status.replace(/_/g, " ")}</Badge>{" "}
            <Badge variant={p.payment_status}>{p.payment_status.replace(/_/g, " ")}</Badge>
          </p>
        </div>
        <div className="flex gap-2">
          <a href={`/api/receipts/${p.registration_id}`} target="_blank" rel="noopener">
            <span className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-red px-4 text-sm font-semibold text-white hover:bg-brand-red/90">
              <Download className="h-4 w-4" /> Receipt PDF
            </span>
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>1 · Participant Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-brand-navy/45">{label}</dt>
                    <dd className="mt-0.5 break-words text-sm font-medium">{value}</dd>
                  </div>
                ))}
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-brand-navy/45">Race Category</dt>
                  <dd className="mt-0.5">
                    <QuickEditField participantId={p.id} field="race_category" label="Race Category" initial={p.race_category ?? ""} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-brand-navy/45">T-shirt Size</dt>
                  <dd className="mt-0.5">
                    <QuickEditField participantId={p.id} field="t_shirt_size" label="T-shirt" initial={p.t_shirt_size ?? ""} />
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2 · Registration Form & Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <DocList participantId={p.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>3 · Activity History</CardTitle>
            </CardHeader>
            <CardContent>
              {activityList.length === 0 ? (
                <p className="text-sm text-brand-navy/50">No recorded activity yet.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {activityList.map((a) => (
                    <li key={a.id} className="flex items-start gap-2 rounded-lg bg-brand-navy/[0.03] px-3 py-2">
                      <span className="text-xs text-brand-navy/50">{formatDateTime(a.created_at)}</span>
                      <span className="font-medium capitalize">{a.action.replace(/_/g, " ")}</span>
                      {a.details ? (
                        <span className="ml-auto text-xs text-brand-navy/50">{JSON.stringify(a.details)}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Admin Controls</CardTitle>
            </CardHeader>
            <CardContent>
              <ParticipantActions
                participantId={p.id}
                registrationStatus={p.registration_status}
                bibNumber={p.bib_number}
                adminRemarks={p.admin_remarks}
                registrationFee={p.registration_fee !== null ? Number(p.registration_fee) : null}
                canManage={canManage}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Records</CardTitle>
            </CardHeader>
            <CardContent>
              {paymentList.length === 0 ? (
                <p className="text-sm text-brand-navy/50">
                  No payments recorded. Fee: {formatInr(p.registration_fee)}
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {paymentList.map((pay) => (
                    <li key={pay.id} className="rounded-lg bg-brand-navy/[0.03] px-3 py-2">
                      <p className="font-medium">
                        {formatInr(Number(pay.amount))} · {pay.payment_method.toUpperCase()}{" "}
                        <Badge variant={pay.payment_status === "completed" ? "approved" : "pending"}>
                          {pay.payment_status}
                        </Badge>
                      </p>
                      <p className="text-xs text-brand-navy/50">
                        Txn: {pay.transaction_id ?? "—"} · {formatDateTime(pay.paid_at ?? pay.created_at)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
