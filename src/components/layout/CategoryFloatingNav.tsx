"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { categories as seedCategories } from "@/data/products";
import { cn } from "@/lib/utils";

type NavCategory = { slug: string; name: string };

export function CategoryFloatingNav() {
  const pathname = usePathname();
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
          .filter((item): item is NavCategory =>
            Boolean(item.slug && item.name),
          )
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

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/login")
  ) {
    return null;
  }

  return (
    <div className="border-b border-line/60 bg-cream/95 shadow-[0_8px_20px_rgba(63,24,39,0.06)] backdrop-blur-md">
      <nav
        aria-label="Categorias"
        className="container-main flex gap-2 overflow-x-auto py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <Link
          href="/produtos"
          className={cn(
            "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm",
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
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm",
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
  );
}
