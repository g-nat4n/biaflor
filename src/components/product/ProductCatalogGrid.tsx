"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types";

const ROWS = 3;

function columnsForWidth(width: number) {
  if (width >= 1280) return 3;
  if (width >= 640) return 2;
  return 1;
}

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[1.5rem] bg-cream shadow-[0_8px_24px_rgba(63,24,39,0.06)]">
      <div className="product-skeleton aspect-[4/5] bg-sand" />
      <div className="space-y-3 p-4 sm:p-5">
        <div className="product-skeleton h-4 w-3/4 rounded-full bg-sand" />
        <div className="product-skeleton h-5 w-1/3 rounded-full bg-sand" />
        <div className="product-skeleton h-8 w-16 rounded-full bg-sand" />
        <div className="product-skeleton mt-2 h-10 w-full rounded-full bg-sand" />
      </div>
    </div>
  );
}

export function ProductCatalogGrid({ products }: { products: Product[] }) {
  const [columns, setColumns] = useState(3);
  const [measured, setMeasured] = useState(false);
  const [visibleCount, setVisibleCount] = useState(ROWS * 3);
  const [loadingMore, setLoadingMore] = useState(false);
  const [revealFrom, setRevealFrom] = useState(Number.POSITIVE_INFINITY);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const visibleRef = useRef(visibleCount);
  const pageSize = columns * ROWS;
  const productKey = useMemo(
    () => products.map((product) => product.id).join(","),
    [products],
  );

  visibleRef.current = visibleCount;

  useEffect(() => {
    const applyColumns = (resetVisible: boolean) => {
      const nextColumns = columnsForWidth(window.innerWidth);
      setColumns(nextColumns);
      if (resetVisible) {
        setVisibleCount(nextColumns * ROWS);
        setRevealFrom(0);
      } else {
        setVisibleCount((current) => Math.max(current, nextColumns * ROWS));
      }
    };

    applyColumns(true);
    setMeasured(true);

    const onResize = () => applyColumns(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const nextColumns = columnsForWidth(window.innerWidth);
    setColumns(nextColumns);
    setVisibleCount(nextColumns * ROWS);
    setRevealFrom(0);
    setLoadingMore(false);
    loadingRef.current = false;
  }, [productKey]);

  const shownCount = measured
    ? visibleCount
    : Math.min(products.length, ROWS * 3);
  const hasMore = shownCount < products.length;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!measured || !sentinel || !hasMore) return;

    let timer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || loadingRef.current) return;
        loadingRef.current = true;
        setLoadingMore(true);

        timer = window.setTimeout(() => {
          const current = visibleRef.current;
          setRevealFrom(current);
          setVisibleCount(Math.min(current + pageSize, products.length));
          setLoadingMore(false);
          loadingRef.current = false;
        }, 520);
      },
      { rootMargin: "180px 0px" },
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      loadingRef.current = false;
      setLoadingMore(false);
    };
  }, [hasMore, measured, pageSize, products.length, visibleCount]);

  const visibleProducts = products.slice(0, shownCount);

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visibleProducts.map((product, index) => (
          <div
            key={product.id}
            className={[
              !measured && index >= 6
                ? "hidden xl:block"
                : !measured && index >= 3
                  ? "hidden sm:block"
                  : "",
              measured && index >= revealFrom ? "product-reveal" : "",
            ]
              .filter(Boolean)
              .join(" ") || undefined}
            style={
              measured && index >= revealFrom
                ? { animationDelay: `${Math.min(index - revealFrom, 8) * 60}ms` }
                : undefined
            }
          >
            <ProductCard product={product} />
          </div>
        ))}

        {loadingMore
          ? Array.from({ length: pageSize }).map((_, index) => (
              <ProductCardSkeleton key={`loading-${index}`} />
            ))
          : null}
      </div>

      {hasMore ? (
        <div
          ref={sentinelRef}
          className="flex flex-col items-center justify-center gap-3 py-8"
          aria-live="polite"
        >
          {loadingMore ? <span className="product-load-spin" aria-hidden /> : null}
          <p className="text-sm text-muted">
            {loadingMore ? "Carregando mais peças..." : "Role para ver mais peças"}
          </p>
        </div>
      ) : measured && products.length > pageSize ? (
        <p className="py-8 text-center text-sm text-muted">
          Você viu todas as peças desta lista.
        </p>
      ) : null}
    </div>
  );
}
