export type ProductBadge = "Mais Vendido" | "Novidade" | "Promoção";

/** Slugs conhecidos da loja; CMS pode criar outros. */
export type CategorySlug =
  | "conjuntos"
  | "sutias"
  | "calcinhas"
  | "pijamas"
  | "presentes"
  | (string & {});

export type Category = {
  slug: string;
  name: string;
  description: string;
  icon: "set" | "bra" | "panty" | "pajama" | "gift" | string;
  image: string;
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
  /** Fotos por cor — ao trocar a cor, a galeria muda. */
  colorImages?: Record<string, string[]>;
  /** Hex da bolinha por cor (ex: { Rosa: "#d48a9c" }). */
  colorHexes?: Record<string, string>;
  colors?: string[];
  sizes?: string[];
  /** Estoque total da peça (soma das variantes). */
  stock?: number;
  /** Estoque por cor (legado). */
  colorStock?: Record<string, number>;
  /** Estoque por cor e tamanho: { Rosa: { P: 2, M: 5 } }. Sem cor usa "_". */
  variantStock?: Record<string, Record<string, number>>;
};
