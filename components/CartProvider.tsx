"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Book } from "@/types/book";

export type CartItem = {
  book: Book;
  quantity: number;
};

type FlyingThumbnail = {
  id: number;
  image: string;
  title: string;
  startX: number;
  startY: number;
  deltaX: number;
  deltaY: number;
  active: boolean;
};

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  lastAddedAt: number;
  openCart: () => void;
  closeCart: () => void;
  setOpen: (open: boolean) => void;
  addItem: (book: Book, quantity?: number, originRect?: DOMRect | null) => void;
  removeItem: (bookId: string) => void;
  updateQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "bookstore_cart_v1";

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [flyingItems, setFlyingItems] = useState<FlyingThumbnail[]>([]);

  // Load persisted cart from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia atau rusak
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist cart changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan jika quota localStorage penuh
    }
  }, [items, hydrated]);

  const triggerFlyAnimation = useCallback(
    (book: Book, originRect?: DOMRect | null) => {
      if (typeof window === "undefined") return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const targetEl = document.querySelector<HTMLElement>(
        '[data-cart-target="true"]'
      );

      if (prefersReducedMotion || !originRect || !targetEl) {
        setLastAddedAt(Date.now());
        return;
      }

      const targetRect = targetEl.getBoundingClientRect();
      const startX = originRect.left + originRect.width / 2 - 24;
      const startY = originRect.top + originRect.height / 2 - 32;
      const endX = targetRect.left + targetRect.width / 2 - 24;
      const endY = targetRect.top + targetRect.height / 2 - 32;

      const flyId = Date.now() + Math.random();

      setFlyingItems((prev) => [
        ...prev,
        {
          id: flyId,
          image: book.image || "/placeholder.svg",
          title: book.title,
          startX,
          startY,
          deltaX: endX - startX,
          deltaY: endY - startY,
          active: false,
        },
      ]);

      // Trigger transition on next animation frame
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlyingItems((prev) =>
            prev.map((item) =>
              item.id === flyId ? { ...item, active: true } : item
            )
          );
        });
      });

      // Trigger cart icon bump right as thumbnail arrives
      window.setTimeout(() => {
        setLastAddedAt(Date.now());
      }, 480);

      // Clean up flying element after animation completes
      window.setTimeout(() => {
        setFlyingItems((prev) => prev.filter((item) => item.id !== flyId));
      }, 620);
    },
    []
  );

  const addItem = useCallback(
    (book: Book, quantity = 1, originRect?: DOMRect | null) => {
      const safeQty = Math.max(1, Math.floor(quantity));

      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.book.id === book.id
        );
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: item.quantity + safeQty }
              : item
          );
        }
        return [...prev, { book, quantity: safeQty }];
      });

      triggerFlyAnimation(book, originRect);
    },
    [triggerFlyAnimation]
  );

  const removeItem = useCallback((bookId: string) => {
    setItems((prev) => prev.filter((item) => item.book.id !== bookId));
  }, []);

  const updateQuantity = useCallback((bookId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.book.id !== bookId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.book.id === bookId ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.book.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      totalPrice,
      isOpen,
      lastAddedAt,
      openCart,
      closeCart,
      setOpen: setIsOpen,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      totalItems,
      totalPrice,
      isOpen,
      lastAddedAt,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}

      {/* Flying Thumbnail Overlay */}
      {flyingItems.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
        >
          {flyingItems.map((item) => (
            <div
              key={item.id}
              style={{
                left: `${item.startX}px`,
                top: `${item.startY}px`,
                transform: item.active
                  ? `translate3d(${item.deltaX}px, ${item.deltaY}px, 0) scale(0.28) rotate(12deg)`
                  : "translate3d(0, 0, 0) scale(1) rotate(0deg)",
                opacity: item.active ? 0.15 : 1,
                transition:
                  "transform 550ms cubic-bezier(0.22, 1, 0.36, 1), opacity 550ms ease-in",
              }}
              className="fixed h-16 w-12 overflow-hidden rounded-md border-2 border-amber-400 bg-white shadow-xl will-change-transform"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart harus digunakan di dalam CartProvider");
  }
  return context;
}
