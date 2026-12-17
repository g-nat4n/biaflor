"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";

type Uploaded = { id: string; url: string; alt: string };

export function FileUpload({
  multiple = true,
  onUploaded,
  label = "Enviar do celular ou PC",
  hint,
}: {
  multiple?: boolean;
  onUploaded?: (items: Uploaded[]) => void;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string[]>([]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      Array.from(files).forEach((file) => form.append("files", file));
      const response = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: form,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha no upload");
      const items = (data.media ?? []) as Uploaded[];
      setPreview(items.map((item) => item.url));
      onUploaded?.(items);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {hint ? (
        <p className="rounded-2xl border border-burgundy/15 bg-blush-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-burgundy sm:text-sm">
          <span className="font-semibold">Tamanho sugerido:</span> {hint}
        </p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple={multiple}
        className="hidden"
        onChange={(event) => void upload(event.target.files)}
      />
      <button
        type="button"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-burgundy/40 bg-white px-4 py-6 text-sm font-medium text-burgundy transition hover:bg-sand disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        {loading ? "Enviando..." : label}
      </button>
      <p className="text-xs text-muted">
        JPG, PNG, WEBP ou GIF · até 4,5 MB por foto · funciona no celular e no PC
      </p>
      {error ? <p className="text-sm text-burgundy">{error}</p> : null}
      {preview.length ? (
        <div className="flex flex-wrap gap-2">
          {preview.map((url) => (
            <AdminImage key={url} src={url} alt="Nova foto" className="h-16 w-16 rounded-xl" />
          ))}
        </div>
      ) : null}
    </div>
  );
}
