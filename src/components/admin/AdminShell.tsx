"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Store,
  Tags,
  PanelsTopLeft,
  TicketPercent,
  X,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/produtos", label: "Produtos", icon: Package },
  { href: "/admin/categorias", label: "Categorias", icon: Tags },
  { href: "/admin/banners", label: "Banners", icon: PanelsTopLeft },
  { href: "/admin/fotos", label: "Fotos", icon: ImageIcon },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag },
  { href: "/admin/cupons", label: "Cupons", icon: TicketPercent },
];

export function AdminShell({
  children,
  email,
}: {
  children: React.ReactNode;
  email: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-cream lg:flex">
        <div className="border-b border-line px-5 py-5">
          <Logo />
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-muted">Painel Admin</p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-burgundy text-cream"
                    : "text-ink/80 hover:bg-sand",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-line p-4">
          <p className="truncate px-1 text-xs text-muted">{email}</p>
          <Link
            href="/conta"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white px-3 py-2.5 text-sm font-medium text-burgundy transition hover:bg-sand"
          >
            <Store className="h-4 w-4" />
            Ir para a loja / conta
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-burgundy px-3 py-2.5 text-sm font-medium text-cream transition hover:opacity-90"
          >
            <LogOut className="h-4 w-4" />
            Sair do painel
          </button>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-cream/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div>
            <Logo />
            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted">
              Painel
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/conta"
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-burgundy"
            >
              Loja
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenuOpen((value) => !value)}
              className="rounded-full bg-burgundy p-2 text-cream"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-ink/40"
              aria-label="Fechar"
              onClick={() => setMenuOpen(false)}
            />
            <aside className="absolute right-0 top-0 flex h-full w-[min(86vw,300px)] flex-col bg-cream p-4 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-serif text-2xl text-burgundy">Menu</p>
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full p-2 text-burgundy"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex flex-1 flex-col gap-1">
                {links.map((link) => {
                  const Icon = link.icon;
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium",
                        active ? "bg-burgundy text-cream" : "text-ink hover:bg-sand",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={logout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-burgundy px-3 py-2.5 text-sm font-medium text-cream"
              >
                <LogOut className="h-4 w-4" />
                Sair do painel
              </button>
            </aside>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          {children}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
          <ul className="flex gap-1 overflow-x-auto px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {links.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <li key={link.href} className="min-w-[4.5rem] flex-1">
                  <Link
                    href={link.href}
                    className={cn(
                      "flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-medium",
                      active ? "text-burgundy" : "text-muted",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active && "scale-110")} />
                    <span className="truncate">{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
