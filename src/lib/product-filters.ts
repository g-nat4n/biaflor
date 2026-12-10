import type { Product } from "@/types";

export type FilterInput = {
  q?: string;
  categoria?: string;
  badge?: string;
  ordenar?: string;
  preco?: string;
};

function matchesPrice(product: Product, preco?: string) {
  if (!preco) return true;
  const value = product.priceCents / 100;
  if (preco === "0-50") return value <= 50;
  if (preco === "50-80") return value > 50 && value <= 80;
  if (preco === "80+") return value > 80;
  return true;
}

export function filterProducts(products: Product[], filters: FilterInput) {
  const query = filters.q?.toLowerCase().trim() ?? "";

  let result = products.filter((product) => {
    const matchesQuery =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
    const matchesCategory = !filters.categoria || product.category === filters.categoria;
    const matchesBadge = !filters.badge || product.badge === filters.badge;
    const matchesPriceRange = matchesPrice(product, filters.preco);
    return matchesQuery && matchesCategory && matchesBadge && matchesPriceRange;
  });

  switch (filters.ordenar) {
    case "menor-preco":
      result = [...result].sort((a, b) => a.priceCents - b.priceCents);
      break;
    case "maior-preco":
      result = [...result].sort((a, b) => b.priceCents - a.priceCents);
      break;
    case "nome":
      result = [...result].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
      break;
    default:
      break;
  }

  return result;
}
