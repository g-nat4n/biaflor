"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Images } from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import { FileUpload } from "@/components/admin/FileUpload";
import { cn } from "@/lib/utils";

const LIBRARY = Array.from({ length: 11 }, (_, i) => `/instagram/post-${i + 1}.jpg`);

type MediaItem = { id: string; url: string; alt: string };

export function ImagePicker({
  value,
  onChange,
  multiple = false,
  label = "Escolher foto",
  hint,
}: {
  value: string | string[];
  onChange: (next: string | string[]) => void;
  multiple?: boolean;
  label?: string;
  /** Sugestão de tamanho / proporção da imagem. */
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const selected = useMemo(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value],
  );

  const refreshMedia = async () => {
    const response = await fetch("/api/admin/media");
    const data = await response.json();
    if (response.ok) setMedia(data.media ?? []);
  };

  useEffect(() => {
    if (!open) return;
    void refreshMedia();
  }, [open]);

  const options = useMemo(() => {
    const urls = new Set<string>([...LIBRARY, ...media.map((item) => item.url), ...selected]);
    return Array.from(urls);
  }, [media, selected]);

  const toggle = (url: string) => {
    if (multiple) {
      const exists = selected.includes(url);
      const next = exists ? selected.filter((item) => item !== url) : [...selected, url];
      onChange(next);
      return;
    }
    onChange(url);
    setOpen(false);
  };

  return (
    <div className="space-y-3 md:col-span-2">
      {hint ? (
        <p className="rounded-2xl border border-burgundy/15 bg-blush-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-burgundy sm:text-sm">
          <span className="font-semibold">Tamanho sugerido:</span> {hint}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        {selected.length ? (
          selected.map((url) => (
            <AdminImage
              key={url}
              src={url}
              alt="Selecionada"
              className="h-28 w-28 rounded-2xl border border-line sm:h-32 sm:w-32"
            />
          ))
        ) : (
          <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-dashed border-line bg-white text-xs text-muted sm:h-32 sm:w-32">
            Sem foto
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-center gap-2 rounded-2xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-burgundy"
        >
          <Images className="h-4 w-4" />
          {open ? "Fechar galeria" : label}
        </button>
      </div>

      {open ? (
        <div className="space-y-3 rounded-[1.5rem] border border-line bg-white p-3">
          <FileUpload
            multiple={multiple}
            label="Enviar foto do celular ou PC"
            onUploaded={(items) => {
              void refreshMedia();
              const urls = items.map((item) => item.url);
              if (multiple) {
                onChange([...selected, ...urls]);
              } else if (urls[0]) {
                onChange(urls[0]);
                setOpen(false);
              }
            }}
          />
          <p className="text-xs text-muted">
            {multiple
              ? "Ou clique nas fotos abaixo para adicionar/remover."
              : "Ou clique em uma foto abaixo para selecionar."}
          </p>
          <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-6">
            {options.map((url) => {
              const active = selected.includes(url);
              return (
                <button
                  key={url}
                  type="button"
                  onClick={() => toggle(url)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-xl border-2 transition",
                    active ? "border-burgundy" : "border-transparent hover:border-line",
                  )}
                >
                  <AdminImage src={url} alt={url} className="h-full w-full" />
                  {active ? (
                    <span className="absolute right-1 top-1 rounded-full bg-burgundy p-1 text-cream">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <input
        placeholder="Ou cole uma URL / caminho"
        value={multiple ? selected.join(", ") : selected[0] ?? ""}
        onChange={(e) => {
          if (multiple) {
            onChange(
              e.target.value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            );
            return;
          }
          onChange(e.target.value.trim());
        }}
        className="w-full rounded-2xl border border-line px-4 py-2.5 text-sm"
      />
    </div>
  );
}
