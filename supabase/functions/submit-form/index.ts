import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const WEBHOOK_URL =
  "https://sephar2447.app.n8n.cloud/webhook/6dbb80e4-545c-4f0b-9151-563a0bea6ac5";

const SLACK_NOTIFICATION_DESTINATION =
  Deno.env.get("SLACK_NOTIFICATION_DESTINATION") || "#form-new-clients";

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

// Secret for the Sunday test submission (GitHub Actions, health-check.yml).
// Checked against the KEEPALIVE_SECRET env var if set, otherwise against the
// SHA-256 hash stored in public.keepalive_config (readable only by the service role).
// Test submissions are only logged in the database: they never reach n8n or Slack.
const KEEPALIVE_SECRET = Deno.env.get("KEEPALIVE_SECRET");
const TEST_LOG_RETENTION_DAYS = 30;

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function isValidKeepaliveSecret(provided: string | null): Promise<boolean> {
  if (!provided) return false;
  if (KEEPALIVE_SECRET) return provided === KEEPALIVE_SECRET;
  const { data, error } = await supabaseAdmin
    .from("keepalive_config")
    .select("secret_sha256")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data?.secret_sha256) {
    console.error("Keep-alive secret not configured:", error?.message ?? "no row");
    return false;
  }
  return (await sha256Hex(provided)) === data.secret_sha256;
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status,
  });
}

async function handleTestSubmission(
  req: Request,
  body: Record<string, unknown>
): Promise<Response> {
  if (!(await isValidKeepaliveSecret(req.headers.get("x-keepalive-secret")))) {
    console.warn("Rejected test submission: missing or invalid keep-alive secret");
    return jsonResponse({ success: false, error: "Unauthorized test submission" }, 401);
  }

  const logId = await saveSubmissionLog({ payload: body, status: "test", attempts: 0 });
  if (!logId) {
    return jsonResponse({ success: false, error: "Could not write test log" }, 500);
  }

  // Keep the table tidy: drop old keep-alive rows.
  const cutoff = new Date(Date.now() - TEST_LOG_RETENTION_DAYS * 86_400_000).toISOString();
  const { error } = await supabaseAdmin
    .from("submission_logs")
    .delete()
    .eq("status", "test")
    .lt("created_at", cutoff);
  if (error) console.warn("Failed to prune old test logs:", error.message);

  console.log("Keep-alive test submission logged (n8n and Slack skipped)");
  return jsonResponse({ success: true, test: true, log_id: logId });
}


async function saveSubmissionLog(log: {
  payload: Record<string, unknown>;
  status: string;
  attempts: number;
  webhook_status_code?: number | null;
  webhook_response?: string | null;
  error_message?: string | null;
}): Promise<string | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from("submission_logs")
      .insert({
        payload: log.payload,
        status: log.status,
        attempts: log.attempts,
        webhook_status_code: log.webhook_status_code ?? null,
        webhook_response: log.webhook_response ?? null,
        error_message: log.error_message ?? null,
      })
      .select("id")
      .single();
    if (error) {
      console.error("Failed to save submission log:", error.message);
      return null;
    }
    console.log(`Submission log saved (status: ${log.status})`);
    return data?.id ?? null;
  } catch (err) {
    console.error("Error saving submission log:", err);
    return null;
  }
}

