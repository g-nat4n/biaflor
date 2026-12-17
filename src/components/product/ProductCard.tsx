"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import { ColorSwatches } from "@/components/product/ColorSwatches";
import { getProductImages } from "@/data/products";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: Product;
  className?: string;
};

export function ProductCard({ product, className }: ProductCardProps) {
  const price = formatPrice(product.priceCents);
  const { isFavorite, toggleFavorite } = useFavorites();
  const [color, setColor] = useState(product.colors?.[0]);
  const gallery = useMemo(
    () => getProductImages(product, color),
    [product, color],
  );
  const image = gallery[0] ?? product.images[0];
  const favorited = isFavorite(product.id);

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[1.5rem] bg-cream shadow-[0_8px_24px_rgba(63,24,39,0.06)] transition duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_24px_48px_rgba(63,24,39,0.14)]",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <Link href={`/produto/${product.slug}`} className="absolute inset-0 block">
          <Image
            key={image}
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-110"
          />
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-burgundy/55 via-burgundy/0 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

        <button
          type="button"
          aria-label={favorited ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          onClick={() =>
            toggleFavorite({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              imageUrl: image,
            })
          }
          className="absolute right-3 top-3 z-10 rounded-full bg-cream/95 p-2 text-burgundy shadow-sm transition hover:scale-105"
        >
          <Heart className={cn("h-4 w-4", favorited && "fill-burgundy")} />
        </button>

        {product.badge ? (
          <span className="absolute left-0 top-4 rounded-r-full bg-burgundy px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream shadow-sm transition duration-500 group-hover:translate-x-1">
            {product.badge}
          </span>
        ) : null}

        <Link
          href={`/produto/${product.slug}`}
          className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 translate-y-4 items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-xs font-semibold text-burgundy opacity-0 shadow-lg transition duration-500 group-hover:translate-y-0 group-hover:opacity-100"
        >
          Ver detalhes
        </Link>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:gap-4 sm:p-5">
        <div className="space-y-1.5">
          <Link href={`/produto/${product.slug}`}>
            <h3 className="text-[15px] font-semibold leading-snug text-ink transition duration-300 group-hover:text-burgundy">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-baseline gap-2">
            <p className="text-lg font-semibold tracking-tight text-burgundy">{price}</p>
            {product.compareAtCents ? (
              <p className="text-sm text-muted line-through">
                {formatPrice(product.compareAtCents)}
              </p>
            ) : null}
          </div>
        </div>

        {product.colors?.length ? (
          <div className="space-y-1.5">
            <ColorSwatches
              colors={product.colors}
              value={color}
              hexByColor={product.colorHexes}
              size="sm"
              onChange={setColor}
            />
            {color ? (
              <p className="text-[11px] text-muted">{color}</p>
            ) : null}
          </div>
        ) : null}

        <Link
          href={`/produto/${product.slug}`}
          className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-full border border-burgundy bg-burgundy px-4 py-2.5 text-sm font-semibold text-cream transition duration-300 hover:bg-transparent hover:text-burgundy"
        >
          <ShoppingBag className="h-4 w-4 transition duration-300 group-hover:scale-110" />
          Comprar
        </Link>
      </div>
    </article>
  );
}
