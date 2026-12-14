import { z } from "zod";

// VIP Tech Roundtable onboarding (outbound-only, 90-day dinner program).
// Field list follows "Client Onboarding Form – VIP Roundtable Review (Redlined)",
// approved by Mike on 2026-12-14.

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

  // Step 3 — Offer & Positioning
  product_or_service: required(),
  differentiator: required(),
  exclusions: required(),

  // Step 4 — Outbound Marketing
  lead_handoff_name: required("Name is required"),
  lead_handoff_email: z.string().email("Please enter a valid email address"),
  outreach_guidelines: required(),
  linkedin_name: required("Name is required"),
  linkedin_url: flexibleUrl("Please enter a valid LinkedIn URL"),
  linkedin_username: required("Username is required"),
  linkedin_password: required("Password is required"),

  // Step 5 — VIP Roundtable Event & Tech Setup
  event_city_and_date: required(),
  venue_ideas: optional(),
  roundtable_theme: required(),
  dream_invite_list: optional(),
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
  3: ["product_or_service", "differentiator", "exclusions"],
  4: [
    "lead_handoff_name",
    "lead_handoff_email",
    "outreach_guidelines",
    "linkedin_name",
    "linkedin_url",
    "linkedin_username",
    "linkedin_password",
  ],
  5: [
    "event_city_and_date",
    "venue_ideas",
    "roundtable_theme",
    "dream_invite_list",
    "host_bio",
    "host_headshot_link",
    "logo_files_link",
    "website_tech_contact",
    "chatbot_faqs",
  ],
  6: [],
};

export const vipDefaultValues: VipRoundtableFormData = Object.fromEntries(
  Object.keys(vipRoundtableSchema.shape).map((key) => [key, ""])
) as VipRoundtableFormData;
