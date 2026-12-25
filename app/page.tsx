"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";
import { FALLBACK_BOOKS } from "@/lib/fallbackBooks";
import { HeroSection } from "@/components/home/HeroSection";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CategorySection } from "@/components/home/CategorySection";
import { FeaturedCatalogSection } from "@/components/home/FeaturedCatalogSection";
import { EditorSpotlightSection } from "@/components/home/EditorSpotlightSection";
import { PromoBannerSection } from "@/components/home/PromoBannerSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import type { Book } from "@/types/book";

export default function HomePage() {
  const supabase = createSupabaseBrowserClient();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  useEffect(() => {
    const applyFallback = () => {
      setBooks(FALLBACK_BOOKS);
      setIsFallbackMode(true);
      setLoading(false);
    };

    if (!supabase) {
      applyFallback();
      return;
    }

    const fetchBooks = async () => {
      try {
        const { data, error } = await supabase
          .from("books")
          .select(
            "id, title, author, price, original_price, rating, reviews, image, category, bestseller, description"
          )
          .order("id", { ascending: true });

        if (error || !data || data.length === 0) {
          applyFallback();
          return;
        }

        setBooks(data as Book[]);
        setLoading(false);
      } catch {
        applyFallback();
      }
    };

    fetchBooks();
  }, [supabase]);

  const categories = useMemo(() => {
    const counts = books.reduce<Record<string, number>>((acc, book) => {
      const name = book.category || "Lainnya";
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [books]);

  const bestsellerBooks = useMemo(
    () => books.filter((book) => book.bestseller).slice(0, 4),
    [books]
  );

  const newestBooks = useMemo(
    () => [...books].reverse().slice(0, 4),
    [books]
  );

  const topRatedBooks = useMemo(
    () =>
      [...books]
        .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
        .slice(0, 4),
    [books]
  );

  const discountedBooks = useMemo(
    () =>
      books
        .filter((book) => book.original_price > book.price)
        .sort(
          (a, b) =>
            (b.original_price - b.price) / b.original_price -
            (a.original_price - a.price) / a.original_price
        )
        .slice(0, 4),
    [books]
  );

  const heroFeaturedBook = bestsellerBooks[0] ?? books[0] ?? null;
  const editorSpotlightBook = topRatedBooks[1] ?? topRatedBooks[0] ?? null;

  return (
    <div className="min-h-screen bg-white">
      {isFallbackMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs sm:text-sm text-amber-900">
          Mode pratinjau lokal: menampilkan data katalog fallback karena koneksi
          Supabase belum tersedia.
        </div>
      )}

      <HeroSection
        featuredBook={heroFeaturedBook}
        categories={categories}
        totalBooks={books.length}
      />

      <TrustStrip />

      <CategorySection categories={categories} loading={loading} />

      <FeaturedCatalogSection
        bestsellers={bestsellerBooks}
        newest={newestBooks}
        topRated={topRatedBooks}
        discounted={discountedBooks}
        loading={loading}
      />

      <EditorSpotlightSection book={editorSpotlightBook} />

      <PromoBannerSection />

      <TestimonialsSection />

      <FaqSection />

      <NewsletterSection />
    </div>
  );
}
