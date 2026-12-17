"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useCart } from "@/components/cart/CartProvider";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import {
  CategoriesHoverMenu,
  CategoriesMobileList,
} from "@/components/layout/CategoryFloatingNav";
import { FREE_SHIPPING_FROM, NAV_LINKS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const { count, openCart } = useCart();
  const { count: favoritesCount } = useFavorites();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [accountHref, setAccountHref] = useState("/login");
  const [accountLabel, setAccountLabel] = useState("Entrar / Minha Conta");
  const closeTimer = useRef<number | null>(null);

  const openCategories = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setCategoriesOpen(true);
  };

  const closeCategories = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    // Delay maior pra dar tempo de ir até o menu
    closeTimer.current = window.setTimeout(() => setCategoriesOpen(false), 800);
  };

  useEffect(() => {
    setCategoriesOpen(false);
    setMobileCategoriesOpen(false);
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/customer/me");
        if (!response.ok) return;
        const data = (await response.json()) as {
          customer?: { name?: string };
        };
        if (cancelled) return;
        setAccountHref("/conta");
        setAccountLabel(
          data.customer?.name
            ? `Olá, ${data.customer.name.split(" ")[0]}`
            : "Minha Conta",
        );
      } catch {
        // mantém link de login
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-burgundy text-cream">
        <div className="container-main py-2 text-center text-xs sm:text-sm">
          <p className="font-medium tracking-wide">
            ♡ Frete grátis para compras acima de {formatPrice(FREE_SHIPPING_FROM)} ♡
          </p>
        </div>
      </div>

      <div className="relative border-b border-line/70 bg-cream/95 backdrop-blur-md">
        <div className="container-main grid h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 lg:h-[4.5rem] lg:grid-cols-[auto_1fr_auto] lg:gap-4">
          <button
            type="button"
            className="justify-self-start rounded-full p-2 text-burgundy lg:hidden"
            aria-label="Abrir menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <Logo className="min-w-0 justify-self-center lg:justify-self-start" />

          <nav className="hidden items-center justify-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : link.href === "/produtos"
                    ? pathname.startsWith("/produtos") ||
                      pathname.startsWith("/categoria/")
                    : pathname.startsWith(link.href);

              if (link.label === "Categorias") {
                return (
                  <div
                    key={link.href}
                    className="relative"
                    onMouseEnter={openCategories}
                    onMouseLeave={closeCategories}
                  >
                    <Link
                      href={link.href}
                      aria-expanded={categoriesOpen}
                      aria-haspopup="true"
                      className={cn(
                        "relative inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium transition-colors duration-300",
                        "after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-[2px] after:origin-left after:rounded-full after:bg-burgundy after:transition-transform after:duration-300",
                        active || categoriesOpen
                          ? "text-burgundy after:scale-x-100"
                          : "text-ink/75 after:scale-x-0 hover:text-burgundy hover:after:scale-x-100",
                      )}
                      onFocus={openCategories}
                    >
                      {link.label}
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-out",
                          categoriesOpen && "rotate-180",
                        )}
                      />
                    </Link>
                    <CategoriesHoverMenu
                      open={categoriesOpen}
                      onNavigate={() => setCategoriesOpen(false)}
                      onMouseEnter={openCategories}
                      onMouseLeave={closeCategories}
                    />
                  </div>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-3.5 py-2 text-sm font-medium transition-colors duration-300",
                    "after:absolute after:bottom-1 after:left-3.5 after:right-3.5 after:h-[2px] after:origin-left after:rounded-full after:bg-burgundy after:transition-transform after:duration-300",
                    active
                      ? "text-burgundy after:scale-x-100"
                      : "text-ink/75 after:scale-x-0 hover:text-burgundy hover:after:scale-x-100",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center justify-self-end gap-0.5">
            <button
              type="button"
              aria-label="Buscar"
              className="rounded-full p-2 text-burgundy transition hover:bg-sand"
              onClick={() => setSearchOpen((value) => !value)}
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/favoritos"
              aria-label="Favoritos"
              title="Favoritos"
              className="relative rounded-full p-2 text-burgundy transition hover:bg-sand"
            >
              <Heart
                className={cn("h-5 w-5", favoritesCount > 0 && "fill-burgundy/20")}
              />
              {favoritesCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-bold text-cream">
                  {favoritesCount}
                </span>
              ) : null}
            </Link>
            <Link
              href={accountHref}
              aria-label={accountLabel}
              title={accountLabel}
              className="rounded-full p-2 text-burgundy transition hover:bg-sand"
            >
              <User className="h-5 w-5" />
            </Link>
            <button
              type="button"
              aria-label="Carrinho"
              className="relative rounded-full p-2 text-burgundy transition hover:bg-sand"
              onClick={openCart}
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-bold text-cream">
                {count}
              </span>
            </button>
          </div>
        </div>

        {searchOpen ? (
          <div className="container-main pb-4">
            <form action="/produtos" className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                type="search"
                placeholder="Buscar produtos..."
                className="w-full rounded-full border border-line bg-white py-3 pl-11 pr-4 text-sm outline-none ring-burgundy/30 placeholder:text-muted focus:ring-2"
                autoFocus
              />
            </form>
          </div>
        ) : null}
      </div>

      {open ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 flex h-full w-[min(86vw,320px)] flex-col bg-cream p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button
                type="button"
                aria-label="Fechar"
                className="rounded-full p-2 text-burgundy"
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                if (link.label === "Categorias") {
                  return (
                    <div key={link.href} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setMobileCategoriesOpen((value) => !value)}
                        className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-base font-medium text-ink hover:bg-sand"
                      >
                        Categorias
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 transition duration-300",
                            mobileCategoriesOpen && "rotate-180",
                          )}
                        />
                      </button>
                      {mobileCategoriesOpen ? (
                        <CategoriesMobileList onNavigate={() => setOpen(false)} />
                      ) : null}
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-2xl px-4 py-3 text-base font-medium text-ink hover:bg-sand"
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/favoritos"
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-base font-medium text-ink hover:bg-sand"
              >
                Favoritos {favoritesCount > 0 ? `(${favoritesCount})` : ""}
              </Link>
              <Link
                href={accountHref}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-base font-medium text-ink hover:bg-sand"
              >
                {accountLabel}
              </Link>
            </nav>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
