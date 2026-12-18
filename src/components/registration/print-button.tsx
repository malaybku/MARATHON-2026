"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label = "PRINT RECEIPT" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-11 items-center gap-2 rounded-lg border border-brand-navy/15 bg-white px-6 text-sm font-semibold hover:bg-brand-navy/5"
    >
      <Printer className="h-4 w-4" /> {label}
    </button>
  );
}
