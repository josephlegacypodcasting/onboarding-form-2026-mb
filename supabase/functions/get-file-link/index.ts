// Returns a short-lived download link for a file attached to a submission.
// Gated the same way as the response page: the caller needs the submission's
// unguessable log id, and the file must be one that submission references.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BUCKET = "vip-uploads";
const FILE_FIELDS = ["customer_dnc_list"];
const LINK_TTL_SECONDS = 300;

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  const path = url.searchParams.get("path") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id) || !path) return json({ error: "Invalid request" }, 400);

  const { data: log, error } = await supabaseAdmin
    .from("submission_logs")
    .select("payload")
    .eq("id", id)
    .maybeSingle();
  if (error || !log) return json({ error: "Not found" }, 404);

  const payload = (log.payload ?? {}) as Record<string, unknown>;
  const referenced = FILE_FIELDS.some((field) => {
    const files = payload[field];
    return Array.isArray(files) && files.some((f) => f && typeof f === "object" && f.path === path);
  });
  if (!referenced) return json({ error: "Not found" }, 404);

  const { data, error: signError } = await supabaseAdmin.storage
    .from(BUCKET)
    .createSignedUrl(path, LINK_TTL_SECONDS, { download: true });
  if (signError || !data?.signedUrl) {
    console.error("Signed URL failed:", signError?.message);
    return json({ error: "Could not create download link" }, 500);
  }
  return json({ url: data.signedUrl });
});