function buildLogViewUrl(logId: string | null, appBaseUrl: string | null): string | null {
  if (!logId) return null;
  // Prefer the configured public URL so Slack links are always shareable,
  // even for submissions made from localhost or direct API calls.
  const base = Deno.env.get("APP_PUBLIC_URL") || appBaseUrl;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/r/${logId}`;
}

async function sendSlackSubmissionNotification(
  payload: Record<string, unknown>,
  logViewUrl: string | null
) {
  const SLACK_BOT_TOKEN = Deno.env.get("SLACK_BOT_TOKEN");

  if (!SLACK_BOT_TOKEN) {
    console.warn("SLACK_BOT_TOKEN not configured, skipping Slack notification");
    return;
  }

  const name = (payload.name as string) || "N/A";
  const email = (payload.email as string) || "N/A";
  // The form has no company_name field; legal_name is the company identifier.
  const companyName =
    (payload.company_name as string) || (payload.legal_name as string) || "N/A";
  const website = (payload.website as string) || "N/A";
  const phone = (payload.phone as string) || "N/A";
  const submittedAt = (payload.submitted_at as string) || new Date().toISOString();
  const formType = (payload.form_type as string) || "Client Onboarding Form";

  const lines = [
    `📝 *New ${formType} submission*`,
    ``,
    `*Name:* ${name}`,
    `*Email:* ${email}`,
    `*Phone:* ${phone}`,
    `*Company:* ${companyName}`,
    `*Website:* ${website}`,
    `*Submitted At:* ${submittedAt}`,
  ];

  if (logViewUrl) {
    lines.push(``);
    lines.push(`📄 *View full responses:* <${logViewUrl}|Open response log>`);
  }

  const messageText = lines.join("\n");

  try {
    const res = await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SLACK_BOT_TOKEN}`,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        channel: SLACK_NOTIFICATION_DESTINATION,
        text: messageText,
      }),
    });

    const data = await res.json();
    if (!data.ok) {
      console.error("Slack notification error:", data.error);
    } else {
      console.log("Slack submission notification sent successfully");
    }
  } catch (err) {
    console.error("Failed to send Slack submission notification:", err);
  }
}

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1500;

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendSlackErrorNotification(errorMessage: string, payload: Record<string, unknown>) {
  const SLACK_BOT_TOKEN = Deno.env.get("SLACK_BOT_TOKEN");
  const SLACK_NOTIFY_USER_ID = Deno.env.get("SLACK_NOTIFY_USER_ID");

  if (!SLACK_BOT_TOKEN || !SLACK_NOTIFY_USER_ID) {
    console.warn("SLACK_BOT_TOKEN or SLACK_NOTIFY_USER_ID not configured, skipping Slack notification");
    return;
  }

  try {
    const email = (payload.email as string) || "unknown";
    const contentType = (payload.content_type as string) || "unknown";
    const submittedAt = (payload.submitted_at as string) || new Date().toISOString();

    const slackPayload = {
      channel: SLACK_NOTIFY_USER_ID,
      text: `🚨 Form submission failed`,
      blocks: [
        {
          type: "header",
          text: { type: "plain_text", text: "🚨 Form Submission Error", emoji: true },
        },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Email:*\n${email}` },
            { type: "mrkdwn", text: `*Content Type:*\n${contentType}` },
          ],
        },
        {
          type: "section",
          fields: [{ type: "mrkdwn", text: `*Time:*\n${submittedAt}` }],
        },
        {
          type: "section",
          text: { type: "mrkdwn", text: `*Error:*\n\`\`\`${errorMessage}\`\`\`` },
        },
      ],
    };

    const res = await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SLACK_BOT_TOKEN}`,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(slackPayload),
    });

    const data = await res.json();
    if (!data.ok) {
      console.error("Slack postMessage error:", data.error);
    } else {
      console.log("Slack DM notification sent successfully");
    }
  } catch (err) {
    console.error("Failed to send Slack notification:", err);
  }
}

async function callWebhook(body: Record<string, unknown>): Promise<{ response: Response; responseText: string }> {
  let response = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  let responseText = await response.text();
  console.log("n8n response status:", response.status);

  const indicatesGetOnly =
    response.status === 404 &&
    /not registered for POST requests/i.test(responseText);

  if (!response.ok && indicatesGetOnly) {
    const url = new URL(WEBHOOK_URL);
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(body ?? {})) {
      if (value === null || value === undefined) {
        params.set(key, "");
      } else if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
      ) {
        params.set(key, String(value));
      } else {
        params.set(key, JSON.stringify(value));
      }
    }

    url.search = params.toString();
    console.log("Retrying as GET (POST not registered)");

    response = await fetch(url.toString(), { method: "GET" });
    responseText = await response.text();
    console.log("n8n GET status:", response.status);
  }

  return { response, responseText };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();

    // Test submissions never go to n8n or Slack, even when the secret is wrong.
    if (body?.is_test === true || req.headers.has("x-keepalive-secret")) {
      return await handleTestSubmission(req, body);
    }

    const appBaseUrl =
      (typeof body.app_origin === "string" && body.app_origin) ||
      req.headers.get("origin") ||
      null;
    console.log("Submitting to n8n webhook");

    let lastError: string = "";
    let lastStatusCode: number | null = null;
    let lastResponseText: string | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const { response, responseText } = await callWebhook(body);
        lastStatusCode = response.status;
        lastResponseText = responseText;

        if (response.ok) {
          console.log(`Success on attempt ${attempt}`);
          const logId = await saveSubmissionLog({
            payload: body,
            status: "success",
            attempts: attempt,
            webhook_status_code: response.status,
            webhook_response: responseText,
          });
          await sendSlackSubmissionNotification(body, buildLogViewUrl(logId, appBaseUrl));
          return new Response(
            JSON.stringify({ success: true, message: "Form submitted successfully" }),
            {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
              status: 200,
            }
          );
        }

        lastError = `Webhook returned ${response.status}: ${responseText}`;
        console.warn(`Attempt ${attempt}/${MAX_RETRIES} failed: ${lastError}`);
      } catch (fetchErr) {
        lastError = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
        console.warn(`Attempt ${attempt}/${MAX_RETRIES} error: ${lastError}`);
      }

      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY_MS * attempt);
      }
    }

    console.error("All retries failed:", lastError);
    await saveSubmissionLog({
      payload: body,
      status: "failed",
      attempts: MAX_RETRIES,
      webhook_status_code: lastStatusCode,
      webhook_response: lastResponseText,
      error_message: lastError,
    });
    await sendSlackErrorNotification(lastError, body);

    return new Response(
      JSON.stringify({ success: false, error: lastError }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  } catch (error) {
    console.error("Error processing request:", error);
    const errorMsg = error instanceof Error ? error.message : "Unknown error";

    await sendSlackErrorNotification(errorMsg, {});

    return new Response(
      JSON.stringify({ success: false, error: errorMsg }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
