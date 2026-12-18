"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, Loader2, SearchX, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

interface VerifyResult {
  found: boolean;
  registrationId: string;
  bibNumber: string | null;
  participantName: string;
  raceCategory: string | null;
  registrationStatus: string;
  registeredOn: string;
}

function VerifyInner() {
  const params = useSearchParams();
  const [reg, setReg] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  const lookup = async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setNotFound(false);
    setResult(null);
    try {
      const res = await fetch(`/api/verify?reg=${encodeURIComponent(value.trim())}`);
      if (res.ok) {
        setResult((await res.json()) as VerifyResult);
      } else {
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = params.get("reg");
    if (initial) {
      setReg(initial);
      lookup(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(reg);
        }}
        className="flex gap-3"
      >
        <Input
          value={reg}
          onChange={(e) => setReg(e.target.value)}
          placeholder="e.g. BMWM26-00001"
          aria-label="Registration ID"
        />
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          Verify
        </Button>
      </form>

      {notFound && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <SearchX className="mx-auto h-10 w-10 text-red-400" />
          <p className="mt-2 font-semibold text-red-700">No registration found</p>
          <p className="mt-1 text-sm text-red-600">
            Check the Registration ID printed on your receipt.
          </p>
        </div>
      )}

      {result && (
        <div className="mt-8 rounded-2xl border border-brand-navy/10 bg-white p-8 shadow-sm">
          <BadgeCheck className="h-10 w-10 text-brand-green" />
          <h2 className="mt-2 font-display text-xl font-semibold">Registration Verified</h2>
          <dl className="mt-4 space-y-3">
            <div className="flex justify-between gap-4">
              <dt className="text-sm text-brand-navy/55">Registration ID</dt>
              <dd className="font-semibold">{result.registrationId}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-sm text-brand-navy/55">Participant</dt>
              <dd className="font-semibold">{result.participantName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-sm text-brand-navy/55">BIB Number</dt>
              <dd className="font-semibold">{result.bibNumber ?? "To be assigned"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-sm text-brand-navy/55">Race Category</dt>
              <dd className="font-semibold">{result.raceCategory ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-sm text-brand-navy/55">Status</dt>
              <dd>
                <Badge variant={result.registrationStatus}>
                  {result.registrationStatus.replace(/_/g, " ")}
                </Badge>
              </dd>
            </div>
          </dl>
          <p className="mt-6 text-xs text-brand-navy/45">
            For privacy, only limited registration details are shown publicly.
          </p>
        </div>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="pt-16">
      <section className="hero-gradient py-14 text-center">
        <h1 className="font-display text-4xl font-bold text-white">Verify Registration</h1>
        <p className="mt-3 text-white/70">
          Enter the Registration ID from your receipt or scan its QR code.
        </p>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <Suspense>
          <VerifyInner />
        </Suspense>
      </section>
    </div>
  );
}
