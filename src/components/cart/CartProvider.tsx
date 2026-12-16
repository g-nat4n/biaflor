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

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  size?: string;
  color?: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotalCents: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, size?: string, color?: string) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    size?: string,
    color?: string,
  ) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "biaflor-cart";

function sameLine(a: CartItem, productId: string, size?: string, color?: string) {
  return a.productId === productId && a.size === size && a.color === color;
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as CartItem;
  return (
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    typeof item.priceCents === "number" &&
    typeof item.quantity === "number"
  );
}

function mergeCarts(local: CartItem[], remote: CartItem[]) {
  const merged = [...remote];
  for (const line of local) {
    const index = merged.findIndex((item) =>
      sameLine(item, line.productId, line.size, line.color),
    );
    if (index >= 0) {
      merged[index] = {
        ...merged[index],
        ...line,
        quantity: Math.max(merged[index].quantity, line.quantity),
      };
    } else {
      merged.push(line);
    }
  }
  return merged;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const skipNextSave = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      let localItems: CartItem[] = [];
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) {
            localItems = parsed.filter(isCartItem);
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
            const cartResponse = await fetch("/api/customer/cart");
            if (cartResponse.ok) {
              const cartData = (await cartResponse.json()) as { items?: unknown };
              const remoteItems = Array.isArray(cartData.items)
                ? cartData.items.filter(isCartItem)
                : [];
              nextItems = mergeCarts(localItems, remoteItems);
              skipNextSave.current = true;
              await fetch("/api/customer/cart", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items: nextItems }),
              });
            }
          }
        }
      } catch {
        // mantém carrinho local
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
      void fetch("/api/customer/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      }).catch(() => {
        // ignore sync errors
      });
    }, 400);

    return () => window.clearTimeout(timer);
  }, [items, ready, customerId]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
      setItems((prev) => {
        const qty = item.quantity ?? 1;
        const existing = prev.find((line) =>
          sameLine(line, item.productId, item.size, item.color),
        );
        if (existing) {
          return prev.map((line) =>
            sameLine(line, item.productId, item.size, item.color)
              ? { ...line, quantity: line.quantity + qty }
              : line,
          );
        }
        return [...prev, { ...item, quantity: qty }];
      });
      setIsOpen(true);
    },
    [],
  );

  const removeItem = useCallback((productId: string, size?: string, color?: string) => {
    setItems((prev) => prev.filter((line) => !sameLine(line, productId, size, color)));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, quantity: number, size?: string, color?: string) => {
      setItems((prev) =>
        prev
          .map((line) =>
            sameLine(line, productId, size, color) ? { ...line, quantity } : line,
          )
          .filter((line) => line.quantity > 0),
      );
    },
    [],
  );

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotalCents: items.reduce(
        (sum, item) => sum + item.priceCents * item.quantity,
        0,
      ),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [items, isOpen, addItem, removeItem, updateQuantity, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
