"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignaturePad } from "@/components/registration/signature-pad";
import { calculateAge, cn } from "@/lib/utils";
import { registrationSchema, type RegistrationInput } from "@/lib/validations";

const STEPS = [
  "Participant Details",
  "Contact Information",
  "Race Information",
  "Declaration",
  "Minor Consent",
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface Props {
  eventId: string;
  raceCategories: string[];
  tshirtSizes: string[];
  minimumAge: number | null;
  registrationOpen: boolean;
  registrationFee: number | null;
}

export function RegistrationForm({
  eventId,
  raceCategories,
  tshirtSizes,
  minimumAge,
  registrationOpen,
  registrationFee,
}: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [scannedForm, setScannedForm] = useState<File | null>(null);
  const [guardianIdFile, setGuardianIdFile] = useState<File | null>(null);
  const [ageProofFile, setAgeProofFile] = useState<File | null>(null);
  const [participantSignature, setParticipantSignature] = useState<File | null>(null);
  const [guardianSignature, setGuardianSignature] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    watch,
    formState: { errors },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      eventId,
      asthma: false,
      guardianPresence: false,
      declarationAccepted: false as unknown as true,
    },
    mode: "onTouched",
  });

  const dob = watch("dateOfBirth");
  const age = useMemo(() => (dob ? calculateAge(dob) : null), [dob]);
  const isMinor = age !== null && age < 18;

  if (!registrationOpen) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
        <h2 className="mt-3 font-display text-xl font-semibold">Registration is not open yet</h2>
        <p className="mt-2 text-sm text-brand-navy/70">
          The organizers have not opened online registration. Please check back soon or
          contact the organizing committee.
        </p>
      </div>
    );
  }

  if (raceCategories.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
        <h2 className="mt-3 font-display text-xl font-semibold">Race categories are being finalized</h2>
        <p className="mt-2 text-sm text-brand-navy/70">
          The organizing committee will announce the official race categories shortly.
          Once announced, registration opens here automatically.
        </p>
      </div>
    );
  }

  async function next() {
    const fieldsByStep: Record<number, string[]> = {
      0: ["fullName", "dateOfBirth", "gender", "governmentIdNumber"],
      1: ["mobileNumber", "emergencyContactName", "emergencyRelationship", "emergencyPhone", "residentialAddress"],
      2: ["raceCategory", "tShirtSize"],
      3: ["declarationAccepted"],
    };
    const fields = fieldsByStep[step] ?? [];
    if (step === 0) {
      const valid = await trigger(["fullName", "dateOfBirth", "gender", "governmentIdNumber"]);
      if (!valid) return;
      if (!photo) {
        setServerError("Please attach a passport-size photo (JPG/PNG, max 5 MB).");
        return;
      }
    } else {
      const valid = await trigger(fields as never);
      if (!valid) return;
    }
    if (step === 1) {
      const valid1 = await trigger(["mobileNumber", "emergencyContactName", "emergencyRelationship", "emergencyPhone", "residentialAddress"]);
      if (!valid1) return;
    }
    setServerError(null);
    setStep((s) => s + 1);
  }

  async function onSubmit(data: RegistrationInput) {
    setSubmitting(true);
    setServerError(null);
    try {
      const fd = new FormData();
      fd.append(
        "payload",
        JSON.stringify({ mode: "online", data })
      );
      if (photo) fd.append("participant_photo", photo);
      if (scannedForm) fd.append("scanned_registration_form", scannedForm);
      if (guardianIdFile) fd.append("guardian_id", guardianIdFile);
      if (ageProofFile) fd.append("age_proof", ageProofFile);
      if (participantSignature) fd.append("participant_signature", participantSignature);
      if (guardianSignature) fd.append("guardian_signature", guardianSignature);

      const res = await fetch("/api/registration", { method: "POST", body: fd });
      const body = await res.json();
      if (!res.ok) {
        setServerError(body.error ?? "Registration failed. Please try again.");
        setSubmitting(false);
        return;
      }
      router.push(`/registration/success/${body.registrationId}`);
    } catch {
      setServerError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  const err = (msg?: string) =>
    msg ? <p className="mt-1 text-xs font-medium text-red-600">{msg}</p> : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-brand-navy/10 bg-white p-6 shadow-sm sm:p-8">
      <ol className="mb-8 flex flex-wrap items-center gap-2 text-xs">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full font-bold",
                i < step
                  ? "bg-brand-green text-white"
                  : i === step
                    ? "bg-brand-red text-white"
                    : "bg-brand-navy/10 text-brand-navy/50"
              )}
            >
              {i + 1}
            </span>
            <span className={cn("font-medium", i === step ? "text-brand-navy" : "text-brand-navy/50")}>
              {s}
            </span>
            {i < STEPS.length - 1 && <span className="mx-1 text-brand-navy/20">—</span>}
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
        >
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="fullName">Full Name (as on certificate) *</Label>
                <Input id="fullName" placeholder="e.g. Arjun Pramanik" {...register("fullName")} />
                {err(errors.fullName?.message)}
              </div>
              <div>
                <Label htmlFor="bibName">Name for BIB</Label>
                <Input id="bibName" placeholder="Name printed on your BIB" {...register("bibName")} />
                {err(errors.bibName?.message)}
              </div>
              <div>
                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
                {err(errors.dateOfBirth?.message)}
              </div>
              <div>
                <Label>Age (auto-calculated)</Label>
                <Input value={age !== null ? `${age} years` : ""} disabled readOnly />
              </div>
              <div>
                <Label>Gender *</Label>
                <Select {...register("gender")} defaultValue="">
                  <option value="" disabled>Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Select>
                {err(errors.gender?.message)}
              </div>
              <div>
                <Label>Blood Group</Label>
                <Select {...register("bloodGroup")} defaultValue="">
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="govId">Government ID Number (Aadhaar) *</Label>
                <Input id="govId" placeholder="Aadhaar / other govt. ID" {...register("governmentIdNumber")} />
                {err(errors.governmentIdNumber?.message)}
              </div>
              <div>
                <Label>
                  Passport-size Photo * <span className="font-normal text-brand-navy/50">(35mm × 45mm, JPG/PNG)</span>
                </Label>
                <Input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="mobile">WhatsApp Mobile Number *</Label>
                <Input id="mobile" placeholder="10-digit mobile" {...register("mobileNumber")} />
                {err(errors.mobileNumber?.message)}
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
                {err(errors.email?.message)}
              </div>
              <div>
                <Label htmlFor="ecName">Emergency Contact Name *</Label>
                <Input id="ecName" {...register("emergencyContactName")} />
                {err(errors.emergencyContactName?.message)}
              </div>
              <div>
                <Label htmlFor="ecRel">Emergency Relationship *</Label>
                <Input id="ecRel" placeholder="e.g. Father, Spouse" {...register("emergencyRelationship")} />
                {err(errors.emergencyRelationship?.message)}
              </div>
              <div>
                <Label htmlFor="ecPhone">Emergency Phone *</Label>
                <Input id="ecPhone" {...register("emergencyPhone")} />
                {err(errors.emergencyPhone?.message)}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="address">Full Residential Address (city, state, PIN) *</Label>
                <Textarea id="address" {...register("residentialAddress")} />
                {err(errors.residentialAddress?.message)}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="medical">
                  Allergy, Asthma, illness or regular medication details (write &ldquo;নেই&rdquo; if none)
                </Label>
                <Textarea id="medical" {...register("medicalConditions")} />
              </div>
              <div>
                <Label htmlFor="allergy">Allergy details</Label>
                <Input id="allergy" {...register("allergy")} />
              </div>
              <div>
                <Label htmlFor="medication">Regular medication</Label>
                <Input id="medication" {...register("regularMedication")} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 rounded" {...register("asthma")} />
                I have Asthma / breathing condition
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Race Category *</Label>
                <Select {...register("raceCategory")} defaultValue="">
                  <option value="" disabled>Select race category</option>
                  {raceCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
                {err(errors.raceCategory?.message)}
              </div>
              <div>
                <Label>T-shirt Size (Unisex) *</Label>
                <Select {...register("tShirtSize")} defaultValue="">
                  <option value="" disabled>Select size</option>
                  {tshirtSizes.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
                {err(errors.tShirtSize?.message)}
              </div>
              <div>
                <Label htmlFor="eft">Estimated Finish Time (HH:MM)</Label>
                <Input id="eft" placeholder="e.g. 01:45" {...register("estimatedFinishTime")} />
              </div>
              <div>
                <Label htmlFor="ptl">Previous Timing Link (21.1 / 42.2 km)</Label>
                <Input id="ptl" placeholder="https://…" {...register("previousTimingLink")} />
                {err(errors.previousTimingLink?.message)}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="club">School / Running Club / Organization (optional)</Label>
                <Input id="club" {...register("runningClub")} />
              </div>
              {registrationFee !== null && registrationFee > 0 && (
                <p className="rounded-lg bg-brand-blue/5 px-4 py-3 text-sm font-medium text-brand-blue sm:col-span-2">
                  Registration fee: ₹{registrationFee.toLocaleString("en-IN")} — payable to the
                  organizing committee (UPI / Card / Cash). Payment is verified by the admin team.
                </p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="font-bengali rounded-xl bg-brand-navy/[0.03] p-4 text-sm leading-relaxed">
                আমি এতদ্বারা ঘোষণা করছি যে আমি শারীরিকভাবে সুস্থ এবং এই দৌড়ে অংশগ্রহণের জন্য পর্যাপ্ত
                প্রশিক্ষণ নিয়েছি। দূরপাল্লার দৌড়ের সাথে যুক্ত ঝুঁকি সম্পর্কে আমি অবগত এবং ইভেন্ট
                চলাকালীন যেকোনো আঘাত, অসুস্থতা বা ক্ষতির সম্পূর্ণ দায়ভার স্বেচ্ছায় গ্রহণ করছি। আমি
                আয়োজক, স্পনসর ও স্বেচ্ছাসেবকদের সকল দায় থেকে অব্যাহতি দিচ্ছি, নিজ খরচে জরুরি চিকিৎসার
                অনুমতি দিচ্ছি এবং প্রচারমূলক কাজে আমার ছবি বা ভিডিও ব্যবহারের সম্মতি প্রদান করছি।
              </div>
              <Controller
                control={control}
                name="declarationAccepted"
                render={({ field }) => (
                  <label className="flex items-start gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 rounded"
                      checked={field.value === true}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                    <span>
                      I have read and accept the Health Declaration &amp; Liability Waiver above. *
                    </span>
                  </label>
                )}
              />
              {err(errors.declarationAccepted?.message as string)}
              <SignaturePad onChange={setParticipantSignature} label="Participant Signature (draw below)" />
              <div>
                <Label>Scanned Registration Form (optional for online registration)</Label>
                <p className="mb-1.5 text-xs text-brand-navy/50">
                  PDF / JPG / PNG, max 10 MB — for participants who also filled the printed form.
                </p>
                <Input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={(e) => setScannedForm(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              {!isMinor ? (
                <div className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
                  <ShieldCheck className="mb-1 inline h-5 w-5" /> You are 18 or above — no guardian
                  consent is required. Proceed to submit.
                </div>
              ) : (
                <>
                  <div className="rounded-xl bg-amber-50 p-4 text-sm font-medium text-amber-800">
                    <AlertTriangle className="mb-1 inline h-5 w-5" /> Participants under 18 must
                    complete the guardian consent section (অভিভাবকের সম্মতি), as per the official form.
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>Guardian Full Name *</Label>
                      <Input {...register("guardianName")} />
                      {err(errors.guardianName?.message)}
                    </div>
                    <div>
                      <Label>Guardian Relationship *</Label>
                      <Select {...register("guardianRelationship")} defaultValue="">
                        <option value="" disabled>Select relationship</option>
                        <option value="father">পিতা / Father</option>
                        <option value="mother">মাতা / Mother</option>
                        <option value="legal_guardian">আইনগত অভিভাবক / Legal Guardian</option>
                      </Select>
                      {err(errors.guardianRelationship?.message)}
                    </div>
                    <div>
                      <Label>Guardian Mobile *</Label>
                      <Input {...register("guardianMobile")} />
                      {err(errors.guardianMobile?.message)}
                    </div>
                    <div>
                      <Label>Guardian Government ID Number *</Label>
                      <Input {...register("guardianIdNumber")} />
                      {err(errors.guardianIdNumber?.message)}
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="h-4 w-4 rounded" {...register("guardianPresence")} />
                      Guardian will be present at the venue (অনুষ্ঠানস্থলে অভিভাবক উপস্থিত থাকবেন)
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>Age Proof upload *</Label>
                      <p className="mb-1.5 text-xs text-brand-navy/50">Birth certificate / school ID (PDF/JPG/PNG)</p>
                      <Input
                        type="file"
                        accept="application/pdf,image/jpeg,image/png"
                        onChange={(e) => setAgeProofFile(e.target.files?.[0] ?? null)}
                      />
                    </div>
                    <div>
                      <Label>Guardian ID upload *</Label>
                      <p className="mb-1.5 text-xs text-brand-navy/50">Aadhaar / voter card copy (PDF/JPG/PNG)</p>
                      <Input
                        type="file"
                        accept="application/pdf,image/jpeg,image/png"
                        onChange={(e) => setGuardianIdFile(e.target.files?.[0] ?? null)}
                      />
                    </div>
                  </div>
                  <SignaturePad onChange={setGuardianSignature} label="Guardian Signature (পিতা / মাতা / অভিভাবকের স্বাক্ষর)" />
                </>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {serverError && (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {serverError}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || submitting}
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        {step < 4 ? (
          <Button type="button" onClick={next} variant="primary">
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
              </>
            ) : (
              "Submit Registration"
            )}
          </Button>
        )}
      </div>
    </form>
  );
}
