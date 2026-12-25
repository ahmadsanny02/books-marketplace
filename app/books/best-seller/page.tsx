"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";
import { getFallbackBestsellers } from "@/lib/fallbackBooks";
import { formatRupiah, slugify } from "@/lib/utils";
import type { Book } from "@/types/book";

export type { Book };

export default function BestSellerPage() {
  const supabase = createSupabaseBrowserClient();
  const [bestsellerBooks, setBestsellerBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  useEffect(() => {
    const applyFallback = () => {
      setBestsellerBooks(getFallbackBestsellers());
      setIsFallbackMode(true);
      setLoading(false);
    };

    if (!supabase) {
      applyFallback();
      return;
    }

    const fetchBestsellerBooks = async () => {
      try {
        const { data, error } = await supabase
          .from("books")
          .select("*")
          .eq("bestseller", true)
          .order("id", { ascending: true });

        if (error) {
          applyFallback();
          return;
        }

        setBestsellerBooks((data as Book[]) || []);
        setLoading(false);
      } catch {
        applyFallback();
      }
    };

    fetchBestsellerBooks();
  }, [supabase]);

  return (
    <section className="py-16 lg:py-24 bg-white min-h-screen">
      <div className="container mx-auto px-4">
        {isFallbackMode && (
          <div className="mb-8 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5 text-sm text-amber-900">
            Mode pratinjau lokal: menampilkan data buku bestseller fallback
            karena koneksi Supabase belum tersedia.
          </div>
        )}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Buku Best Seller
            </h1>
            <p className="text-slate-600 text-lg">
              Koleksi terlaris yang paling direkomendasikan untuk Anda
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="hidden sm:flex bg-transparent"
          >
            <Link href="/books">Lihat Semua</Link>
          </Button>
        </div>

        {loading ? (
          <p className="text-slate-500">Memuat buku bestseller...</p>
        ) : bestsellerBooks.length === 0 ? (
          <p className="text-slate-500">Belum ada buku bestseller tersedia.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {bestsellerBooks.map((book) => {
              const detailHref = `/books/detail-book/${book.id}/${slugify(
                book.title
              )}`;
              return (
                <Card
                  key={book.id}
                  className="group hover:shadow-xl transition-all duration-300 border-0 bg-white overflow-hidden flex flex-col"
                >
                  <Link
                    href={detailHref}
                    className="relative aspect-[2/3] w-full overflow-hidden bg-slate-100 block"
                  >
                    <Image
                      src={book.image || "/placeholder.svg"}
                      alt={book.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <Badge className="absolute top-3 left-3 bg-red-500 hover:bg-red-600">
                      Bestseller
                    </Badge>
                  </Link>
                  <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <Badge variant="secondary" className="text-xs">
                        {book.category}
                      </Badge>
                      <div>
                        <Link href={detailHref}>
                          <h3 className="font-semibold text-slate-900 line-clamp-2 group-hover:text-amber-600 transition-colors">
                            {book.title}
                          </h3>
                        </Link>
                        <p className="text-sm text-slate-600 mt-1">
                          {book.author}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-medium ml-1">
                            {book.rating}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500">
                          ({book.reviews} ulasan)
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2">
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-slate-900">
                          {formatRupiah(book.price)}
                        </span>
                        {book.original_price > book.price && (
                          <span className="text-xs text-slate-500 line-through">
                            {formatRupiah(book.original_price)}
                          </span>
                        )}
                      </div>
                      <Button
                        asChild
                        size="sm"
                        className="bg-amber-500 hover:bg-amber-600 text-amber-950"
                      >
                        <Link href={detailHref}>Lihat Detail</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="text-center mt-8 sm:hidden">
          <Button asChild variant="outline">
            <Link href="/books">Lihat Semua Buku</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
