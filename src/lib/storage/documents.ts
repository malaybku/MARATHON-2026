import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET_MAP: Record<string, string> = {
  participant_photo: "participant-photos",
  scanned_registration_form: "participant-documents",
  age_proof: "participant-documents",
  guardian_id: "participant-documents",
  participant_signature: "participant-documents",
  guardian_signature: "participant-documents",
  medical_document: "participant-documents",
};

export function bucketForType(documentType: string): string {
  return BUCKET_MAP[documentType] ?? "participant-documents";
}

export function buildStoragePath(
  eventId: string,
  participantId: string,
  documentType: string,
  filename: string
): string {
  const bucket = bucketForType(documentType);
  const ext = filename.includes(".") ? filename.slice(filename.lastIndexOf(".")) : "";
  return `${bucket}/${eventId}/${participantId}/${documentType}/${Date.now()}${ext}`;
}

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);
const MAX_SIZE = 10 * 1024 * 1024;

export async function saveDocument(
  file: File,
  eventId: string,
  participantId: string,
  documentType: string,
  uploadedBy = "public"
): Promise<{ id: string; storage_path: string }> {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error(`Unsupported file type: ${file.type}. Allowed: PDF, JPG, PNG.`);
  }
  if (file.size > MAX_SIZE) {
    throw new Error("File exceeds the 10 MB limit.");
  }
  const storagePath = buildStoragePath(eventId, participantId, documentType, file.name);
  const admin = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await admin.storage.from(bucketForType(documentType))
    .upload(storagePath.replace(/^[^/]+\//, ""), buffer, {
      contentType: file.type,
      upsert: false,
    });
  if (error) throw new Error(`Storage upload failed: ${error.message}`);
  const { data, error: dbError } = await admin
    .from("uploaded_documents")
    .insert({
      participant_id: participantId,
      document_type: documentType,
      original_filename: file.name,
      storage_path: storagePath,
      mime_type: file.type,
      file_size: file.size,
      uploaded_by: uploadedBy,
    })
    .select("id, storage_path")
    .single();
  if (dbError) throw new Error(`Document record failed: ${dbError.message}`);
  return data as { id: string; storage_path: string };
}

/**
 * Server-side authorization + signed URL for a private document.
 */
export async function getAuthorizedDocumentUrl(
  documentId: string,
  allowedRoles: string[],
  userRole: string | null
): Promise<{ url: string; doc: { original_filename: string; mime_type: string } } | null> {
  if (!userRole || !allowedRoles.includes(userRole)) return null;
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("uploaded_documents")
    .select("storage_path, original_filename, mime_type")
    .eq("id", documentId)
    .single();
  if (!doc) return null;
  const [bucket, ...rest] = doc.storage_path.split("/");
  const { data, error } = await admin.storage.from(bucket)
    .createSignedUrl(rest.join("/"), 120, { download: true });
  if (error || !data) return null;
  return { url: data.signedUrl, doc };
}
