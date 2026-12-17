"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Category } from "@/types";
import { AdminImage } from "@/components/admin/AdminImage";
import { ImagePicker } from "@/components/admin/ImagePicker";

const emptyCategory = (): Category => ({
  slug: "",
  name: "",
  description: "",
  icon: "set",
  image: "/instagram/post-1.jpg",
});

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<Category>(emptyCategory());
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const response = await fetch("/api/admin/categories");
    const data = await response.json();
    if (response.ok) setCategories(data.categories ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      ...form,
      slug:
        form.slug ||
        form.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/\s+/g, "-"),
    };
    const response = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Erro");
      return;
    }
    setMessage("Categoria salva.");
    setForm(emptyCategory());
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-burgundy">Categorias</h1>
        <p className="text-sm text-muted">Organize as seções com foto de capa.</p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-[1.5rem] bg-cream p-5 shadow-[var(--shadow-card)]"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <input
            required
            placeholder="Nome"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <ImagePicker
            label="Escolher foto da categoria"
            hint="1080 × 1350 px (retrato 4:5). JPG/PNG. A foto aparece no grid da home e nas páginas de categoria."
            value={form.image}
            onChange={(image) =>
              setForm({ ...form, image: Array.isArray(image) ? image[0] ?? "" : image })
            }
          />
          <textarea
            placeholder="Descrição"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="min-h-20 rounded-2xl border border-line px-4 py-2.5 text-sm md:col-span-2"
          />
        </div>
        <button type="submit" className="btn-primary">
          Salvar categoria
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => (
          <article
            key={category.slug}
            className="flex gap-3 overflow-hidden rounded-[1.25rem] bg-cream p-3 shadow-[var(--shadow-card)]"
          >
            <AdminImage
              src={category.image}
              alt={category.name}
              className="h-20 w-20 shrink-0 rounded-xl sm:h-24 sm:w-24"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div>
                <p className="font-semibold text-burgundy">{category.name}</p>
                <p className="text-xs text-muted">/{category.slug}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold"
                  onClick={() => {
                    setForm(category);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="rounded-full bg-burgundy px-3 py-1.5 text-xs font-semibold text-cream"
                  onClick={async () => {
                    if (!confirm("Remover categoria?")) return;
                    await fetch(`/api/admin/categories?slug=${category.slug}`, {
                      method: "DELETE",
                    });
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
