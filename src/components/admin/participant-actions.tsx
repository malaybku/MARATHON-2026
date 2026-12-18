"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea, Input, Select } from "@/components/ui/input";
import {
  setRegistrationStatus,
  assignBib,
  updateAdminRemarks,
  upsertPayment,
  updateParticipantField,
} from "@/lib/admin/actions";

export function ParticipantActions({
  participantId,
  registrationStatus,
  bibNumber,
  adminRemarks,
  registrationFee,
  canManage,
}: {
  participantId: string;
  registrationStatus: string;
  bibNumber: string | null;
  adminRemarks: string | null;
  registrationFee: number | null;
  canManage: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [remarks, setRemarks] = useState(adminRemarks ?? "");
  const [bib, setBib] = useState(bibNumber ?? "");
  const [amount, setAmount] = useState(registrationFee !== null ? String(registrationFee) : "");
  const [method, setMethod] = useState("upi");
  const [txnId, setTxnId] = useState("");

  async function run(key: string, fn: () => Promise<{ ok?: boolean; error?: string }>) {
    setBusy(key);
    setError(null);
    const res = await fn();
    if (res.error) setError(res.error);
    else router.refresh();
    setBusy(null);
  }

  return (
    <div className="space-y-5">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      )}

      {canManage && (
        <div className="flex flex-wrap gap-2">
          {["approved", "rejected", "under_review"].map((s) => (
            <Button
              key={s}
              size="sm"
              variant={s === "approved" ? "success" : s === "rejected" ? "destructive" : "primary"}
              disabled={busy !== null || registrationStatus === s}
              onClick={() => run(s, () => setRegistrationStatus(participantId, s))}
            >
              {busy === s && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {s === "approved" ? "Approve" : s === "rejected" ? "Reject" : "Mark Under Review"}
            </Button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-brand-navy/60">Assign BIB</label>
          <Input value={bib} onChange={(e) => setBib(e.target.value)} placeholder="BMW-1001" className="w-36" />
        </div>
        <Button
          size="sm"
          variant="outline"
          disabled={busy !== null || !bib}
          onClick={() => run("bib", () => assignBib(participantId, bib))}
        >
          {busy === "bib" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save BIB"}
        </Button>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-brand-navy/60">Admin Remarks</label>
        <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        <Button
          size="sm"
          variant="outline"
          className="mt-2"
          disabled={busy !== null}
          onClick={() => run("remarks", () => updateAdminRemarks(participantId, remarks))}
        >
          {busy === "remarks" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save Remarks"}
        </Button>
      </div>

      {canManage && (
        <div className="rounded-xl border border-brand-navy/10 p-4">
          <p className="mb-3 font-display text-sm font-semibold">Record Payment</p>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-navy/60">Amount (₹)</label>
              <Input value={amount} onChange={(e) => setAmount(e.target.value)} className="w-28" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-navy/60">Method</label>
              <Select value={method} onChange={(e) => setMethod(e.target.value)} className="w-32">
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
                <option value="other">Other</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-navy/60">Transaction ID</label>
              <Input value={txnId} onChange={(e) => setTxnId(e.target.value)} className="w-48" />
            </div>
            <Button
              size="sm"
              variant="success"
              disabled={busy !== null || !amount}
              onClick={() =>
                run("pay", () =>
                  upsertPayment({
                    participantId,
                    amount: Number(amount),
                    paymentMethod: method,
                    transactionId: txnId || null,
                    paymentStatus: "completed",
                  })
                )
              }
            >
              {busy === "pay" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Mark Paid"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function QuickEditField({
  participantId,
  field,
  label,
  initial,
  type = "text",
  options,
}: {
  participantId: string;
  field: string;
  label: string;
  initial: string;
  type?: string;
  options?: string[];
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="h-9"
      />
      <Button
        size="sm"
        variant="ghost"
        disabled={busy || value === initial}
        onClick={async () => {
          setBusy(true);
          await updateParticipantField(participantId, field, options ? value : value);
          router.refresh();
          setBusy(false);
        }}
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save"}
      </Button>
    </div>
  );
}
