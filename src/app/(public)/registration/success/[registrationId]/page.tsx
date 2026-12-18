import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatInr } from "@/lib/utils";
import type { Participant } from "@/types/database";
import { CheckCircle2, Download, Printer, ShieldCheck } from "lucide-react";
import { PrintButton } from "@/components/registration/print-button";

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  params,
}: {
  params: Promise<{ registrationId: string }>;
}) {
  const { registrationId } = await params;
  const admin = createAdminClient();
  const { data } = await admin
    .from("participants")
    .select("*")
    .eq("registration_id", decodeURIComponent(registrationId))
    .maybeSingle();
  if (!data) notFound();
  const p = data as Participant;

  return (
    <div className="pt-16">
      <section className="hero-gradient py-14 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-brand-green" />
        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Registration Submitted!
        </h1>
        <p className="mt-2 text-white/75">
          আপনার নিবন্ধন সফলভাবে জমা হয়েছে। / Your registration has been received.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-brand-navy/10 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-brand-navy/55">Registration ID</p>
              <p className="font-display text-2xl font-bold text-brand-red">{p.registration_id}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-brand-navy/55">BIB Number</p>
              <p className="font-display text-2xl font-bold text-brand-blue">
                {p.bib_number ?? "Assigned after approval"}
              </p>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ["Participant Name", p.full_name],
              ["Race Category", p.race_category ?? "—"],
              ["T-shirt Size", p.t_shirt_size ?? "—"],
              ["Mobile Number", p.mobile_number],
              ["Registration Status", ""],
              ["Payment Status", ""],
              ["Registration Fee", formatInr(p.registration_fee)],
              ["Submitted On", formatDateTime(p.created_at)],
            ].map(([label, value], i) => (
              <div key={label} className="rounded-xl bg-brand-navy/[0.03] px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-wider text-brand-navy/50">
                  {label}
                </dt>
                <dd className="mt-0.5 font-medium">
                  {i === 4 ? <Badge variant={p.registration_status}>{p.registration_status.replace(/_/g, " ")}</Badge>
                    : i === 5 ? <Badge variant={p.payment_status}>{p.payment_status.replace(/_/g, " ")}</Badge>
                    : value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex items-start gap-2 rounded-xl bg-brand-blue/5 p-4 text-sm text-brand-blue">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              Save your Registration ID. You will receive status updates on your mobile /
              email. Verify any time on the public verification page by scanning the QR code
              on your receipt.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 no-print">
            <a href={`/api/receipts/${p.registration_id}`} target="_blank" rel="noopener">
              <span className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-red px-6 text-sm font-semibold text-white shadow hover:bg-brand-red/90">
                <Download className="h-4 w-4" /> DOWNLOAD PDF
              </span>
            </a>
            <PrintButton />
            <Link
              href={`/verify?reg=${p.registration_id}`}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-brand-navy/15 bg-white px-6 text-sm font-semibold hover:bg-brand-navy/5"
            >
              <ShieldCheck className="h-4 w-4" /> VERIFY REGISTRATION
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
