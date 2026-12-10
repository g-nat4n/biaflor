import { AboutBand } from "@/components/home/AboutBand";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CollectionSection } from "@/components/home/CollectionSection";
import { CtaBand } from "@/components/home/CtaBand";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { InstagramFeed } from "@/components/home/InstagramFeed";
import { TrustBar } from "@/components/home/TrustBar";
import { StoreShell } from "@/components/layout/StoreShell";
import {
  getCollectionProducts,
  getFeaturedProducts,
  instagramPosts,
} from "@/data/products";

export default function HomePage() {
  const featured = getFeaturedProducts();
  const collection = getCollectionProducts(8);

  return (
    <StoreShell>
      <Hero />
      <CategoryGrid />
      <FeaturedProducts products={featured} />
      <TrustBar />
      <CollectionSection products={collection} />
      <AboutBand />
      <InstagramFeed posts={instagramPosts} />
      <CtaBand />
    </StoreShell>
  );
}
