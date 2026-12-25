"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookCard, BookCardSkeleton } from "./BookCard";
import type { Book } from "@/types/book";

type FeaturedCatalogSectionProps = {
  bestsellers: Book[];
  newest: Book[];
  topRated: Book[];
  discounted: Book[];
  loading: boolean;
};

function BookGrid({ books, loading }: { books: Book[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, idx) => (
          <BookCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <p className="text-center py-12 text-slate-500">
        Belum ada buku yang tersedia pada koleksi ini.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

export function FeaturedCatalogSection({
  bestsellers,
  newest,
  topRated,
  discounted,
  loading,
}: FeaturedCatalogSectionProps) {
  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="container mx-auto px-4">
        <Tabs defaultValue="bestseller" className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-2">
                Katalog Pilihan
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-bold text-slate-900">
                Koleksi Buku untuk Anda
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TabsList className="bg-slate-100 p-1 h-auto flex-wrap">
                <TabsTrigger value="bestseller" className="text-xs sm:text-sm">
                  Best Seller
                </TabsTrigger>
                <TabsTrigger value="newest" className="text-xs sm:text-sm">
                  Terbaru
                </TabsTrigger>
                <TabsTrigger value="top-rated" className="text-xs sm:text-sm">
                  Rating Tertinggi
                </TabsTrigger>
                <TabsTrigger value="discounted" className="text-xs sm:text-sm">
                  Sedang Diskon
                </TabsTrigger>
              </TabsList>

              <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                <Link href="/books">Lihat Semua</Link>
              </Button>
            </div>
          </div>

          <TabsContent value="bestseller" className="mt-0">
            <BookGrid books={bestsellers} loading={loading} />
          </TabsContent>
          <TabsContent value="newest" className="mt-0">
            <BookGrid books={newest} loading={loading} />
          </TabsContent>
          <TabsContent value="top-rated" className="mt-0">
            <BookGrid books={topRated} loading={loading} />
          </TabsContent>
          <TabsContent value="discounted" className="mt-0">
            <BookGrid books={discounted} loading={loading} />
          </TabsContent>
        </Tabs>

        <div className="text-center mt-8 sm:hidden">
          <Button asChild variant="outline">
            <Link href="/books">Lihat Semua Buku</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
