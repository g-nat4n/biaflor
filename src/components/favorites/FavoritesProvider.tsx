"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type FavoriteItem = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
};

type FavoritesContextValue = {
  items: FavoriteItem[];
  count: number;
  ready: boolean;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (item: FavoriteItem) => void;
  removeFavorite: (productId: string) => void;
  clearFavorites: () => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);
const STORAGE_KEY = "biaflor-favorites";

function isFavoriteItem(value: unknown): value is FavoriteItem {
  if (!value || typeof value !== "object") return false;
  const item = value as FavoriteItem;
  return (
    typeof item.productId === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.priceCents === "number"
  );
}

function mergeFavorites(local: FavoriteItem[], remote: FavoriteItem[]) {
  const map = new Map<string, FavoriteItem>();
  for (const item of remote) map.set(item.productId, item);
  for (const item of local) map.set(item.productId, item);
  return Array.from(map.values());
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [ready, setReady] = useState(false);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const skipNextSave = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      let localItems: FavoriteItem[] = [];
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) {
            localItems = parsed.filter(isFavoriteItem);
          }
        }
      } catch {
        // ignore
      }

      let nextItems = localItems;
      let nextCustomerId: string | null = null;

      try {
        const me = await fetch("/api/customer/me");
        if (me.ok) {
          const meData = (await me.json()) as { customer?: { id?: string } };
          nextCustomerId = meData.customer?.id ?? null;
          if (nextCustomerId) {
            const favResponse = await fetch("/api/customer/favorites");
            if (favResponse.ok) {
              const favData = (await favResponse.json()) as { items?: unknown };
              const remoteItems = Array.isArray(favData.items)
                ? favData.items.filter(isFavoriteItem)
                : [];
              nextItems = mergeFavorites(localItems, remoteItems);
              skipNextSave.current = true;
              await fetch("/api/customer/favorites", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items: nextItems }),
              });
            }
          }
        }
      } catch {
        // mantém favoritos locais
      }

      if (cancelled) return;
      setCustomerId(nextCustomerId);
      setItems(nextItems);
      setReady(true);
    };

    void hydrate();
    const onAuth = () => {
      void hydrate();
    };
    window.addEventListener("biaflor:auth", onAuth);
    return () => {
      cancelled = true;
      window.removeEventListener("biaflor:auth", onAuth);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

    if (!customerId) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      void fetch("/api/customer/favorites", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      }).catch(() => {
        // ignore sync errors
      });
    }, 400);

    return () => window.clearTimeout(timer);
  }, [items, ready, customerId]);

  const isFavorite = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items],
  );

  const toggleFavorite = useCallback((item: FavoriteItem) => {
    setItems((prev) => {
      const exists = prev.some((fav) => fav.productId === item.productId);
      if (exists) {
        return prev.filter((fav) => fav.productId !== item.productId);
      }
      return [item, ...prev];
    });
  }, []);

  const removeFavorite = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearFavorites = useCallback(() => setItems([]), []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      items,
      count: items.length,
      ready,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      clearFavorites,
    }),
    [items, ready, isFavorite, toggleFavorite, removeFavorite, clearFavorites],
  );

  return (
    <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}
