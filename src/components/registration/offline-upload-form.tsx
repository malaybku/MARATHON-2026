"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function OfflineUploadForm({
  eventId,
  raceCategories,
}: {
  eventId: string;
  raceCategories: string[];
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [raceCategory, setRaceCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) return setError("Enter the participant's full name.");
    if (!/^(\+91)?[6-9]\d{9}$/.test(mobile)) return setError("Enter a valid 10-digit mobile number.");
    if (raceCategories.length > 0 && !raceCategory) return setError("Select the race category.");
    if (!file) return setError("Attach the scanned, filled & signed registration form (PDF/JPG/PNG).");
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append(
        "payload",
        JSON.stringify({
          mode: "offline",
          data: { eventId, fullName, mobileNumber: mobile, raceCategory: raceCategory || null },
        })
      );
      fd.append("scanned_registration_form", file);
      const res = await fetch("/api/registration", { method: "POST", body: fd });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Upload failed. Please try again.");
        setSubmitting(false);
        return;
      }
      router.push(`/registration/success/${body.registrationId}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-brand-navy/10 bg-white p-6 shadow-sm sm:p-8">
      <ol className="mb-6 space-y-1 text-sm text-brand-navy/70">
        <li>1. Download the official Bengali registration form.</li>
        <li>2. Print it, fill it and sign it (guardian consent for under-18).</li>
        <li>3. Scan it and upload the copy below (PDF / JPG / PNG, max 10 MB).</li>
      </ol>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="offName">Full Name *</Label>
          <Input id="offName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="offMobile">WhatsApp Mobile Number *</Label>
          <Input id="offMobile" value={mobile} onChange={(e) => setMobile(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <Label>Race Category</Label>
          <Select value={raceCategory} onChange={(e) => setRaceCategory(e.target.value)}>
            <option value="">Select race category (if announced)</option>
            {raceCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label className="flex items-center gap-1.5">
            <UploadCloud className="h-4 w-4" /> Scanned Registration Form *
          </Label>
          <Input
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      )}
      <Button type="submit" className="mt-6" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
          </>
        ) : (
          "Submit Scanned Form"
        )}
      </Button>
    </form>
  );
}
