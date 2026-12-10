export type ProductBadge = "Mais Vendido" | "Novidade" | "Promoção";

export type CategorySlug =
  | "conjuntos"
  | "sutias"
  | "calcinhas"
  | "pijamas"
  | "presentes";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  icon: "set" | "bra" | "panty" | "pajama" | "gift";
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  compareAtCents?: number;
  category: CategorySlug;
  badge?: ProductBadge;
  featured?: boolean;
  images: string[];
  colors?: string[];
  sizes?: string[];
};
