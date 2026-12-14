// Receives one attachment from the VIP Roundtable form (customer / do-not-contact
// list) and stores it in the private `vip-uploads` bucket. Returns the storage path,
// which the form then sends along with the submission.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BUCKET = "vip-uploads";
const MAX_BYTES = 10 * 1024 * 1024;
const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  csv: "text/csv",
};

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

function safeFileName(name: string): string {
  const cleaned = name
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .slice(-120);
  return cleaned || "file";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return json({ error: "No file received" }, 400);

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const contentType = CONTENT_TYPES[ext];
    if (!contentType) return json({ error: "Only PDF or CSV files are allowed" }, 400);
    if (file.size === 0) return json({ error: "The file is empty" }, 400);
    if (file.size > MAX_BYTES) return json({ error: "Files must be 10 MB or smaller" }, 400);

    const path = `vip/${crypto.randomUUID()}/${safeFileName(file.name)}`;
    const { error } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(path, file, { contentType, upsert: false });
    if (error) {
      console.error("Upload failed:", error.message);
      return json({ error: "Upload failed. Please try again." }, 500);
    }

    console.log(`Stored ${path} (${file.size} bytes)`);
    return json({ name: file.name, path, size: file.size });
  } catch (err) {
    console.error("upload-file error:", err);
    return json({ error: "Upload failed. Please try again." }, 500);
  }
});
