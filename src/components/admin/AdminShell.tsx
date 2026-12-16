"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  Store,
  Tags,
  PanelsTopLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/produtos", label: "Produtos", icon: Package },
  { href: "/admin/categorias", label: "Categorias", icon: Tags },
  { href: "/admin/banners", label: "Banners", icon: PanelsTopLeft },
  { href: "/admin/fotos", label: "Fotos", icon: ImageIcon },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag },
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

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-cream lg:flex">
        <div className="border-b border-line px-5 py-6">
          <p className="font-serif text-3xl text-burgundy">biaflor</p>
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Painel Admin</p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);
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

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <div className="flex gap-2 overflow-x-auto border-b border-line bg-cream px-4 py-3 lg:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold",
                (
                  link.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(link.href)
                )
                  ? "bg-burgundy text-cream"
                  : "bg-white text-burgundy shadow-sm",
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/conta"
            className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-burgundy"
          >
            Conta / Loja
          </Link>
          <button
            type="button"
            onClick={logout}
            className="shrink-0 rounded-full bg-burgundy px-3 py-1.5 text-xs font-semibold text-cream"
          >
            Sair
          </button>
        </div>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
