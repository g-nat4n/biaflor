import type { Product } from "@/types";

/** Estoque: cor → tamanho → quantidade. Sem cor usa a chave "_". */
export type VariantStock = Record<string, Record<string, number>>;

export function parseSizes(text: string) {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function emptySizeStock(sizes: string[], fallback = 0) {
  return Object.fromEntries(sizes.map((size) => [size, fallback])) as Record<
    string,
    number
  >;
}

export function sumVariantStock(variantStock?: VariantStock | null) {
  if (!variantStock) return 0;
  return Object.values(variantStock).reduce((total, bySize) => {
    return (
      total +
      Object.values(bySize ?? {}).reduce((sum, qty) => sum + (Number(qty) || 0), 0)
    );
  }, 0);
}

export function getAvailableStock(
  product: Pick<Product, "stock" | "colorStock" | "variantStock">,
  options?: { color?: string; size?: string },
) {
  const { color, size } = options ?? {};
  const variantStock = product.variantStock;

  if (variantStock && Object.keys(variantStock).length) {
    const colorKey =
      color && variantStock[color]
        ? color
        : variantStock["_"]
          ? "_"
          : color;

    if (colorKey && size && variantStock[colorKey]?.[size] != null) {
      return Number(variantStock[colorKey][size]) || 0;
    }
    if (colorKey && variantStock[colorKey]) {
      return Object.values(variantStock[colorKey]).reduce(
        (sum, qty) => sum + (Number(qty) || 0),
        0,
      );
    }
    if (size) {
      return Object.values(variantStock).reduce(
        (sum, bySize) => sum + (Number(bySize?.[size]) || 0),
        0,
      );
    }
    return sumVariantStock(variantStock);
  }

  if (color && product.colorStock && color in product.colorStock) {
    return Number(product.colorStock[color]) || 0;
  }

  return Number(product.stock) || 0;
}

export function formatStockSummary(
  variantStock: VariantStock | undefined,
  sizes: string[],
) {
  if (!variantStock || !sizes.length) return [];
  return Object.entries(variantStock).map(([color, bySize]) => {
    const parts = sizes.map((size) => `${size}: ${Number(bySize?.[size]) || 0}`);
    return `${color === "_" ? "Única" : color} · ${parts.join(" · ")}`;
  });
}
