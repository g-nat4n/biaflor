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

const DESTAQUES = [
  { href: "/produtos?badge=Novidade", label: "Novidades" },
  { href: "/produtos?badge=Mais+Vendido", label: "Mais vendidos" },
  { href: "/produtos?badge=Promo%C3%A7%C3%A3o", label: "Promoções" },
  { href: "/produtos", label: "Ver tudo" },
] as const;

const AJUDA = [
  { href: "/guia-de-tamanhos", label: "Guia de tamanhos" },
  { href: "/formas-de-pagamento", label: "Formas de pagamento" },
  { href: "/trocas-e-devolucoes", label: "Trocas e devoluções" },
  { href: "/contato", label: "Fale conosco" },
] as const;

function MegaColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-3 text-sm font-semibold text-ink">{title}</p>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function MegaLink({
  href,
  children,
  onNavigate,
  active,
}: {
  href: string;
  children: React.ReactNode;
  onNavigate?: () => void;
  active?: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        className={cn(
          "text-sm transition hover:text-burgundy",
          active ? "font-medium text-burgundy" : "text-ink/70",
        )}
      >
        {children}
      </Link>
    </li>
  );
}

/** Mega menu estilo Nike — faixa larga com colunas ao passar em Categorias. */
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
        "absolute inset-x-0 top-full z-50 transition duration-200",
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0",
      )}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* ponte de hover para não fechar ao descer o mouse */}
      <div className="h-2 bg-transparent" />
      <div className="border-b border-line bg-cream shadow-[0_18px_40px_rgba(63,24,39,0.10)]">
        <nav
          aria-label="Categorias"
          className="container-main grid gap-8 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10 lg:py-10"
        >
          <MegaColumn title="Categorias">
            <MegaLink
              href="/produtos"
              onNavigate={onNavigate}
              active={pathname === "/produtos"}
            >
              Todas as peças
            </MegaLink>
            {categories.map((category) => {
              const href = `/categoria/${category.slug}`;
              const active =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <MegaLink
                  key={category.slug}
                  href={href}
                  onNavigate={onNavigate}
                  active={active}
                >
                  {category.name}
                </MegaLink>
              );
            })}
          </MegaColumn>

          <MegaColumn title="Destaques">
            {DESTAQUES.map((item) => (
              <MegaLink key={item.href} href={item.href} onNavigate={onNavigate}>
                {item.label}
              </MegaLink>
            ))}
          </MegaColumn>

          <MegaColumn title="Coleção">
            {categories.slice(0, 4).map((category) => (
              <MegaLink
                key={`colecao-${category.slug}`}
                href={`/categoria/${category.slug}`}
                onNavigate={onNavigate}
              >
                {category.name}
              </MegaLink>
            ))}
            <MegaLink href="/produtos" onNavigate={onNavigate}>
              Explorar loja
            </MegaLink>
          </MegaColumn>

          <MegaColumn title="Ajuda">
            {AJUDA.map((item) => (
              <MegaLink key={item.href} href={item.href} onNavigate={onNavigate}>
                {item.label}
              </MegaLink>
            ))}
          </MegaColumn>
        </nav>
      </div>
    </div>
  );
}

export function CategoriesMobileList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const categories = useStoreCategories();

  return (
    <div className="ml-2 space-y-4 border-l border-line pl-3">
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
          Destaques
        </p>
        {DESTAQUES.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className="block rounded-xl px-3 py-2 text-sm text-ink/80"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
