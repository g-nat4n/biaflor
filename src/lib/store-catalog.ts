import { unstable_cache } from "next/cache";
import { cache } from "react";
import {
  getCollectionProducts,
  getFeaturedProducts,
  getProductBySlug,
  getProductsByCategory,
  getRelatedProducts,
  listCategories,
  listProducts,
} from "@/lib/cms";
import { CATALOG_TAG } from "@/lib/revalidate-catalog";

const catalogCache = {
  tags: [CATALOG_TAG],
  revalidate: 60,
};

const readProducts = unstable_cache(() => listProducts(), ["store-products"], catalogCache);
const readCategories = unstable_cache(() => listCategories(), ["store-categories"], catalogCache);
const readFeatured = unstable_cache(
  (limit: number) => getFeaturedProducts(limit),
  ["store-featured"],
  catalogCache,
);
const readCollection = unstable_cache(
  (limit: number) => getCollectionProducts(limit),
  ["store-collection"],
  catalogCache,
);
const readCategoryProducts = unstable_cache(
  (slug: string) => getProductsByCategory(slug),
  ["store-category-products"],
  catalogCache,
);
const readProductBySlug = unstable_cache(
  (slug: string) => getProductBySlug(slug),
  ["store-product"],
  catalogCache,
);
const readRelated = unstable_cache(
  (slug: string, category: string, limit: number) =>
    getRelatedProducts(slug, category, limit),
  ["store-related"],
  catalogCache,
);

export const getStoreProducts = cache(() => readProducts());
export const getStoreCategories = cache(() => readCategories());
export const getStoreFeaturedProducts = cache((limit = 8) => readFeatured(limit));
export const getStoreCollectionProducts = cache((limit = 8) => readCollection(limit));
export const getStoreProductsByCategory = cache((slug: string) => readCategoryProducts(slug));
export const getStoreProductBySlug = cache((slug: string) => readProductBySlug(slug));
export const getStoreRelatedProducts = cache(
  (slug: string, category: string, limit = 8) => readRelated(slug, category, limit),
);
