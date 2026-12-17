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

/** Menu flutuante de categorias — aparece no hover/foco de "Categorias". */
export function CategoriesHoverMenu({
  open,
  onNavigate,
}: {
  open: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const categories = useStoreCategories();

  return (
    <div
      className={cn(
        "absolute left-1/2 top-full z-50 w-[min(92vw,36rem)] -translate-x-1/2 pt-2 transition duration-200",
        open
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-1 opacity-0",
      )}
    >
      <div className="rounded-[1.5rem] border border-line/70 bg-cream/98 p-3 shadow-[0_16px_40px_rgba(63,24,39,0.12)] backdrop-blur-md">
        <nav
          aria-label="Categorias"
          className="flex flex-wrap justify-center gap-2"
        >
          <Link
            href="/produtos"
            onClick={onNavigate}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm",
              pathname === "/produtos"
                ? "bg-burgundy text-cream"
                : "bg-white text-burgundy shadow-sm hover:bg-sand",
            )}
          >
            Todas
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
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm",
                  active
                    ? "bg-burgundy text-cream"
                    : "bg-white text-burgundy shadow-sm hover:bg-sand",
                )}
              >
                {category.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function CategoriesMobileList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const categories = useStoreCategories();

  return (
    <div className="ml-2 space-y-1 border-l border-line pl-3">
      <Link
        href="/produtos"
        onClick={onNavigate}
        className={cn(
          "block rounded-xl px-3 py-2 text-sm",
          pathname === "/produtos" ? "bg-sand font-semibold text-burgundy" : "text-ink/80",
        )}
      >
        Todas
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
  );
}
