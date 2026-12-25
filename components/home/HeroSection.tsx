"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Search, Sparkles, Star } from "lucide-react";
import { formatRupiah, slugify } from "@/lib/utils";
import type { Book } from "@/types/book";

type HeroSectionProps = {
  featuredBook: Book | null;
  categories: { name: string; count: number }[];
  totalBooks: number;
};

export function HeroSection({
  featuredBook,
  categories,
  totalBooks,
}: HeroSectionProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/books?q=${encodeURIComponent(trimmed)}` : "/books");
  };

  const quickGenres = categories.slice(0, 5);
  const featuredHref = featuredBook
    ? `/books/detail-book/${featuredBook.id}/${slugify(featuredBook.title)}`
    : "/books";

  return (
    <section className="relative overflow-hidden bg-slate-900 text-white">
      {/* Subtle radial atmospheric depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(148,163,184,0.12),transparent_50%)]"
      />

      <div className="container mx-auto px-4 py-16 lg:py-24 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Copy, Inline Search, Quick Genres, CTAs */}
          <div className="lg:col-span-7 space-y-7">
            <Badge className="bg-amber-500/15 text-amber-300 border border-amber-400/30 hover:bg-amber-500/20 px-3 py-1 text-xs font-medium tracking-wide">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Kurasi Buku Original &amp; Terlengkap
            </Badge>

            <div className="space-y-4">
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                Temukan Bacaan yang{" "}
                <span className="text-amber-400">Mengubah Perspektif</span>
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                Jelajahi koleksi buku fiksi, teknologi, bisnis, hingga sejarah
                pilihan dari penerbit terpercaya dengan pengiriman cepat ke
                seluruh Indonesia.
              </p>
            </div>

            {/* Inline Hero Search */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari judul buku, penulis, atau genre..."
                  className="w-full rounded-lg bg-slate-800/90 border border-slate-700 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-6 shrink-0"
              >
                Cari Buku
              </Button>
            </form>

            {/* Quick Genre Pills */}
            {quickGenres.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 mr-1">Populer:</span>
                {quickGenres.map((genre) => (
                  <Link
                    key={genre.name}
                    href={`/books?category=${encodeURIComponent(genre.name)}`}
                    className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs text-slate-200 hover:border-amber-400/60 hover:text-amber-300 transition-colors"
                  >
                    {genre.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Primary & Secondary CTAs + Compact Stats */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                asChild
                size="lg"
                className="bg-white text-slate-900 hover:bg-slate-100 font-semibold"
              >
                <Link href="/books">
                  Jelajahi Katalog
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-slate-600 text-slate-100 hover:bg-slate-800 hover:text-white bg-transparent"
              >
                <Link href="/books/best-seller">Lihat Best Seller</Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 max-w-md pt-4 border-t border-slate-800">
              <div>
                <div className="text-2xl font-bold text-white">
                  {totalBooks > 0 ? `${totalBooks}+` : "10K+"}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Judul Tersedia
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">50K+</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Pembaca Aktif
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white flex items-center gap-1">
                  4.9
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                </div>
                <div className="text-xs text-slate-400 mt-0.5">Rating Toko</div>
              </div>
            </div>
          </div>

          {/* Right Column: Featured Book Showcase */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <Link
              href={featuredHref}
              className="group relative w-full max-w-sm rounded-2xl border border-slate-700/80 bg-slate-800/70 p-4 backdrop-blur-sm shadow-2xl transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-slate-900">
                <Image
                  src={featuredBook?.image || "/coverFullNightStalkerss.jpg"}
                  alt={featuredBook?.title || "Buku Unggulan BookStore"}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 384px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <Badge className="absolute top-3 left-3 bg-amber-500 text-slate-950 font-semibold hover:bg-amber-500">
                  Sorotan Utama
                </Badge>
              </div>

              <div className="mt-4 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-amber-300 font-medium">
                    {featuredBook?.category || "Pilihan Kurator"}
                  </p>
                  <h2 className="font-semibold text-white truncate mt-0.5 group-hover:text-amber-300 transition-colors">
                    {featuredBook?.title || "Koleksi Buku Terbaik"}
                  </h2>
                  <p className="text-xs text-slate-400 truncate">
                    {featuredBook?.author || "Penerbit Resmi"}
                  </p>
                </div>
                {featuredBook && (
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-amber-400">
                      {formatRupiah(featuredBook.price)}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center justify-end gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {featuredBook.rating}
                    </p>
                  </div>
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
