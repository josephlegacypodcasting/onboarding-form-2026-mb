import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import MarketBetterLogoWhite from "@/components/form/MarketBetterLogoWhite";

interface SubmissionLog {
  id: string;
  payload: Record<string, unknown>;
  status: string;
  created_at: string;
}

const VIEW_URL = `${
  import.meta.env.VITE_SUPABASE_URL || ""
}/functions/v1/view-submission`;
const VIEW_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

// Mirrors the 8 steps of the onboarding form.
const SECTIONS: { title: string; fields: string[] }[] = [
  {
    title: "Company Info",
    fields: ["name", "email", "phone", "address", "website", "social_links"],
  },
  {
    title: "Invoicing",
    fields: [
      "legal_name",
      "invoice_emails",
      "billing_email",
      "billing_company_name",
      "billing_address",
      "payment_method",
    ],
  },
  {
    title: "Business Summary",
    fields: [
      "icp_1",
      "icp_2",
      "offer_icp_1",
      "offer_icp_2",
      "differentiator",
      "core_problem",
      "sales_process",
    ],
  },
  {
    title: "Video Content",
    fields: ["camera_people", "unique_expertise", "key_topics", "topics_to_avoid"],
  },
  {
    title: "Socials & Content",
    fields: [
      "top_social_channels",
      "missing_channels",
      "has_blog",
      "blog_link",
      "has_newsletter",
      "newsletter_details",
      "brand_voice",
      "brand_voice_other",
    ],
  },
  {
    title: "Inbound Marketing",
    fields: ["traffic_destination", "lead_magnet", "existing_inbound_assets"],
  },
  {
    title: "Outbound Marketing",
    fields: [
      "testimonials",
      "case_studies",
      "target_company_size",
      "decision_maker_titles",
      "target_geography",
    ],
  },
  {
    title: "Additional Info",
    fields: ["additional_info"],
  },
];

const LABEL_OVERRIDES: Record<string, string> = {
  icp_1: "Primary ICP",
  icp_2: "Secondary ICP",
  offer_icp_1: "Offer for Primary ICP",
  offer_icp_2: "Offer for Secondary ICP",
  camera_people: "Who Will Be On Camera",
  key_topics: "Key Topics to Cover",
  topics_to_avoid: "Topics to Avoid",
  top_social_channels: "Top Social Channels",
  missing_channels: "Channels Not Currently Used",
  has_blog: "Has a Blog",
  has_newsletter: "Has a Newsletter",
  brand_voice: "Brand Voice",
  brand_voice_other: "Brand Voice (Other)",
  traffic_destination: "Where Traffic Should Go",
  lead_magnet: "Lead Magnet",
  existing_inbound_assets: "Existing Inbound Assets",
  target_company_size: "Target Company Size",
  decision_maker_titles: "Decision-Maker Titles",
  target_geography: "Target Geography",
  invoice_emails: "Invoice Emails",
  legal_name: "Full Legal Name",
  billing_company_name: "Billing Company Name (if different)",
  // VIP Roundtable form
  company_linkedin: "Company LinkedIn",
  target_industries: "Target Industries",
  target_revenue_range: "Target Revenue Range",
  other_targeting_preferences: "Other Targeting Preferences",
  target_job_titles: "Target Job Titles",
  key_pain_points: "Key Pain Points Solved",
  product_or_service: "Product / Service",
  exclusions: "Companies / Industries to Exclude",
  competitors: "Competitors",
  customer_dnc_list: "Current Customers & Do Not Contact List",
  dinner_attendees: "Dinner Attendees",
  lead_handoff_name: "Warm Leads & RSVPs — Name",
  lead_handoff_email: "Warm Leads & RSVPs — Email",
  outreach_guidelines: "Outreach Tone, No-Go Topics & Buyer Pains",
  linkedin_name: "LinkedIn Profile Owner",
  linkedin_url: "LinkedIn URL",
  linkedin_username: "LinkedIn Username",
  linkedin_password: "LinkedIn Password",
  event_city_and_date: "Event City & Dinner Date",
  venue_ideas: "Restaurant / Venue Ideas",
  target_city: "Target City",
  restaurant_preferences: "Restaurant Preferences / Exclusions",
  pipeline_invites: "Pipeline Review — Invites",
  roundtable_theme: "Roundtable Theme",
  dream_invite_list: "Priority Invite List",
  host_bio: "Host Bio",
  host_headshot_link: "Host Headshot",
  logo_files_link: "Logo Files",
  website_tech_contact: "Website / RB2B Tech Contact",
  chatbot_faqs: "AI Chatbot FAQs",
};

const VIP_FORM_TYPE = "VIP Roundtable Onboarding Form";

