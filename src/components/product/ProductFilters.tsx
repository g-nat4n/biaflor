"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { categories } from "@/data/products";
import { cn } from "@/lib/utils";

export type ProductFilterState = {
  q?: string;
  categoria?: string;
  badge?: string;
  ordenar?: string;
  preco?: string;
};

type ProductFiltersProps = {
  basePath: string;
  current: ProductFilterState;
  lockedCategory?: string;
  resultCount: number;
};

const badges = ["Mais Vendido", "Novidade", "Promoção"];
const sortOptions = [
  { value: "relevancia", label: "Relevância" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "nome", label: "Nome A–Z" },
];
const priceOptions = [
  { value: "", label: "Qualquer preço" },
  { value: "0-50", label: "Até R$ 50" },
  { value: "50-80", label: "R$ 50 – R$ 80" },
  { value: "80+", label: "Acima de R$ 80" },
];

function buildHref(basePath: string, current: ProductFilterState, patch: ProductFilterState) {
  const next = { ...current, ...patch };
  const params = new URLSearchParams();

  if (next.q) params.set("q", next.q);
  if (next.categoria) params.set("categoria", next.categoria);
  if (next.badge) params.set("badge", next.badge);
  if (next.ordenar && next.ordenar !== "relevancia") params.set("ordenar", next.ordenar);
  if (next.preco) params.set("preco", next.preco);

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function ProductFilters({
  basePath,
  current,
  lockedCategory,
  resultCount,
}: ProductFiltersProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const activeCount = [
    current.q,
    !lockedCategory ? current.categoria : undefined,
    current.badge,
    current.preco,
    current.ordenar && current.ordenar !== "relevancia" ? current.ordenar : undefined,
  ].filter(Boolean).length;

  return (
    <aside className="rounded-[1.75rem] border border-line bg-cream shadow-[var(--shadow-card)] lg:sticky lg:top-28 lg:z-20 lg:max-h-[calc(100dvh-8.25rem)] lg:self-start lg:overflow-y-auto lg:[scrollbar-width:thin]">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 p-4 text-left lg:cursor-default lg:p-5 lg:pb-0"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-burgundy lg:hidden">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Filtros
            </span>
            <span className="mt-0.5 block text-sm text-ink">
              {resultCount} produto(s)
              {activeCount > 0 ? ` · ${activeCount} ativo(s)` : ""}
            </span>
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-burgundy transition lg:hidden",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        className={cn(
          "space-y-6 overflow-hidden px-4 pb-5 transition-[grid-template-rows] lg:block lg:px-5 lg:pb-5 lg:pt-4",
          open ? "block pt-2" : "hidden lg:block",
        )}
      >
        <form
          action={basePath}
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const q = String(form.get("q") ?? "").trim();
            router.push(
              buildHref(basePath, current, {
                q: q || undefined,
              }),
            );
          }}
        >
          <label htmlFor="filter-q" className="text-sm font-semibold text-burgundy">
            Buscar
          </label>
          <input
            id="filter-q"
            name="q"
            defaultValue={current.q ?? ""}
            placeholder="Nome da peça..."
            className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm outline-none ring-burgundy/20 focus:ring-2"
          />
        </form>

        {!lockedCategory ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-burgundy">Categoria</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={buildHref(basePath, current, { categoria: undefined })}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium",
                  !current.categoria ? "bg-burgundy text-cream" : "bg-sand text-burgundy",
                )}
              >
                Todas
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={buildHref(basePath, current, { categoria: category.slug })}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium",
                    current.categoria === category.slug
                      ? "bg-burgundy text-cream"
                      : "bg-sand text-burgundy",
                  )}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          <p className="text-sm font-semibold text-burgundy">Destaque</p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={buildHref(basePath, current, { badge: undefined })}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                !current.badge ? "bg-burgundy text-cream" : "bg-sand text-burgundy",
              )}
            >
              Todos
            </Link>
            {badges.map((badge) => (
              <Link
                key={badge}
                href={buildHref(basePath, current, { badge })}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium",
                  current.badge === badge ? "bg-burgundy text-cream" : "bg-sand text-burgundy",
                )}
              >
                {badge}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-burgundy">Preço</p>
          <div className="flex flex-col gap-1.5">
            {priceOptions.map((option) => (
              <Link
                key={option.value || "all"}
                href={buildHref(basePath, current, {
                  preco: option.value || undefined,
                })}
                className={cn(
                  "rounded-2xl px-3 py-2 text-sm",
                  (current.preco ?? "") === option.value
                    ? "bg-burgundy text-cream"
                    : "bg-sand/70 text-ink hover:bg-sand",
                )}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-burgundy">Ordenar</p>
          <div className="flex flex-col gap-1.5">
            {sortOptions.map((option) => (
              <Link
                key={option.value}
                href={buildHref(basePath, current, {
                  ordenar: option.value === "relevancia" ? undefined : option.value,
                })}
                className={cn(
                  "rounded-2xl px-3 py-2 text-sm",
                  (current.ordenar ?? "relevancia") === option.value
                    ? "bg-burgundy text-cream"
                    : "bg-sand/70 text-ink hover:bg-sand",
                )}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>

        <Link
          href={basePath}
          className="inline-flex w-full items-center justify-center rounded-full border border-line px-4 py-2.5 text-sm font-medium text-burgundy transition hover:bg-sand"
        >
          Limpar filtros
        </Link>
      </div>
    </aside>
  );
}
