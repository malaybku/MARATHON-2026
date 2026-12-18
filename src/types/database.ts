export type AdminRole =
  | "super_admin"
  | "event_manager"
  | "registration_operator";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: AdminRole;
  created_at: string;
  updated_at: string;
}

export interface EventRow {
  id: string;
  event_name: string;
  event_year: number;
  event_date: string | null;
  reporting_time: string | null;
  starting_time: string | null;
  starting_point: string | null;
  finishing_point: string | null;
  description: string | null;
  registration_open: boolean;
  registration_close: string | null;
  registration_fee: number | null;
  logo_url: string | null;
  banner_url: string | null;
  minimum_age: number | null;
  created_at: string;
  updated_at: string;
}

export interface RouteLocation {
  id: string;
  event_id: string;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  sequence_order: number;
  description: string | null;
  is_start: boolean;
  is_finish: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface RoutePath {
  id: string;
  event_id: string;
  geometry: number[][][];
  distance_meters: number | null;
  duration_seconds: number | null;
  is_verified: boolean;
  updated_at: string;
}

export type RegistrationStatus =
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "payment_pending"
  | "payment_completed";

export type PaymentStatus =
  | "not_required"
  | "pending"
  | "completed"
  | "refunded";

export type DocumentType =
  | "scanned_registration_form"
  | "participant_photo"
  | "age_proof"
  | "guardian_id"
  | "participant_signature"
  | "guardian_signature"
  | "medical_document";

export interface Participant {
  id: string;
  registration_id: string;
  bib_number: string | null;
  event_id: string;
  full_name: string;
  bib_name: string | null;
  date_of_birth: string | null;
  age: number | null;
  gender: "male" | "female" | "other" | null;
  blood_group: string | null;
  government_id_number: string | null;
  mobile_number: string;
  email: string | null;
  emergency_contact_name: string | null;
  emergency_relationship: string | null;
  emergency_phone: string | null;
  residential_address: string | null;
  medical_conditions: string | null;
  allergy: string | null;
  asthma: boolean;
  regular_medication: string | null;
  race_category: string | null;
  t_shirt_size: "XS" | "S" | "M" | "L" | "XL" | "XXL" | null;
  estimated_finish_time: string | null;
  previous_timing_link: string | null;
  running_club: string | null;
  guardian_name: string | null;
  guardian_relationship: string | null;
  guardian_mobile: string | null;
  guardian_id_number: string | null;
  guardian_presence: boolean | null;
  participant_signature_document_id: string | null;
  guardian_signature_document_id: string | null;
  declaration_accepted: boolean;
  registration_status: RegistrationStatus;
  payment_status: PaymentStatus;
  registration_fee: number | null;
  admin_remarks: string | null;
  bib_assigned: boolean;
  created_at: string;
  updated_at: string;
}

export interface UploadedDocument {
  id: string;
  participant_id: string;
  document_type: DocumentType;
  original_filename: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  uploaded_by: string;
  created_at: string;
}

export interface GalleryImage {
  id: string;
  event_id: string;
  image_path: string;
  title: string | null;
  category: string;
  sort_order: number;
  created_at: string;
}

export interface Payment {
  id: string;
  participant_id: string;
  amount: number;
  payment_method: "upi" | "card" | "cash" | "other";
  transaction_id: string | null;
  payment_status: "pending" | "completed" | "failed" | "refunded";
  paid_at: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface PublicRegistration {
  registration_id: string;
  bib_number: string | null;
  full_name: string;
  race_category: string | null;
  registration_status: string;
  event_id: string;
  created_at: string;
}