// Mirrors the 6 steps of the VIP Roundtable form (/vip-roundtable).
const VIP_SECTIONS: { title: string; fields: string[] }[] = [
  {
    title: "Business Information",
    fields: ["email", "company_name", "phone", "address", "website", "company_linkedin"],
  },
  {
    title: "Ideal Client Profile",
    fields: [
      "target_industries",
      "target_revenue_range",
      "target_company_size",
      "target_geography",
      "other_targeting_preferences",
      "target_job_titles",
      "key_pain_points",
    ],
  },
  {
    title: "Core Offering, Differentiation & Exclusions",
    fields: ["product_or_service", "differentiator", "competitors", "customer_dnc_list", "exclusions"],
  },
  {
    title: "Event Information",
    fields: ["dinner_attendees", "lead_handoff_name", "lead_handoff_email", "outreach_guidelines"],
  },
  {
    title: "Outbound — LinkedIn Access",
    fields: ["linkedin_name", "linkedin_url", "linkedin_username", "linkedin_password"],
  },
  {
    title: "VIP Roundtable Event",
    fields: [
      "target_city",
      "restaurant_preferences",
      "roundtable_theme",
      "pipeline_invites",
      "event_city_and_date",
      "venue_ideas",
      "dream_invite_list",
    ],
  },
  {
    title: "Host, Brand & Tech Setup",
    fields: [
      "host_bio",
      "host_headshot_link",
      "logo_files_link",
      "website_tech_contact",
      "chatbot_faqs",
    ],
  },
  {
    title: "Additional Info",
    fields: ["additional_info"],
  },
];

const FILES_URL = `${import.meta.env.VITE_SUPABASE_URL || ""}/functions/v1/get-file-link`;
const FILE_FIELDS = new Set(["customer_dnc_list"]);

interface StoredFile {
  name: string;
  path: string;
  size?: number;
}

// Attachments live in a private bucket: each click asks for a 5-minute download link.
function FileList({ logId, value }: { logId: string; value: unknown }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const files = (Array.isArray(value) ? value : []).filter(
    (f): f is StoredFile => !!f && typeof f === "object" && typeof (f as StoredFile).path === "string"
  );

  const download = async (file: StoredFile) => {
    setBusy(file.path);
    setError(null);
    try {
      const res = await fetch(
        `${FILES_URL}?id=${encodeURIComponent(logId)}&path=${encodeURIComponent(file.path)}`,
        { headers: { apikey: VIEW_KEY, Authorization: `Bearer ${VIEW_KEY}` } }
      );
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.url) throw new Error(result?.error || "Download failed");
      window.open(result.url, "_blank", "noopener");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-1.5">
      {files.map((f) => (
        <button
          key={f.path}
          type="button"
          onClick={() => download(f)}
          disabled={busy === f.path}
          className="block text-left text-[#F04E23] font-semibold underline-offset-2 hover:underline break-all disabled:opacity-60"
        >
          {busy === f.path ? "Preparing download…" : `⬇ ${f.name}`}
        </button>
      ))}
      {error && <p className="text-xs text-[#F04E23]">{error}</p>}
    </div>
  );
}

// Hidden until clicked, so it is not exposed when the page is shared on screen.
const SECRET_FIELDS = new Set(["linkedin_password"]);

function SecretValue({ value }: { value: string }) {
  const [shown, setShown] = useState(false);
  return (
    <span className="inline-flex items-center gap-3">
      <span className="font-mono break-all">{shown ? value : "••••••••"}</span>
      <button
        type="button"
        onClick={() => setShown((v) => !v)}
        className="text-xs font-semibold text-[#5B3FA0] hover:underline print:hidden"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </span>
  );
}
const HIDDEN_FIELDS = new Set(["form_type", "app_origin", "submitted_at", "name"]);

function humanize(key: string) {
  if (LABEL_OVERRIDES[key]) return LABEL_OVERRIDES[key];
  return key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}

function isUrl(value: string) {
  return /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(value.trim());
}

function FieldValue({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value)) {
    const items = value.filter((v) => v !== null && v !== undefined && v !== "");
    if (items.length === 0) return null;
    return (
      <ul className="list-disc pl-5 space-y-1">
        {items.map((v, i) => (
          <li key={i}>
            <FieldValue value={v} />
          </li>
        ))}
      </ul>
    );
  }
  const str = String(value);
  if (isUrl(str)) {
    const href = /^https?:\/\//i.test(str) ? str : `https://${str}`;
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#F04E23] font-semibold underline-offset-2 hover:underline break-words"
      >
        {str}
      </a>
    );
  }
  return <span className="whitespace-pre-wrap break-words">{str}</span>;
}

