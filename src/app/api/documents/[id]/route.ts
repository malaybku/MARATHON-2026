import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth/session";
import { getAuthorizedDocumentUrl } from "@/lib/storage/documents";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const allowed = ["super_admin", "event_manager", "registration_operator"];
  const result = await getAuthorizedDocumentUrl(id, allowed, profile.role);
  if (!result) {
    return NextResponse.json(
      { error: "Not authorized to access this document." },
      { status: 403 }
    );
  }
  return NextResponse.json({ url: result.url, filename: result.doc.original_filename });
}
