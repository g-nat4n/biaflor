"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { categories as seedCategories } from "@/data/products";
import { cn } from "@/lib/utils";

type NavCategory = { slug: string; name: string };

export function useStoreCategories() {
  const [categories, setCategories] = useState<NavCategory[]>(seedCategories);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/categories");
        if (!response.ok) return;
        const data = (await response.json()) as {
          categories?: Array<{ slug?: string; name?: string }>;
        };
        const next = (data.categories ?? [])
          .filter((item): item is NavCategory => Boolean(item.slug && item.name))
          .map((item) => ({ slug: item.slug, name: item.name }));
        if (!cancelled && next.length) setCategories(next);
      } catch {
        // mantém seed
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return categories;
}

/** Dropdown compacto — categorias da loja + atalhos de produtos. */
export function CategoriesHoverMenu({
  open,
  onNavigate,
  onMouseEnter,
  onMouseLeave,
}: {
  open: boolean;
  onNavigate?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const pathname = usePathname();
  const categories = useStoreCategories();

  return (
    <div
      className={cn(
        "absolute left-1/2 top-full z-50 w-[min(92vw,22rem)] -translate-x-1/2 pt-2 transition duration-200",
        open
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-1 opacity-0",
      )}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* área invisível pra não perder o hover ao descer o mouse */}
      <div className="absolute inset-x-0 top-0 h-3" />
      <div className="rounded-[1.25rem] border border-line/80 bg-cream p-4 shadow-[0_16px_40px_rgba(63,24,39,0.12)]">
        <nav aria-label="Categorias" className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Categorias
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/produtos"
                  onClick={onNavigate}
                  className={cn(
                    "block rounded-lg px-2 py-1.5 text-sm transition hover:bg-sand hover:text-burgundy",
                    pathname === "/produtos"
                      ? "font-semibold text-burgundy"
                      : "text-ink/80",
                  )}
                >
                  Todas as peças
                </Link>
              </li>
              {categories.map((category) => {
                const href = `/categoria/${category.slug}`;
                const active =
                  pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={category.slug}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      className={cn(
                        "block rounded-lg px-2 py-1.5 text-sm transition hover:bg-sand hover:text-burgundy",
                        active ? "font-semibold text-burgundy" : "text-ink/80",
                      )}
                    >
                      {category.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Produtos
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/produtos?badge=Novidade"
                  onClick={onNavigate}
                  className="block rounded-lg px-2 py-1.5 text-sm text-ink/80 transition hover:bg-sand hover:text-burgundy"
                >
                  Novidades
                </Link>
              </li>
              <li>
                <Link
                  href="/produtos?badge=Mais+Vendido"
                  onClick={onNavigate}
                  className="block rounded-lg px-2 py-1.5 text-sm text-ink/80 transition hover:bg-sand hover:text-burgundy"
                >
                  Mais vendidos
                </Link>
              </li>
              <li>
                <Link
                  href="/produtos?badge=Promo%C3%A7%C3%A3o"
                  onClick={onNavigate}
                  className="block rounded-lg px-2 py-1.5 text-sm text-ink/80 transition hover:bg-sand hover:text-burgundy"
                >
                  Promoções
                </Link>
              </li>
              <li>
                <Link
                  href="/produtos"
                  onClick={onNavigate}
                  className="block rounded-lg px-2 py-1.5 text-sm text-ink/80 transition hover:bg-sand hover:text-burgundy"
                >
                  Ver catálogo
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>
    </div>
  );
}

export function CategoriesMobileList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const categories = useStoreCategories();

  return (
    <div className="ml-2 space-y-3 border-l border-line pl-3">
      <div>
        <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-muted">
          Categorias
        </p>
        <Link
          href="/produtos"
          onClick={onNavigate}
          className={cn(
            "block rounded-xl px-3 py-2 text-sm",
            pathname === "/produtos"
              ? "bg-sand font-semibold text-burgundy"
              : "text-ink/80",
          )}
        >
          Todas as peças
        </Link>
        {categories.map((category) => {
          const href = `/categoria/${category.slug}`;
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={category.slug}
              href={href}
              onClick={onNavigate}
              className={cn(
                "block rounded-xl px-3 py-2 text-sm",
                active ? "bg-sand font-semibold text-burgundy" : "text-ink/80",
              )}
            >
              {category.name}
            </Link>
          );
        })}
      </div>
      <div>
        <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-muted">
          Produtos
        </p>
        <Link
          href="/produtos?badge=Novidade"
          onClick={onNavigate}
          className="block rounded-xl px-3 py-2 text-sm text-ink/80"
        >
          Novidades
        </Link>
        <Link
          href="/produtos?badge=Mais+Vendido"
          onClick={onNavigate}
          className="block rounded-xl px-3 py-2 text-sm text-ink/80"
        >
          Mais vendidos
        </Link>
        <Link
          href="/produtos?badge=Promo%C3%A7%C3%A3o"
          onClick={onNavigate}
          className="block rounded-xl px-3 py-2 text-sm text-ink/80"
        >
          Promoções
        </Link>
      </div>
    </div>
  );
}
