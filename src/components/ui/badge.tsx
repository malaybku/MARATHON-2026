import { cn } from "@/lib/utils";
import * as React from "react";

const variants: Record<string, string> = {
  submitted: "bg-blue-50 text-blue-700 border-blue-200",
  under_review: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  payment_pending: "bg-amber-50 text-amber-700 border-amber-200",
  payment_completed: "bg-green-50 text-green-700 border-green-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  neutral: "bg-gray-50 text-gray-600 border-gray-200",
  provisional: "bg-orange-50 text-orange-700 border-orange-200",
  verified: "bg-green-50 text-green-700 border-green-200",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
        variants[variant] ?? variants.neutral,
        className
      )}
      {...props}
    />
  );
}