function Section({
  title,
  fields,
  payload,
  logId,
}: {
  title: string;
  fields: string[];
  payload: Record<string, unknown>;
  logId: string;
}) {
  const visibleFields = fields.filter((key) => {
    const v = payload[key];
    if (v === null || v === undefined || v === "") return false;
    if (Array.isArray(v) && v.length === 0) return false;
    return true;
  });

  if (visibleFields.length === 0) return null;

  return (
    <section className="bg-white border border-[#E4DFEF] rounded-2xl px-6 py-6 sm:px-7 mt-5 print:break-inside-avoid print:shadow-none">
      <h2 className="text-xs uppercase tracking-wider font-bold text-[#5B3FA0] pb-3 mb-4 border-b-2 border-[#E9E6F8]">
        {title}
      </h2>
      <div>
        {visibleFields.map((key, i) => (
          <div
            key={key}
            className={`grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 sm:gap-4 py-2.5 ${
              i !== 0 ? "border-t border-[#F1EEFA]" : ""
            }`}
          >
            <div className="text-sm font-semibold text-[#6B647F]">
              {humanize(key)}
            </div>
            <div className="text-sm text-[#251C3D] leading-relaxed">
              {SECRET_FIELDS.has(key) ? (
                <SecretValue value={String(payload[key])} />
              ) : FILE_FIELDS.has(key) ? (
                <FileList logId={logId} value={payload[key]} />
              ) : (
                <FieldValue value={payload[key]} />
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const ResponseLog = () => {
  const { id } = useParams<{ id: string }>();
  const [log, setLog] = useState<SubmissionLog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${VIEW_URL}?id=${id}&format=json`, {
          headers: { apikey: VIEW_KEY, Authorization: `Bearer ${VIEW_KEY}` },
        });
        const data = await res.json();
        if (!active) return;
        if (!res.ok || data.error) {
          setError(data.error || "Response not found");
        } else {
          setLog(data);
        }
      } catch {
        if (active) setError("Could not load this response.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const payload = log?.payload ?? {};
  const formType = (payload.form_type as string) || "Client Onboarding Form";
  const name = (payload.name as string) || "Client response";
  const company =
    (payload.company_name as string) || (payload.legal_name as string) || "";
  const submittedAtRaw = (payload.submitted_at as string) || log?.created_at;
  const submittedAt = submittedAtRaw
    ? new Date(submittedAtRaw).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";
  const isSuccess = log?.status === "success";

  const sections = formType === VIP_FORM_TYPE ? VIP_SECTIONS : SECTIONS;
  const knownFields = new Set(sections.flatMap((s) => s.fields));
  const extraKeys = Object.keys(payload).filter(
    (k) => !knownFields.has(k) && !HIDDEN_FIELDS.has(k)
  );

  return (
    <div className="min-h-screen bg-[#F5F1E6] py-8 px-4 print:bg-white print:py-0">
      <div className="max-w-3xl mx-auto">
        {!loading && log && (
          <div className="flex justify-end gap-2 mb-4 print:hidden">
            <button
              onClick={() => window.print()}
              className="text-sm font-semibold px-3.5 py-2 rounded-lg border border-[#E4DFEF] bg-white text-[#5B3FA0] hover:bg-[#E9E6F8] transition-colors"
            >
              Print / Save as PDF
            </button>
          </div>
        )}

        {loading && (
          <div className="text-center text-muted-foreground py-20">
            Loading response…
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-border rounded-xl p-10 text-center">
            <h1 className="text-xl font-medium text-foreground mb-2">
              Response not available
            </h1>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        )}

        {!loading && log && (
          <>
            <div
              className="rounded-[20px] px-6 py-7 sm:px-8 sm:py-8 text-white shadow-lg print:shadow-none print:rounded-none"
              style={{
                background:
                  "linear-gradient(135deg, #5B3FA0 0%, #3E2A72 100%)",
              }}
            >
              <MarketBetterLogoWhite className="w-[130px] h-auto mb-6 block" />
              <p className="text-xs uppercase tracking-wider font-bold opacity-80 mb-1.5">
                {formType}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold">{name}</h1>
              {company && (
                <div className="text-sm opacity-90 mt-1">{company}</div>
              )}
              <div className="flex flex-wrap items-center gap-2.5 mt-5">
                <span
                  className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                    isSuccess ? "bg-white/20" : "bg-[#F04E23]"
                  }`}
                >
                  {isSuccess ? "Delivered" : log.status}
                </span>
                {submittedAt && (
                  <span className="text-xs opacity-85">
                    Submitted {submittedAt}
                  </span>
                )}
              </div>
            </div>

            {sections.map((s) => (
              <Section key={s.title} title={s.title} fields={s.fields} payload={payload} logId={log.id} />
            ))}
            {extraKeys.length > 0 && (
              <Section title="Other Details" fields={extraKeys} payload={payload} logId={log.id} />
            )}

            <p className="text-center text-xs text-[#6B647F] mt-7 print:mt-4">
              Client onboarding response · Market Better · ID {log.id}
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default ResponseLog;
