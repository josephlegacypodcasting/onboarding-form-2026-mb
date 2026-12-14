import { z } from "zod";

// VIP Tech Roundtable onboarding (outbound-only, 90-day dinner program).
// Field list follows the redlined review approved by Mike (2026-12-14) and
// Anna & Mike's second round of edits (same day).

export const VIP_FORM_TYPE = "VIP Roundtable Onboarding Form";

const required = (message = "This field is required") =>
  z.string().trim().min(1, message);
const optional = () => z.string().optional().or(z.literal(""));

// Lenient URL validation: accepts site.com, www.site.com, http(s)://site.com, etc.
const flexibleUrl = (message = "Please enter a valid URL (e.g. site.com)") =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine(
      (value) => /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(value),
      { message }
    );

export const attendeeSchema = z.object({
  name: required("Name is required"),
  email: z.string().trim().email("Please enter a valid email address"),
});
export type Attendee = z.infer<typeof attendeeSchema>;

// A file already uploaded to the private `vip-uploads` bucket.
export const uploadedFileSchema = z.object({
  name: z.string(),
  path: z.string(),
  size: z.number(),
});
export type UploadedFile = z.infer<typeof uploadedFileSchema>;

export const VIP_UPLOAD_MAX_FILES = 5;
export const VIP_UPLOAD_MAX_BYTES = 10 * 1024 * 1024;

export const vipRoundtableSchema = z.object({
  // Step 1 — Contact & Company
  email: z.string().email("Please enter a valid email address"),
  name: required("Name is required"),
  company_name: required("Company name is required"),
  phone: required("Phone number is required"),
  address: required("Address is required"),
  website: flexibleUrl(),
  company_linkedin: optional(),

  // Step 2 — Ideal Client Profile
  target_industries: required(),
  target_revenue_range: required(),
  target_company_size: required(),
  target_geography: required(),
  other_targeting_preferences: optional(),
  target_job_titles: required(),
  key_pain_points: required(),

  // Step 3 — Core Offering, Differentiation & Exclusions
  product_or_service: required(),
  differentiator: required(),
  competitors: required(),
  customer_dnc_list: z.array(uploadedFileSchema).max(VIP_UPLOAD_MAX_FILES).default([]),

  // Step 4 — The Core Engine (outbound)
  dinner_attendees: z
    .array(attendeeSchema)
    .min(1, "Please add at least one attendee"),
  linkedin_name: required("Name is required"),
  linkedin_url: flexibleUrl("Please enter a valid LinkedIn URL"),
  linkedin_username: required("Username is required"),
  linkedin_password: required("Password is required"),

  // Step 5 — VIP Roundtable Event & Tech Setup
  target_city: required(),
  restaurant_preferences: required(),
  roundtable_theme: required(),
  pipeline_invites: optional(),
  host_bio: required(),
  host_headshot_link: required("Please add a link to the headshot"),
  logo_files_link: required("Please add a link to the logo files"),
  website_tech_contact: required(),
  chatbot_faqs: optional(),

  // Step 6 — Final Steps
  additional_info: optional(),
});

export type VipRoundtableFormData = z.infer<typeof vipRoundtableSchema>;

export const VIP_TOTAL_STEPS = 6;

// Fields validated when leaving each step.
export const VIP_STEP_FIELDS: Record<number, (keyof VipRoundtableFormData)[]> = {
  1: ["email", "name", "company_name", "phone", "address", "website", "company_linkedin"],
  2: [
    "target_industries",
    "target_revenue_range",
    "target_company_size",
    "target_geography",
    "other_targeting_preferences",
    "target_job_titles",
    "key_pain_points",
  ],
  3: ["product_or_service", "differentiator", "competitors", "customer_dnc_list"],
  4: [
    "dinner_attendees",
    "linkedin_name",
    "linkedin_url",
    "linkedin_username",
    "linkedin_password",
  ],
  5: [
    "target_city",
    "restaurant_preferences",
    "roundtable_theme",
    "pipeline_invites",
    "host_bio",
    "host_headshot_link",
    "logo_files_link",
    "website_tech_contact",
    "chatbot_faqs",
  ],
  6: [],
};

export const vipDefaultValues: VipRoundtableFormData = {
  ...(Object.fromEntries(
    Object.keys(vipRoundtableSchema.shape).map((key) => [key, ""])
  ) as VipRoundtableFormData),
  customer_dnc_list: [],
  dinner_attendees: [{ name: "", email: "" }],
};

// Payload sent to submit-form: attendees flattened to readable strings so
// n8n, Slack and the response page can show them without extra mapping.
export function toVipPayload(data: VipRoundtableFormData) {
  return {
    ...data,
    dinner_attendees: data.dinner_attendees.map((a) => `${a.name.trim()} — ${a.email.trim()}`),
  };
}
