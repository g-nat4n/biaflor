"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Banner } from "@/lib/cms";
import { AdminImage } from "@/components/admin/AdminImage";
import { ImagePicker } from "@/components/admin/ImagePicker";

const emptyBanner = (): Banner => ({
  id: `b-${Date.now()}`,
  eyebrow: "",
  title: "",
  subtitle: "",
  cta: "Ver coleção",
  href: "/produtos",
  image: "/instagram/post-8.jpg",
  position: "object-center",
  sortOrder: 1,
  active: true,
});

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState<Banner>(emptyBanner());
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const response = await fetch("/api/admin/banners");
    const data = await response.json();
    if (response.ok) setBanners(data.banners ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const response = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Erro");
      return;
    }
    setMessage("Banner salvo.");
    setForm(emptyBanner());
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-burgundy">Banners</h1>
        <p className="text-sm text-muted">Hero e destaques da home com prévia da imagem.</p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-[1.5rem] bg-cream p-5 shadow-[var(--shadow-card)]"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <input
            required
            placeholder="Título"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm md:col-span-2"
          />
          <input
            placeholder="Eyebrow"
            value={form.eyebrow}
            onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <input
            placeholder="CTA"
            value={form.cta}
            onChange={(e) => setForm({ ...form, cta: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Link"
            value={form.href}
            onChange={(e) => setForm({ ...form, href: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <input
            type="number"
            placeholder="Ordem"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <ImagePicker
            label="Escolher imagem do banner"
            hint="1920 × 1080 px (paisagem 16:9). JPG/PNG, até 2 MB. Evite texto importante nas bordas."
            value={form.image}
            onChange={(image) =>
              setForm({ ...form, image: Array.isArray(image) ? image[0] ?? "" : image })
            }
          />
          <textarea
            placeholder="Subtítulo"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="min-h-20 rounded-2xl border border-line px-4 py-2.5 text-sm md:col-span-2"
          />
          <label className="flex items-center gap-2 text-sm text-burgundy md:col-span-2">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Ativo
          </label>
        </div>
        <button type="submit" className="btn-primary">
          Salvar banner
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>

      <div className="space-y-3">
        {banners.map((banner) => (
          <article
            key={banner.id}
            className="flex gap-3 overflow-hidden rounded-[1.25rem] bg-cream p-3 shadow-[var(--shadow-card)] sm:gap-4 sm:p-4"
          >
            <AdminImage
              src={banner.image}
              alt={banner.title}
              className="h-24 w-36 shrink-0 rounded-xl sm:h-28 sm:w-44"
              imgClassName="object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {banner.eyebrow || "Banner"}
                </p>
                <p className="truncate font-serif text-xl text-burgundy sm:text-2xl">
                  {banner.title}
                </p>
                <p className="text-xs text-muted">
                  Ordem {banner.sortOrder} · {banner.active ? "Ativo" : "Inativo"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold"
                  onClick={() => {
                    setForm(banner);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="rounded-full bg-burgundy px-3 py-1.5 text-xs font-semibold text-cream"
                  onClick={async () => {
                    if (!confirm("Remover banner?")) return;
                    await fetch(`/api/admin/banners?id=${banner.id}`, { method: "DELETE" });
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
