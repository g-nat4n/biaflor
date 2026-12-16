"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ImageIcon, Package, ShoppingBag, Tags, Wallet } from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import type { Product } from "@/types";
import type { Banner } from "@/lib/cms";
import { formatPrice } from "@/lib/format";

type Stats = {
  products: number;
  categories: number;
  orders: number;
  banners: number;
  salesCents: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const load = async () => {
    const [statsRes, productsRes, bannersRes] = await Promise.all([
      fetch("/api/admin/stats"),
      fetch("/api/admin/products"),
      fetch("/api/admin/banners"),
    ]);
    const statsData = await statsRes.json();
    const productsData = await productsRes.json();
    const bannersData = await bannersRes.json();
    if (!statsRes.ok) throw new Error(statsData.error || "Erro");
    setStats(statsData);
    if (productsRes.ok) setProducts((productsData.products ?? []).slice(0, 6));
    if (bannersRes.ok) setBanners((bannersData.banners ?? []).slice(0, 3));
  };

  useEffect(() => {
    (async () => {
      try {
        await load();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Falha ao carregar");
      }
    })();
  }, []);

  const seedCatalog = async () => {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const response = await fetch("/api/admin/seed", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha no seed");
      setSeedMsg(data.seeded ? "Catálogo inicial importado." : "Banco já tinha dados.");
      await load();
    } catch (err) {
      setSeedMsg(err instanceof Error ? err.message : "Erro no seed");
    } finally {
      setSeeding(false);
    }
  };

  const cards = [
    {
      label: "Produtos",
      value: stats?.products,
      href: "/admin/produtos",
      icon: Package,
    },
    {
      label: "Categorias",
      value: stats?.categories,
      href: "/admin/categorias",
      icon: Tags,
    },
    {
      label: "Valores vendidos",
      value: stats ? formatPrice(stats.salesCents ?? 0) : undefined,
      href: "/admin/pedidos",
      icon: Wallet,
      isMoney: true,
    },
    {
      label: "Pedidos",
      value: stats?.orders,
      href: "/admin/pedidos",
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-4xl text-burgundy">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Visão rápida da loja, vendas e produtos recentes.
        </p>
      </div>

      {error ? <p className="text-sm text-burgundy">{error}</p> : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={seedCatalog}
          disabled={seeding}
          className="rounded-2xl border border-line bg-cream px-4 py-2 text-sm font-medium text-burgundy disabled:opacity-60"
        >
          {seeding ? "Importando..." : "Importar catálogo inicial"}
        </button>
        <Link
          href="/admin/fotos"
          className="inline-flex items-center gap-2 rounded-2xl bg-burgundy px-4 py-2 text-sm font-medium text-cream"
        >
          <ImageIcon className="h-4 w-4" />
          Biblioteca de fotos
        </Link>
        {seedMsg ? <p className="text-sm text-muted">{seedMsg}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-[1.5rem] bg-cream p-5 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">{card.label}</p>
                <Icon className="h-4 w-4 text-burgundy" />
              </div>
              <p
                className={`mt-3 font-semibold text-burgundy ${
                  card.isMoney ? "text-2xl sm:text-3xl" : "text-3xl"
                }`}
              >
                {card.value ?? "—"}
              </p>
              {card.isMoney ? (
                <p className="mt-1 text-[11px] text-muted">Pedidos pagos e enviados</p>
              ) : null}
            </Link>
          );
        })}
      </div>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-serif text-2xl text-burgundy">Produtos recentes</h2>
          <Link href="/admin/produtos" className="text-sm font-medium text-burgundy">
            Ver todos
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Link
              key={product.id}
              href="/admin/produtos"
              className="overflow-hidden rounded-[1.5rem] bg-cream shadow-[var(--shadow-card)] transition hover:-translate-y-0.5"
            >
              <AdminImage
                src={product.images[0]}
                alt={product.name}
                className="aspect-[4/5] w-full"
              />
              <div className="p-4">
                <p className="font-semibold text-burgundy">{product.name}</p>
                <p className="text-xs text-muted">{product.category}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-serif text-2xl text-burgundy">Banners</h2>
          <Link href="/admin/banners" className="text-sm font-medium text-burgundy">
            Gerenciar
          </Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {banners.map((banner) => (
            <Link
              key={banner.id}
              href="/admin/banners"
              className="overflow-hidden rounded-[1.5rem] bg-cream shadow-[var(--shadow-card)]"
            >
              <div className="relative">
                <AdminImage
                  src={banner.image}
                  alt={banner.title}
                  className="aspect-[16/10] w-full"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-burgundy/75 to-transparent p-3 text-cream">
                  <p className="font-serif text-lg leading-tight">{banner.title}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
