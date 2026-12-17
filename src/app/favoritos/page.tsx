"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import { AdminImage } from "@/components/admin/AdminImage";
import { formatPrice } from "@/lib/format";

export default function FavoritesPage() {
  const { items, removeFavorite, count } = useFavorites();

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="space-y-2 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose">
              Lista de desejos
            </p>
            <h1 className="font-script text-4xl text-burgundy sm:text-5xl">Favoritos</h1>
            <p className="text-sm text-muted">
              {count
                ? `${count} peça${count > 1 ? "s" : ""} salva${count > 1 ? "s" : ""} na sua conta.`
                : "Salve as peças que você ama e volte nelas quando quiser."}
            </p>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-[2rem] bg-cream px-6 py-16 text-center shadow-[var(--shadow-card)]">
              <span className="rounded-full bg-blush-soft p-4 text-burgundy">
                <Heart className="h-6 w-6" />
              </span>
              <p className="max-w-md text-sm text-muted">
                Sua lista ainda está vazia. Explore a coleção e toque no coração para
                guardar as favoritas.
              </p>
              <Button href="/produtos">Ver produtos</Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item.productId}
                  className="overflow-hidden rounded-[1.5rem] bg-cream shadow-[var(--shadow-card)]"
                >
                  <Link href={`/produto/${item.slug}`} className="block">
                    <AdminImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="aspect-[4/5] w-full"
                    />
                  </Link>
                  <div className="space-y-3 p-4">
                    <div>
                      <Link
                        href={`/produto/${item.slug}`}
                        className="font-semibold text-burgundy"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-muted">{formatPrice(item.priceCents)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button href={`/produto/${item.slug}`} className="flex-1">
                        <ShoppingBag className="h-4 w-4" />
                        Ver peça
                      </Button>
                      <button
                        type="button"
                        aria-label="Remover dos favoritos"
                        onClick={() => removeFavorite(item.productId)}
                        className="rounded-full border border-line px-3 text-burgundy"
                      >
                        <Heart className="h-4 w-4 fill-burgundy" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </StoreShell>
  );
}
