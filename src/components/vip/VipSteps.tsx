import FormCard from "../form/FormCard";
import StepHeader from "../onboarding/StepHeader";
import VipField, { type VipForm } from "./VipField";
import AttendeesField from "./AttendeesField";
import FileUploadField from "./FileUploadField";

interface StepProps {
  form: VipForm;
}

const SubHeading = ({ title, description }: { title: string; description?: string }) => (
  <div className="pt-2">
    <h3 className="text-base font-medium text-foreground">{title}</h3>
    {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
  </div>
);

// ---------- Step 1 ----------
export const VipStep1Contact = ({ form }: StepProps) => (
  <FormCard>
    <StepHeader
      title="Business Information"
      description="General contact details and digital presence."
    />
    <div className="space-y-6">
      <VipField form={form} name="email" label="Email" required type="email" placeholder="your@email.com" />
      <VipField form={form} name="name" label="Name" required placeholder="Your full name" />
      <VipField form={form} name="company_name" label="Company Name" required placeholder="Your company" />
      <VipField form={form} name="phone" label="Phone Number" required type="tel" placeholder="+1 (555) 000-0000" />
      <VipField form={form} name="address" label="Address" required placeholder="Street, city, state, ZIP, country" />
      <VipField
        form={form}
        name="website"
        label="Link to Company Website"
        required
        type="url"
        placeholder="https://yourcompany.com"
      />
      <VipField
        form={form}
        name="company_linkedin"
        label="Company LinkedIn Page"
        type="url"
        placeholder="https://linkedin.com/company/..."
      />
    </div>
  </FormCard>
);

// ---------- Step 2 ----------
export const VipStep2Icp = ({ form }: StepProps) => (
  <FormCard>
    <StepHeader
      title="Ideal Client Profile (ICP)"
      description="Defines the target accounts and decision-makers for your local outbound prospect list."
    />
    <div className="space-y-6">
      <SubHeading title="Primary Target Segment" />
      <VipField
        form={form}
        name="target_industries"
        label="What industries do you typically target?"
        required
        rows={3}
        placeholder="Primary target verticals"
      />
      <VipField
        form={form}
        name="target_revenue_range"
        label="What revenue range, if any?"
        required
        placeholder="e.g., $5M–$25M (big SMB / mid-market)"
      />
      <VipField
        form={form}
        name="target_company_size"
        label="What size companies do you want to target?"
        required
        placeholder="e.g., 51–200 employees, mid-market"
      />
      <VipField
        form={form}
        name="target_geography"
        label="What geography or market are you targeting?"
        required
        description="Prospects need to be local enough to attend the in-person dinner."
        placeholder="Specific city / metro radius (e.g., Philadelphia)"
      />
      <VipField
        form={form}
        name="other_targeting_preferences"
        label="Other preferred options (tech, signals, etc.)"
        rows={3}
        placeholder="Tech stack, hiring signals, funding, etc."
      />

      <SubHeading title="Target Persona" description="Decision-makers and influencers." />
      <VipField
        form={form}
        name="target_job_titles"
        label="Target job titles"
        required
        rows={2}
        placeholder="e.g., CIO, CTO, VP/Director of Technology"
      />
      <VipField
        form={form}
        name="key_pain_points"
        label="Key pain points you solve for this persona"
        required
        rows={4}
        placeholder="Problems you fix for this persona"
      />
    </div>
  </FormCard>
);

// ---------- Step 3 ----------
export const VipStep3Offer = ({ form }: StepProps) => (
  <FormCard>
    <StepHeader
      title="Core Offering, Differentiation & Exclusions"
      description="Your core offering, what sets you apart, and who we should leave off the list."
    />
    <div className="space-y-6">
      <VipField
        form={form}
        name="product_or_service"
        label="The specific product or service you sell"
        required
        rows={4}
        placeholder="Core offer description"
      />
      <VipField
        form={form}
        name="differentiator"
        label="What makes you unique / what is your differentiator?"
        required
        rows={4}
        placeholder="Explain your differentiator simply"
      />
      <VipField
        form={form}
        name="competitors"
        label="Who is your competition?"
        required
        rows={4}
        description="List a few of your competitors."
        placeholder="One per line"
      />
      <FileUploadField form={form} />
    </div>
  </FormCard>
);

// ---------- Step 4 ----------
export const VipStep4Outbound = ({ form }: StepProps) => (
  <FormCard>
    <StepHeader
      title="Outbound Marketing"
      description="VIP Roundtable email, LinkedIn, and cold calling to your local ICP prospects."
    />
    <div className="space-y-6">
      <SubHeading title="Event Information" />
      <AttendeesField form={form} />

      <SubHeading
        title="LinkedIn Access"
        description="Used for connecting and DM outreach on your behalf."
      />
      <VipField form={form} name="linkedin_name" label="Name" required placeholder="Full name of the profile owner" />
      <VipField
        form={form}
        name="linkedin_url"
        label="LinkedIn URL"
        required
        type="url"
        placeholder="https://linkedin.com/in/..."
      />
      <VipField
        form={form}
        name="linkedin_username"
        label="Username"
        required
        placeholder="Login email or username"
      />
      <VipField form={form} name="linkedin_password" label="Password" required type="password" />
    </div>
  </FormCard>
);

// ---------- Step 5 ----------
export const VipStep5Event = ({ form }: StepProps) => (
  <FormCard>
    <StepHeader
      title="VIP Roundtable Event & Tech Setup"
      description="Everything we need for the dinner, the event landing page, visitor tracking, the AI chatbot, and the outbound list."
    />
    <div className="space-y-6">
      <SubHeading title="The Dinner" />
      <VipField
        form={form}
        name="target_city"
        label="Target City"
        required
        description="We'll pick the dinner date together on the Kick-Off Call."
        placeholder="e.g., Philadelphia"
      />
      <VipField
        form={form}
        name="restaurant_preferences"
        label="Are there any preferred restaurants you have, or any you want to avoid / leave off the list?"
        required
        rows={3}
        placeholder="Restaurants you'd like, and any to avoid"
      />
      <VipField
        form={form}
        name="roundtable_theme"
        label="Roundtable theme & discussion topic"
        required
        rows={4}
        description="The IT/AI theme for the evening, and whether you'd like a 15–20 minute guest speaker."
        placeholder="Theme, topic, and guest speaker preference"
      />
      <SubHeading title="Pipeline Review" />
      <VipField
        form={form}
        name="pipeline_invites"
        label="Is there anyone in your sales pipeline that you would like to invite to this?"
        rows={4}
        placeholder="Names and companies, or a link to a list"
      />

      <SubHeading title="Host & Brand Assets" description="Featured on the event landing page and guest-facing materials." />
      <VipField
        form={form}
        name="host_bio"
        label="Host bio"
        required
        rows={4}
        placeholder="A short bio of the dinner host"
      />
      <VipField
        form={form}
        name="host_headshot_link"
        label="Host headshot"
        required
        description="Paste a link to the image (Google Drive, Dropbox, etc.). Please make sure the link can be opened."
        placeholder="https://drive.google.com/..."
      />
      <VipField
        form={form}
        name="logo_files_link"
        label="Company logo files"
        required
        description="Link to your logo in PNG and SVG formats."
        placeholder="https://drive.google.com/..."
      />

      <SubHeading title="Website & AI Chatbot" />
      <VipField
        form={form}
        name="website_tech_contact"
        label="Website access / tech contact for the RB2B pixel"
        required
        rows={3}
        description="Name and email of your web admin, or a note on how we can get CMS access to install RB2B visitor tracking."
        placeholder="Name, email, and website platform (e.g., WordPress, Webflow)"
      />
      <VipField
        form={form}
        name="chatbot_faqs"
        label="Key FAQs or talking points for the AI chatbot"
        rows={4}
        description="Helps train the event landing page chatbot on you and your company. Text or a link to a doc."
        placeholder="FAQs, talking points, or a doc link"
      />
    </div>
  </FormCard>
);

// ---------- Step 6 ----------
const nextSteps = [
  "We review your responses and prepare for your Kick-Off Call.",
  "We schedule your Kick-Off Call to align on goals, timeline, and your 90-day dinner date.",
  "We launch outbound and build your event landing page and dashboard.",
];

const checklistItems = [
  "Logo files (PNG and SVG)",
  "Brand guidelines or style guide (if available)",
  "Host headshot (for the event landing page)",
];

export const VipStep6Final = ({ form }: StepProps) => (
  <FormCard>
    <StepHeader title="Final Steps" description="You're almost done. Here's what happens next." />
    <div className="space-y-8">
      <div>
        <h3 className="text-base font-medium text-foreground mb-3">What's Next</h3>
        <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
          {nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className="text-base font-medium text-foreground mb-3">Asset Request Checklist</h3>
        <p className="text-sm text-muted-foreground mb-3">
          Here's what we'll need for your landing page, dashboard, and LinkedIn outreach:
        </p>
        <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
          {checklistItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <VipField
        form={form}
        name="additional_info"
        label="Is there anything else we should know before we get started?"
        rows={4}
        description="This is your open field — anything not covered above belongs here."
        placeholder="Anything else?"
      />

      <p className="text-xs text-muted-foreground italic">
        By submitting this form, you confirm that the information provided is accurate and
        complete to the best of your knowledge.
      </p>
      <p className="text-sm font-medium text-foreground">
        We're excited to get started. Welcome to Market Better.
      </p>
    </div>
  </FormCard>
);
