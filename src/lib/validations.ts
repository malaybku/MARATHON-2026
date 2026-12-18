import { z } from "zod";

export const registrationSchema = z
  .object({
    eventId: z.string().uuid(),
    fullName: z.string().min(2, "Full name is required").max(120),
    bibName: z.string().max(60).optional().or(z.literal("")),
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    gender: z.enum(["male", "female", "other"]),
    bloodGroup: z.string().max(8).optional().or(z.literal("")),
    governmentIdNumber: z.string().min(4, "Government ID (Aadhaar) is required").max(30),
    mobileNumber: z
      .string()
      .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid Indian mobile number"),
    email: z.string().email("Enter a valid email").optional().or(z.literal("")),
    emergencyContactName: z.string().min(2, "Emergency contact name is required"),
    emergencyRelationship: z.string().min(2, "Relationship is required"),
    emergencyPhone: z
      .string()
      .regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid emergency phone number"),
    residentialAddress: z.string().min(6, "Full residential address is required"),
    medicalConditions: z.string().max(500).optional().or(z.literal("")),
    allergy: z.string().max(200).optional().or(z.literal("")),
    asthma: z.boolean().default(false),
    regularMedication: z.string().max(200).optional().or(z.literal("")),
    raceCategory: z.string().min(1, "Select a race category"),
    tShirtSize: z.enum(["XS", "S", "M", "L", "XL", "XXL"]),
    estimatedFinishTime: z.string().max(10).optional().or(z.literal("")),
    previousTimingLink: z.string().url("Enter a valid URL").optional().or(z.literal("")),
    runningClub: z.string().max(120).optional().or(z.literal("")),
    declarationAccepted: z.literal(true, {
      errorMap: () => ({ message: "You must accept the health declaration & waiver" }),
    }),
    guardianName: z.string().max(120).optional().or(z.literal("")),
    guardianRelationship: z.enum(["father", "mother", "legal_guardian"]).optional().or(z.literal("")),
    guardianMobile: z.string().optional().or(z.literal("")),
    guardianIdNumber: z.string().max(30).optional().or(z.literal("")),
    guardianPresence: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    const dob = new Date(data.dateOfBirth);
    if (Number.isNaN(dob.getTime())) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["dateOfBirth"], message: "Invalid date of birth" });
      return;
    }
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    if (age < 2 || age > 100) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["dateOfBirth"], message: "Enter a valid date of birth" });
    }
    const isMinor = age < 18;
    if (isMinor) {
      if (!data.guardianName || data.guardianName.length < 2) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["guardianName"], message: "Guardian name is required for participants under 18" });
      }
      if (!data.guardianRelationship) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["guardianRelationship"], message: "Guardian relationship is required" });
      }
      if (!data.guardianMobile || !/^(\+91)?[6-9]\d{9}$/.test(data.guardianMobile)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["guardianMobile"], message: "Valid guardian mobile number is required" });
      }
      if (!data.guardianIdNumber || data.guardianIdNumber.length < 4) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["guardianIdNumber"], message: "Guardian government ID is required" });
      }
    }
  });

export type RegistrationInput = z.input<typeof registrationSchema>;
export type RegistrationData = z.infer<typeof registrationSchema>;

export const ALLOWED_DOC_MIME = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
];

export const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB
