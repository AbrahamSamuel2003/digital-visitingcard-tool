import { z } from "zod";

export const VISIBILITY_FIELDS = [
  "phone",
  "whatsapp",
  "email",
  "website",
  "companyUrl",
  "address",
  "linkedin",
  "instagram",
  "facebook",
  "twitterX",
  "bio",
] as const;

export type VisibilityField = (typeof VISIBILITY_FIELDS)[number];

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("http://") ||
      val.startsWith("https://") ||
      val.startsWith("/"),
    "Must be a valid URL starting with http:// or https://"
  )
  .optional()
  .or(z.literal(""));

export const profileSchema = z.object({
  id: z.string().optional(),
  profileLabel: z.string().trim().min(1).max(60).default("Primary Profile"),
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  designation: z.string().trim().max(100).optional().or(z.literal("")),
  companyName: z.string().trim().max(100).optional().or(z.literal("")),
  department: z.string().trim().max(100).optional().or(z.literal("")),
  profileImage: optionalUrl,
  companyLogo: optionalUrl,
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  whatsapp: z.string().trim().max(30).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .optional()
    .or(z.literal("")),
  website: optionalUrl,
  companyUrl: optionalUrl,
  address: z.string().trim().max(250).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  state: z.string().trim().max(80).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  bio: z.string().trim().max(600).optional().or(z.literal("")),
  linkedin: optionalUrl,
  instagram: optionalUrl,
  facebook: optionalUrl,
  twitterX: optionalUrl,
  visibility: z.record(z.string(), z.boolean()).optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;

