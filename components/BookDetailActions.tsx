"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Check, ShoppingBag, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatRupiah } from "@/lib/utils";
import type { Book } from "@/types/book";

type BookDetailActionsProps = {
  book: Book;
};

export function BookDetailActions({ book }: BookDetailActionsProps) {
  const { addItem, openCart } = useCart();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  const handleAddToCart = () => {
    const originRect = addButtonRef.current?.getBoundingClientRect() ?? null;
    addItem(book, quantity, originRect);

    setAddedToCart(true);
    toast.success("Ditambahkan ke keranjang", {
      description: `${quantity}x "${book.title}" (${formatRupiah(
        book.price * quantity
      )})`,
      duration: 3000,
      action: {
        label: "Lihat Keranjang",
        onClick: () => openCart(),
      },
    });
    window.setTimeout(() => setAddedToCart(false), 1800);
  };

  const handleBuyNow = () => {
    addItem(book, quantity, null);
    openCart();
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Quantity Selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-slate-700">Jumlah:</span>
        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-l-lg"
            aria-label="Kurangi jumlah"
          >
            −
          </button>
          <span className="px-4 py-1.5 text-sm font-semibold text-slate-900 min-w-[2.5rem] text-center">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded-r-lg"
            aria-label="Tambah jumlah"
          >
            +
          </button>
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          type="button"
          size="lg"
          onClick={handleBuyNow}
          className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold transition-transform active:scale-[0.98]"
        >
          <ShoppingBag className="w-5 h-5 mr-2" />
          Beli Sekarang
        </Button>

        <Button
          ref={addButtonRef}
          type="button"
          size="lg"
          variant="outline"
          onClick={handleAddToCart}
          className={`flex-1 font-semibold transition-all duration-200 active:scale-[0.97] ${
            addedToCart
              ? "border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
              : "border-slate-300 text-slate-900 hover:bg-slate-100"
          }`}
        >
          {addedToCart ? (
            <>
              <Check className="w-5 h-5 mr-2 text-emerald-600" />
              Ditambahkan!
            </>
          ) : (
            <>
              <ShoppingCart className="w-5 h-5 mr-2" />
              Tambahkan ke Keranjang
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
