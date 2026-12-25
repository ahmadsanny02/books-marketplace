"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatRupiah, slugify } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 500000;
const SHIPPING_FEE = 20000;

export function CartDrawer() {
  const {
    items,
    totalItems,
    totalPrice,
    isOpen,
    setOpen,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - totalPrice
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((totalPrice / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const shippingCost =
    items.length === 0 || totalPrice >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FEE;
  const grandTotal = totalPrice + shippingCost;

  const handleCheckout = () => {
    setCheckoutSuccess(true);
    clearCart();
  };

  const handleOpenChange = (open: boolean) => {
    setOpen(open);
    if (!open) {
      setCheckoutSuccess(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col p-0"
      >
        {/* Header */}
        <SheetHeader className="px-6 py-4 border-b border-slate-200 text-left">
          <div className="flex items-center justify-between pr-6">
            <SheetTitle className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ShoppingCart className="h-5 w-5 text-amber-600" />
              Keranjang Belanja
              {totalItems > 0 && (
                <Badge className="bg-amber-500 text-slate-950 hover:bg-amber-500">
                  {totalItems}
                </Badge>
              )}
            </SheetTitle>
            {items.length > 0 && !checkoutSuccess && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors"
              >
                Kosongkan
              </button>
            )}
          </div>
          <SheetDescription className="sr-only">
            Daftar buku yang ada di keranjang belanja Anda
          </SheetDescription>
        </SheetHeader>

        {/* Body */}
        {checkoutSuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-slate-900">
                Pesanan Berhasil Dibuat!
              </h3>
              <p className="text-sm text-slate-600 max-w-xs">
                Terima kasih telah berbelanja di BookStore. Ringkasan pesanan
                Anda telah dicatat dan siap diproses.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="bg-slate-900 hover:bg-slate-800 text-white mt-2"
            >
              Lanjut Belanja
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900">
                Keranjang Anda masih kosong
              </h3>
              <p className="text-sm text-slate-500 max-w-xs">
                Temukan buku favorit Anda dan tambahkan ke keranjang untuk mulai
                berbelanja.
              </p>
            </div>
            <Button
              asChild
              onClick={() => setOpen(false)}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold"
            >
              <Link href="/books">Jelajahi Katalog</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Free Shipping Progress */}
            <div className="px-6 py-3 bg-amber-50/70 border-b border-amber-100 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-900">
                <Truck className="h-4 w-4 text-amber-600 shrink-0" />
                {remainingForFreeShipping > 0 ? (
                  <span>
                    Tambah{" "}
                    <strong>{formatRupiah(remainingForFreeShipping)}</strong>{" "}
                    lagi untuk <strong>Gratis Ongkir</strong>!
                  </span>
                ) : (
                  <span>
                    Selamat! Pesanan Anda mendapatkan{" "}
                    <strong>Gratis Ongkir</strong>.
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-amber-200/70">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.map(({ book, quantity }) => {
                const detailHref = `/books/detail-book/${book.id}/${slugify(
                  book.title
                )}`;
                return (
                  <div
                    key={book.id}
                    className="flex gap-3.5 pb-4 border-b border-slate-100 last:border-b-0"
                  >
                    <Link
                      href={detailHref}
                      onClick={() => setOpen(false)}
                      className="relative h-24 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100 border border-slate-200"
                    >
                      <Image
                        src={book.image || "/placeholder.svg"}
                        alt={book.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={detailHref}
                            onClick={() => setOpen(false)}
                            className="text-sm font-semibold text-slate-900 line-clamp-2 hover:text-amber-600 transition-colors"
                          >
                            {book.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(book.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors p-1 -mr-1"
                            aria-label={`Hapus ${book.title} dari keranjang`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {book.author}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-md border border-slate-200 bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(book.id, quantity - 1)
                            }
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-l-md"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-slate-900 min-w-[2rem] text-center">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(book.id, quantity + 1)
                            }
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-r-md"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-bold text-slate-900">
                          {formatRupiah(book.price * quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Summary */}
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({totalItems} item)</span>
                  <span>{formatRupiah(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimasi Ongkir</span>
                  <span
                    className={
                      shippingCost === 0 ? "text-emerald-600 font-medium" : ""
                    }
                  >
                    {shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total</span>
                  <span>{formatRupiah(grandTotal)}</span>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                onClick={handleCheckout}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold"
              >
                Checkout Sekarang
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
