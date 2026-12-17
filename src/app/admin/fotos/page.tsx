"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import { FileUpload } from "@/components/admin/FileUpload";
import { ImagePicker } from "@/components/admin/ImagePicker";

type MediaItem = { id: string; url: string; alt: string; hasFile?: boolean };

export default function AdminMediaPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [url, setUrl] = useState("/instagram/post-1.jpg");
  const [alt, setAlt] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const load = async () => {
    const response = await fetch("/api/admin/media");
    const data = await response.json();
    if (response.ok) setMedia(data.media ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const response = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, alt }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Erro");
      return;
    }
    setAlt("");
    setMessage("Foto cadastrada na biblioteca.");
    await load();
  };

  const copyUrl = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(value);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-burgundy">Fotos</h1>
        <p className="text-sm text-muted">
          Envie fotos do celular ou do PC e use em produtos, categorias e banners.
        </p>
      </div>

      <div className="space-y-4 rounded-[1.5rem] bg-cream p-5 shadow-[var(--shadow-card)]">
        <h2 className="font-semibold text-burgundy">Upload do aparelho</h2>
        <FileUpload
          hint="Banner 1920×1080 (16:9) · Produto/categoria 1080×1350 (4:5). JPG ou PNG."
          onUploaded={async () => {
            setMessage("Fotos enviadas com sucesso.");
            await load();
          }}
        />
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-[1.5rem] bg-cream p-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="font-semibold text-burgundy">Ou usar foto já existente</h2>
        <ImagePicker
          label="Escolher da galeria"
          hint="Banner 1920×1080 · Produto/categoria 1080×1350 (4:5). JPG ou PNG."
          value={url}
          onChange={(next) => setUrl(Array.isArray(next) ? next[0] ?? "" : next)}
        />
        <input
          placeholder="Texto alternativo"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          className="w-full rounded-2xl border border-line px-4 py-2.5 text-sm"
        />
        <button type="submit" className="btn-primary">
          Adicionar à biblioteca
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {media.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-[1.5rem] bg-cream shadow-[var(--shadow-card)]"
          >
            <AdminImage
              src={item.url}
              alt={item.alt || "Mídia"}
              className="aspect-square w-full"
            />
            <div className="space-y-2 p-3">
              <p className="truncate text-xs text-muted">
                {item.hasFile ? "Enviada do aparelho · " : ""}
                {item.alt || item.url}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs font-semibold"
                  onClick={() => copyUrl(item.url)}
                >
                  {copied === item.url ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copiar URL
                </button>
                <button
                  type="button"
                  className="rounded-full bg-burgundy px-3 py-1.5 text-xs font-semibold text-cream"
                  onClick={async () => {
                    await fetch(`/api/admin/media?id=${item.id}`, { method: "DELETE" });
                    await load();
                  }}
                >
                  Remover
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
