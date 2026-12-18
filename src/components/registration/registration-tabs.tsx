"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { RegistrationForm } from "@/components/registration/registration-form";
import { OfflineUploadForm } from "@/components/registration/offline-upload-form";

interface Props {
  eventId: string;
  raceCategories: string[];
  tshirtSizes: string[];
  minimumAge: number | null;
  registrationOpen: boolean;
  registrationFee: number | null;
}

export function RegistrationTabs(props: Props) {
  const [tab, setTab] = useState<"online" | "offline">("online");

  return (
    <div>
      <div className="mx-auto mb-8 grid w-full max-w-md grid-cols-2 rounded-xl bg-white p-1 shadow-sm">
        <button
          type="button"
          onClick={() => setTab("online")}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-semibold transition",
            tab === "online" ? "bg-brand-red text-white shadow" : "text-brand-navy/60"
          )}
        >
          Online Registration
        </button>
        <button
          type="button"
          onClick={() => setTab("offline")}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-semibold transition",
            tab === "offline" ? "bg-brand-blue text-white shadow" : "text-brand-navy/60"
          )}
        >
          Upload Scanned Form
        </button>
      </div>
      {tab === "online" ? (
        <RegistrationForm {...props} />
      ) : (
        <OfflineUploadForm eventId={props.eventId} raceCategories={props.raceCategories} />
      )}
    </div>
  );
}
