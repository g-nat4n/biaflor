import type { Category, Product } from "@/types";

export const categories: Category[] = [
  {
    slug: "conjuntos",
    name: "Conjuntos",
    description: "Combinações delicadas pensadas para valorizar cada curva.",
    icon: "set",
    image: "/instagram/post-1.jpg",
  },
  {
    slug: "sutias",
    name: "Sutiãs",
    description: "Conforto e sustentação com acabamento sofisticado.",
    icon: "bra",
    image: "/instagram/post-6.jpg",
  },
  {
    slug: "calcinhas",
    name: "Calcinhas",
    description: "Modelagens leves, macias e com toque especial.",
    icon: "panty",
    image: "/instagram/post-3.jpg",
  },
  {
    slug: "pijamas",
    name: "Pijamas",
    description: "Noites aconchegantes com charme e maciez.",
    icon: "pajama",
    image: "/instagram/post-4.jpg",
  },
  {
    slug: "presentes",
    name: "Presentes",
    description: "Kits prontos para presentear com carinho.",
    icon: "gift",
    image: "/instagram/post-5.jpg",
  },
];

export const products: Product[] = [
  {
    id: "1",
    slug: "conjunto-renda-delicada",
    name: "Conjunto Renda Delicada",
    description:
      "Conjunto em renda suave com alças reguláveis e acabamento artesanal. Perfeito para o dia a dia e para momentos especiais.",
    priceCents: 6990,
    category: "conjuntos",
    badge: "Mais Vendido",
    featured: true,
    images: ["/instagram/post-1.jpg", "/instagram/post-6.jpg"],
    colors: ["Rosa", "Preto", "Branco"],
    colorImages: {
      Rosa: ["/instagram/post-1.jpg", "/instagram/post-5.jpg"],
      Preto: ["/instagram/post-6.jpg", "/instagram/post-3.jpg"],
      Branco: ["/instagram/post-7.jpg", "/instagram/post-2.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "2",
    slug: "sutia-conforto-diario",
    name: "Sutiã Conforto Diário",
    description:
      "Sutiã sem aro com forro macio e design clean. Ideal para o dia a dia sem abrir mão da beleza.",
    priceCents: 4990,
    category: "sutias",
    badge: "Novidade",
    featured: true,
    images: ["/instagram/post-2.jpg", "/instagram/post-7.jpg"],
    colors: ["Nude", "Rosa", "Preto"],
    colorImages: {
      Nude: ["/instagram/post-2.jpg", "/instagram/post-7.jpg"],
      Rosa: ["/instagram/post-1.jpg", "/instagram/post-5.jpg"],
      Preto: ["/instagram/post-6.jpg", "/instagram/post-8.jpg"],
    },
    sizes: ["P", "M", "G", "GG"],
  },
  {
    id: "3",
    slug: "calcinha-fio-seducao",
    name: "Calcinha Fio Sedução",
    description:
      "Modelagem fio dental em microfibra com detalhes em renda. Leve, sensual e confortável.",
    priceCents: 2990,
    category: "calcinhas",
    badge: "Mais Vendido",
    featured: true,
    images: ["/instagram/post-3.jpg", "/instagram/post-8.jpg"],
    colors: ["Preto", "Vermelho", "Nude"],
    colorImages: {
      Preto: ["/instagram/post-3.jpg", "/instagram/post-8.jpg"],
      Vermelho: ["/instagram/post-9.jpg", "/instagram/post-6.jpg"],
      Nude: ["/instagram/post-2.jpg", "/instagram/post-7.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "4",
    slug: "pijama-noite-suave",
    name: "Pijama Noite Suave",
    description:
      "Conjunto de pijama em tecido fluido com toque gelado. Romântico, leve e perfeito para relaxar.",
    priceCents: 8990,
    category: "pijamas",
    badge: "Novidade",
    featured: true,
    images: ["/instagram/post-4.jpg", "/instagram/post-9.jpg"],
    colors: ["Rosa Claro", "Lilás", "Off-white"],
    colorImages: {
      "Rosa Claro": ["/instagram/post-4.jpg", "/instagram/post-1.jpg"],
      Lilás: ["/instagram/post-9.jpg", "/instagram/post-5.jpg"],
      "Off-white": ["/instagram/post-7.jpg", "/instagram/post-2.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "5",
    slug: "conjunto-flor-de-seda",
    name: "Conjunto Flor de Seda",
    description:
      "Peças em seda acetinada com detalhe floral bordado. Um toque de luxo para noites especiais.",
    priceCents: 11990,
    compareAtCents: 13990,
    category: "conjuntos",
    badge: "Promoção",
    featured: true,
    images: ["/instagram/post-5.jpg", "/instagram/post-10.jpg"],
    colors: ["Champagne", "Vinho"],
    colorImages: {
      Champagne: ["/instagram/post-5.jpg", "/instagram/post-10.jpg"],
      Vinho: ["/instagram/post-9.jpg", "/instagram/post-6.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "6",
    slug: "sutia-renda-romantica",
    name: "Sutiã Renda Romântica",
    description:
      "Renda floral com bojo suave e costas em elástico decorado. Romance em cada ponto.",
    priceCents: 5490,
    category: "sutias",
    featured: true,
    images: ["/instagram/post-6.jpg", "/instagram/post-11.jpg"],
    colors: ["Rosa Antigo", "Preto"],
    colorImages: {
      "Rosa Antigo": ["/instagram/post-6.jpg", "/instagram/post-1.jpg"],
      Preto: ["/instagram/post-11.jpg", "/instagram/post-3.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "7",
    slug: "kit-presente-carinho",
    name: "Kit Presente Carinho",
    description:
      "Kit com conjunto + sache aromático em embalagem especial. Pronto para presentear.",
    priceCents: 9990,
    category: "presentes",
    badge: "Novidade",
    featured: true,
    images: ["/instagram/post-7.jpg", "/instagram/post-1.jpg"],
    colors: ["Rosa", "Neutro"],
    colorImages: {
      Rosa: ["/instagram/post-7.jpg", "/instagram/post-1.jpg"],
      Neutro: ["/instagram/post-2.jpg", "/instagram/post-10.jpg"],
    },
    sizes: ["Único"],
  },
  {
    id: "8",
    slug: "calcinha-alta-confort",
    name: "Calcinha Alta Confort",
    description:
      "Cintura alta modeladora com tecido respirável. Conforto discreto para o dia inteiro.",
    priceCents: 3490,
    category: "calcinhas",
    featured: true,
    images: ["/instagram/post-8.jpg", "/instagram/post-2.jpg"],
    colors: ["Nude", "Preto", "Rosa"],
    colorImages: {
      Nude: ["/instagram/post-8.jpg", "/instagram/post-2.jpg"],
      Preto: ["/instagram/post-3.jpg", "/instagram/post-11.jpg"],
      Rosa: ["/instagram/post-1.jpg", "/instagram/post-5.jpg"],
    },
    sizes: ["P", "M", "G", "GG"],
  },
  {
    id: "9",
    slug: "conjunto-noite-bordo",
    name: "Conjunto Noite Bordô",
    description:
      "Conjunto em renda bordô com alças finas e acabamento acetinado. Ideal para noites especiais.",
    priceCents: 7990,
    category: "conjuntos",
    badge: "Novidade",
    featured: true,
    images: ["/instagram/post-9.jpg", "/instagram/post-3.jpg"],
    colors: ["Bordô", "Preto"],
    colorImages: {
      Bordô: ["/instagram/post-9.jpg", "/instagram/post-6.jpg"],
      Preto: ["/instagram/post-3.jpg", "/instagram/post-8.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "10",
    slug: "sutia-tomara-que-caia",
    name: "Sutiã Tomara Que Caia",
    description:
      "Modelagem sem alça com silicone antiderrapante e bojo moldado para sustentar com leveza.",
    priceCents: 5990,
    category: "sutias",
    badge: "Mais Vendido",
    featured: true,
    images: ["/instagram/post-10.jpg", "/instagram/post-4.jpg"],
    colors: ["Preto", "Nude", "Branco"],
    colorImages: {
      Preto: ["/instagram/post-10.jpg", "/instagram/post-3.jpg"],
      Nude: ["/instagram/post-2.jpg", "/instagram/post-7.jpg"],
      Branco: ["/instagram/post-4.jpg", "/instagram/post-5.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "11",
    slug: "calcinha-renda-lateral",
    name: "Calcinha Renda Lateral",
    description:
      "Laterais em renda com cós macio e forro confortável. Combina com qualquer sutiã da coleção.",
    priceCents: 2790,
    category: "calcinhas",
    featured: true,
    images: ["/instagram/post-11.jpg", "/instagram/post-5.jpg"],
    colors: ["Rosa", "Preto", "Branco"],
    colorImages: {
      Rosa: ["/instagram/post-11.jpg", "/instagram/post-5.jpg"],
      Preto: ["/instagram/post-3.jpg", "/instagram/post-8.jpg"],
      Branco: ["/instagram/post-7.jpg", "/instagram/post-2.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "12",
    slug: "pijama-short-doce",
    name: "Pijama Short Doce",
    description:
      "Short doll em tecido leve com detalhe de laço. Perfeito para noites quentinhas e aconchegantes.",
    priceCents: 7490,
    category: "pijamas",
    badge: "Novidade",
    featured: true,
    images: ["/instagram/post-1.jpg", "/instagram/post-6.jpg"],
    colors: ["Rosa Claro", "Branco"],
    colorImages: {
      "Rosa Claro": ["/instagram/post-1.jpg", "/instagram/post-4.jpg"],
      Branco: ["/instagram/post-7.jpg", "/instagram/post-2.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "13",
    slug: "kit-lua-de-mel",
    name: "Kit Lua de Mel",
    description:
      "Kit especial com conjunto + robe leve em embalagem pronta para presentear.",
    priceCents: 14990,
    compareAtCents: 16990,
    category: "presentes",
    badge: "Promoção",
    featured: true,
    images: ["/instagram/post-2.jpg", "/instagram/post-7.jpg"],
    colors: ["Champagne", "Branco"],
    colorImages: {
      Champagne: ["/instagram/post-2.jpg", "/instagram/post-5.jpg"],
      Branco: ["/instagram/post-7.jpg", "/instagram/post-4.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "14",
    slug: "conjunto-basico-essencial",
    name: "Conjunto Básico Essencial",
    description:
      "Peças lisas e versáteis para o dia a dia, com toque macio e caimento impecável.",
    priceCents: 6490,
    category: "conjuntos",
    featured: true,
    images: ["/instagram/post-3.jpg", "/instagram/post-8.jpg"],
    colors: ["Nude", "Preto", "Branco"],
    colorImages: {
      Nude: ["/instagram/post-2.jpg", "/instagram/post-7.jpg"],
      Preto: ["/instagram/post-3.jpg", "/instagram/post-8.jpg"],
      Branco: ["/instagram/post-4.jpg", "/instagram/post-10.jpg"],
    },
    sizes: ["P", "M", "G", "GG"],
  },
  {
    id: "15",
    slug: "sutia-push-up-soft",
    name: "Sutiã Push-up Soft",
    description:
      "Push-up suave com espuma leve e alças reguláveis. Realça o colo com muito conforto.",
    priceCents: 6290,
    category: "sutias",
    badge: "Mais Vendido",
    featured: true,
    images: ["/instagram/post-4.jpg", "/instagram/post-9.jpg"],
    colors: ["Preto", "Nude", "Rosa"],
    colorImages: {
      Preto: ["/instagram/post-9.jpg", "/instagram/post-3.jpg"],
      Nude: ["/instagram/post-2.jpg", "/instagram/post-7.jpg"],
      Rosa: ["/instagram/post-1.jpg", "/instagram/post-5.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
  {
    id: "16",
    slug: "robe-seda-manha",
    name: "Robe Seda Manhã",
    description:
      "Robe fluido com cintura amarrada e toque acetinado. Para começar o dia com elegância.",
    priceCents: 10990,
    category: "pijamas",
    badge: "Novidade",
    featured: true,
    images: ["/instagram/post-5.jpg", "/instagram/post-10.jpg"],
    colors: ["Champagne", "Rosa Antigo"],
    colorImages: {
      Champagne: ["/instagram/post-5.jpg", "/instagram/post-10.jpg"],
      "Rosa Antigo": ["/instagram/post-1.jpg", "/instagram/post-6.jpg"],
    },
    sizes: ["P", "M", "G"],
  },
];

export function getProductImages(product: Product, color?: string) {
  if (color && product.colorImages?.[color]?.length) {
    return product.colorImages[color];
  }
  return product.images;
}

export const instagramPosts = [
  "/instagram/post-1.jpg",
  "/instagram/post-2.jpg",
  "/instagram/post-3.jpg",
  "/instagram/post-4.jpg",
  "/instagram/post-5.jpg",
  "/instagram/post-6.jpg",
  "/instagram/post-7.jpg",
  "/instagram/post-8.jpg",
  "/instagram/post-9.jpg",
  "/instagram/post-10.jpg",
  "/instagram/post-11.jpg",
];

export function getFeaturedProducts() {
  return products.filter((product) => product.featured);
}

export function getCollectionProducts(limit = 8) {
  if (products.length <= limit) return products;
  return products.slice(products.length - limit);
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductsByCategory(slug: string) {
  return products.filter((product) => product.category === slug);
}

export function getCategoryBySlug(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getRelatedProducts(slug: string, category: string, limit = 8) {
  const sameCategory = products.filter(
    (product) => product.category === category && product.slug !== slug,
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);

  const others = products.filter(
    (product) => product.slug !== slug && product.category !== category,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
