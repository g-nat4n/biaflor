"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Home, Search, User } from "lucide-react";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import { fetchCustomerMe } from "@/lib/customer-me";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();
  const { count } = useFavorites();
  const [accountHref, setAccountHref] = useState("/login");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetchCustomerMe();
        if (!response.ok || cancelled) return;
        setAccountHref("/conta");
      } catch {
        // keep login
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const items = [
    { href: "/", label: "Início", icon: Home },
    { href: "/produtos", label: "Buscar", icon: Search },
    { href: "/favoritos", label: "Favoritos", icon: Heart, badge: count },
    { href: accountHref, label: "Conta", icon: User },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : item.href === "/login" || item.href === "/conta"
                ? pathname.startsWith("/login") || pathname.startsWith("/conta")
                : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center gap-1 px-2 py-2.5 text-[11px] font-medium",
                  active ? "text-burgundy" : "text-muted",
                )}
              >
                <Icon className={cn("h-5 w-5", active && "fill-burgundy/10")} />
                {item.badge ? (
                  <span className="absolute right-[28%] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[9px] font-bold text-cream">
                    {item.badge}
                  </span>
                ) : null}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
