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

      <div className="grid gap-4 lg:grid-cols-2">
        {banners.map((banner) => (
          <article
            key={banner.id}
            className="overflow-hidden rounded-[1.5rem] bg-cream shadow-[var(--shadow-card)]"
          >
            <div className="relative">
              <AdminImage
                src={banner.image}
                alt={banner.title}
                className="aspect-[16/9] w-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 text-cream">
                <p className="text-xs uppercase tracking-[0.18em] text-cream/80">
                  {banner.eyebrow || "Banner"}
                </p>
                <p className="font-serif text-2xl">{banner.title}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <p className="text-xs text-muted">
                Ordem {banner.sortOrder} · {banner.active ? "Ativo" : "Inativo"}
              </p>
              <div className="flex gap-2">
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
