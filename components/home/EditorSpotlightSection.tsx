import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";
import { formatRupiah, slugify } from "@/lib/utils";
import type { Book } from "@/types/book";

type EditorSpotlightSectionProps = {
  book: Book | null;
};

export function EditorSpotlightSection({ book }: EditorSpotlightSectionProps) {
  if (!book) return null;

  const detailHref = `/books/detail-book/${book.id}/${slugify(book.title)}`;
  const hasDiscount = book.original_price > book.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((book.original_price - book.price) / book.original_price) * 100
      )
    : 0;

  return (
    <section className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200/80">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm">
          {/* Book Cover */}
          <div className="lg:col-span-4 flex justify-center">
            <Link
              href={detailHref}
              className="group relative w-full max-w-[260px] aspect-[2/3] overflow-hidden rounded-xl shadow-lg bg-slate-100"
            >
              <Image
                src={book.image || "/placeholder.svg"}
                alt={book.title}
                fill
                sizes="260px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Editorial Content */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border border-amber-200">
                Pilihan Editor Minggu Ini
              </Badge>
              <Badge variant="secondary">{book.category}</Badge>
              {hasDiscount && (
                <Badge className="bg-red-500 text-white hover:bg-red-500">
                  Hemat {discountPercent}%
                </Badge>
              )}
            </div>

            <div>
              <h2 className="font-serif text-3xl lg:text-4xl font-bold text-slate-900 leading-tight">
                {book.title}
              </h2>
              <p className="text-base text-slate-600 mt-1.5">
                oleh <span className="font-medium text-slate-900">{book.author}</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(book.rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-900">
                {book.rating}
              </span>
              <span className="text-sm text-slate-500">
                ({book.reviews} ulasan pembaca)
              </span>
            </div>

            <p className="text-slate-700 leading-relaxed text-base max-w-2xl">
              {book.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {formatRupiah(book.price)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatRupiah(book.original_price)}
                  </span>
                )}
              </div>

              <Button
                asChild
                size="lg"
                className="bg-slate-900 hover:bg-slate-800 text-white"
              >
                <Link href={detailHref}>
                  Baca Sinopsis &amp; Pesan
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
