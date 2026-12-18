import { NextResponse } from "next/server";
import { renderBengaliFormPdf } from "@/lib/pdf/bengali-form";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  const pdf = await renderBengaliFormPdf();
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'inline; filename="MARATHON-2026-Registration-Form-Bengali.pdf"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
