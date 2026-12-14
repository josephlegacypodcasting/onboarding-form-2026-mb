import { useRef, useState } from "react";
import { FileText, Loader2, Plus, X } from "lucide-react";
import {
  VIP_UPLOAD_MAX_BYTES,
  VIP_UPLOAD_MAX_FILES,
  type UploadedFile,
} from "@/types/vipRoundtableForm";
import type { VipForm } from "./VipField";

const UPLOAD_URL = `${import.meta.env.VITE_SUPABASE_URL || ""}/functions/v1/upload-file`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";
const ACCEPT = ".pdf,.csv,application/pdf,text/csv";

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

async function uploadFile(file: File): Promise<UploadedFile> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(UPLOAD_URL, {
    method: "POST",
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
    body,
  });
  const result = await res.json().catch(() => null);
  if (!res.ok || !result?.path) {
    throw new Error(result?.error || "Upload failed. Please try again.");
  }
  return { name: result.name, path: result.path, size: result.size };
}

// Drag-and-drop / "+" upload for the customer & do-not-contact lists (PDF or CSV).
const FileUploadField = ({ form }: { form: VipForm }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const files = form.watch("customer_dnc_list") ?? [];

  const handleFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setError(null);
    const current = form.getValues("customer_dnc_list") ?? [];
    const room = VIP_UPLOAD_MAX_FILES - current.length - uploading.length;
    const picked = Array.from(list).slice(0, Math.max(0, room));
    if (picked.length < list.length) {
      setError(`You can upload up to ${VIP_UPLOAD_MAX_FILES} files.`);
    }

    for (const file of picked) {
      if (!/\.(pdf|csv)$/i.test(file.name)) {
        setError(`"${file.name}" is not a PDF or CSV file.`);
        continue;
      }
      if (file.size > VIP_UPLOAD_MAX_BYTES) {
        setError(`"${file.name}" is larger than 10 MB.`);
        continue;
      }
      setUploading((u) => [...u, file.name]);
      try {
        const uploaded = await uploadFile(file);
        form.setValue(
          "customer_dnc_list",
          [...(form.getValues("customer_dnc_list") ?? []), uploaded],
          { shouldDirty: true, shouldValidate: true }
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
      } finally {
        setUploading((u) => u.filter((n) => n !== file.name));
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeFile = (path: string) =>
    form.setValue(
      "customer_dnc_list",
      (form.getValues("customer_dnc_list") ?? []).filter((f) => f.path !== path),
      { shouldDirty: true }
    );

  const canAddMore = files.length + uploading.length < VIP_UPLOAD_MAX_FILES;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium leading-none">Current Customers & Do Not Contact List</p>
      <p className="text-sm text-muted-foreground">
        Please upload your current customer and/or do not contact list. PDF or CSV, up to 10 MB each.
      </p>

      {canAddMore && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`w-full rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-input hover:border-primary/60 hover:bg-secondary/50"
          }`}
        >
          <span className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Plus className="h-5 w-5" />
          </span>
          <span className="block text-sm font-medium text-foreground">
            Drag & drop your file here, or click to upload
          </span>
          <span className="block text-xs text-muted-foreground mt-1">PDF or CSV</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {(files.length > 0 || uploading.length > 0) && (
        <ul className="space-y-2">
          {files.map((f) => (
            <li
              key={f.path}
              className="flex items-center gap-3 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <FileText className="h-4 w-4 text-primary shrink-0" />
              <span className="flex-1 truncate">{f.name}</span>
              <span className="text-xs text-muted-foreground">{formatSize(f.size)}</span>
              <button
                type="button"
                onClick={() => removeFile(f.path)}
                className="text-muted-foreground hover:text-destructive"
                aria-label={`Remove ${f.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
          {uploading.map((name) => (
            <li
              key={`uploading-${name}`}
              className="flex items-center gap-3 rounded-md border border-input px-3 py-2 text-sm text-muted-foreground"
            >
              <Loader2 className="h-4 w-4 animate-spin shrink-0" />
              <span className="flex-1 truncate">Uploading {name}…</span>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
};

export default FileUploadField;
