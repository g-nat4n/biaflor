"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Heart, MessageCircle, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import { ColorSwatches } from "@/components/product/ColorSwatches";
import { Button } from "@/components/ui/Button";
import { getProductImages } from "@/data/products";
import { FREE_SHIPPING_FROM, whatsappProductMessage } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import {
  calculateShipping,
  formatCep,
  type ShippingQuote,
} from "@/lib/shipping";
import { cn } from "@/lib/utils";
import { getAvailableStock } from "@/lib/stock";
import type { Product } from "@/types";

export function ProductDetails({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, closeCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(product.sizes?.[0]);
  const [color, setColor] = useState(product.colors?.[0]);
  const [cepInput, setCepInput] = useState("");
  const [shipping, setShipping] = useState<ShippingQuote | null>(null);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const price = formatPrice(product.priceCents);

  const gallery = useMemo(
    () => getProductImages(product, color),
    [product, color],
  );

  const availableStock = useMemo(
    () => getAvailableStock(product, { color, size }),
    [product, color, size],
  );

  const outOfStock = availableStock <= 0;

  const handleSelectColor = (option: string) => {
    setColor(option);
    setActiveImage(0);
  };

  const handleCalculateShipping = () => {
    try {
      setShippingError(null);
      setShipping(calculateShipping(cepInput, product.priceCents));
    } catch (error) {
      setShipping(null);
      setShippingError(
        error instanceof Error ? error.message : "Não foi possível calcular o frete.",
      );
    }
  };

  const lineItem = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    priceCents: product.priceCents,
    imageUrl: gallery[0] ?? product.images[0],
    size,
    color,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="space-y-3">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-blush-soft shadow-[var(--shadow-card)]">
          <Image
            key={gallery[activeImage] ?? gallery[0]}
            src={gallery[activeImage] ?? gallery[0]}
            alt={`${product.name}${color ? ` — ${color}` : ""}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition duration-500"
          />
          {product.badge ? (
            <span className="absolute left-4 top-4 rounded-full bg-burgundy px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-cream">
              {product.badge}
            </span>
          ) : null}
          <button
            type="button"
            aria-label={
              isFavorite(product.id)
                ? "Remover dos favoritos"
                : "Adicionar aos favoritos"
            }
            onClick={() =>
              toggleFavorite({
                productId: product.id,
                slug: product.slug,
                name: product.name,
                priceCents: product.priceCents,
                imageUrl: gallery[0] ?? product.images[0],
              })
            }
            className="absolute right-4 top-4 rounded-full bg-cream/95 p-2.5 text-burgundy shadow-sm transition hover:scale-105"
          >
            <Heart
              className={cn(
                "h-5 w-5",
                isFavorite(product.id) && "fill-burgundy",
              )}
            />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {gallery.map((image, index) => (
            <button
              key={`${color ?? "default"}-${image}-${index}`}
              type="button"
              onClick={() => setActiveImage(index)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-2xl border-2",
                activeImage === index ? "border-burgundy" : "border-transparent",
              )}
            >
              <Image src={image} alt="" fill className="object-cover" sizes="120px" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
            {product.category}
          </p>
          <h1 className="display text-4xl sm:text-5xl">{product.name}</h1>
          <div className="flex items-baseline gap-3">
            <p className="text-2xl font-semibold text-ink">{price}</p>
            {product.compareAtCents ? (
              <p className="text-base text-muted line-through">
                {formatPrice(product.compareAtCents)}
              </p>
            ) : null}
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            {product.description}
          </p>
          <p
            className={cn(
              "text-sm font-medium",
              outOfStock ? "text-burgundy" : "text-muted",
            )}
          >
            {outOfStock
              ? "Esgotado neste tamanho/cor"
              : `${availableStock} ${availableStock === 1 ? "peça" : "peças"} em estoque${
                  color || size
                    ? ` · ${[color, size].filter(Boolean).join(" / ")}`
                    : ""
                }`}
          </p>
        </div>

        {product.colors?.length ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-burgundy">Cor: {color}</p>
            <ColorSwatches
              colors={product.colors}
              value={color}
              hexByColor={product.colorHexes}
              showLabels
              onChange={handleSelectColor}
            />
            <p className="text-xs text-muted">
              Toque na bolinha para ver a peça na cor escolhida.
            </p>
          </div>
        ) : null}

        {product.sizes?.length ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-burgundy">Tamanho: {size}</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((option) => {
                const qty = getAvailableStock(product, { color, size: option });
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSize(option)}
                    disabled={qty <= 0}
                    className={cn(
                      "min-w-12 rounded-full px-4 py-2 text-sm font-medium",
                      size === option
                        ? "bg-burgundy text-cream"
                        : "bg-blush-soft text-burgundy",
                      qty <= 0 && "cursor-not-allowed opacity-40",
                    )}
                  >
                    {option}
                    {product.variantStock ? (
                      <span className="ml-1 text-[10px] opacity-80">({qty})</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            className="sm:flex-1"
            disabled={outOfStock}
            onClick={() => addItem(lineItem)}
          >
            <ShoppingBag className="h-4 w-4" />
            {outOfStock ? "Esgotado" : "Adicionar ao carrinho"}
          </Button>
          <Button
            href={whatsappProductMessage(product.name, price)}
            external
            variant="ghost"
            className="sm:flex-1"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
        </div>

        <Button
          className="w-full py-4 text-base"
          disabled={outOfStock}
          onClick={() => {
            addItem(lineItem);
            closeCart();
            router.push("/carrinho");
          }}
        >
          <ShoppingBag className="h-5 w-5" />
          {outOfStock ? "Indisponível" : "Comprar"}
        </Button>

        <div className="space-y-3 rounded-[1.5rem] bg-sand/80 p-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-burgundy shadow-sm">
              <Truck className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1 space-y-3">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-burgundy">Frete</p>
                <p className="text-sm text-muted">
                  Calcule o frete pelo CEP. Frete grátis acima de{" "}
                  {formatPrice(FREE_SHIPPING_FROM)}.
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  value={cepInput}
                  onChange={(event) => {
                    setCepInput(formatCep(event.target.value));
                    setShipping(null);
                    setShippingError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleCalculateShipping();
                    }
                  }}
                  placeholder="00000-000"
                  inputMode="numeric"
                  aria-label="CEP"
                  className="w-full rounded-2xl border border-line bg-cream px-4 py-2.5 text-sm outline-none ring-burgundy/20 focus:ring-2"
                />
                <button
                  type="button"
                  onClick={handleCalculateShipping}
                  className="shrink-0 rounded-full bg-burgundy px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-burgundy-deep"
                >
                  Calcular
                </button>
              </div>

              {shippingError ? (
                <p className="text-xs text-burgundy">{shippingError}</p>
              ) : null}

              {shipping ? (
                <div className="rounded-2xl bg-cream px-3 py-2.5 text-sm">
                  <p className="font-medium text-ink">{shipping.message}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    CEP {formatCep(shipping.cep)} ·{" "}
                    {shipping.freeShipping
                      ? "Grátis nesta peça (acima do mínimo)"
                      : formatPrice(shipping.priceCents)}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted">
                  Enviamos para todo o Brasil · prazo estimado por região.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
