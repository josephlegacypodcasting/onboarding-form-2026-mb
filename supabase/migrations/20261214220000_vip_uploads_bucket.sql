-- Private bucket for VIP Roundtable form attachments (customer / do-not-contact lists).
-- No storage policies: only edge functions (service role) can read or write.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'vip-uploads',
  'vip-uploads',
  false,
  10485760,
  ARRAY['application/pdf', 'text/csv', 'application/vnd.ms-excel', 'text/plain', 'application/octet-stream']
)
ON CONFLICT (id) DO NOTHING;
