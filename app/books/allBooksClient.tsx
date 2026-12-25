"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Star, Filter, Grid, List } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";
import { FALLBACK_BOOKS } from "@/lib/fallbackBooks";
import { formatRupiah, slugify } from "@/lib/utils";
import type { Book } from "@/types/book";

export type { Book };

export default function AllBooks() {
  const supabase = createSupabaseBrowserClient();
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category") || "";

  const [books, setBooks] = useState<Book[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    categoryParam ? [categoryParam] : []
  );
  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("popularity");
  const [isLoading, setIsLoading] = useState(true);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  useEffect(() => {
    if (categoryParam) {
      setSelectedCategories([categoryParam]);
    }
  }, [categoryParam]);

  useEffect(() => {
    const applyFallback = () => {
      setBooks(FALLBACK_BOOKS);
      setIsFallbackMode(true);
      setIsLoading(false);
    };

    if (!supabase) {
      applyFallback();
      return;
    }

    const fetchBooks = async () => {
      try {
        const { data, error } = await supabase
          .from("books")
          .select("*")
          .order("id", { ascending: true });

        if (error) {
          applyFallback();
          return;
        }

        setBooks((data as Book[]) || []);
        setIsLoading(false);
      } catch {
        applyFallback();
      }
    };

    fetchBooks();
  }, [supabase]);

  const uniqueCategories = useMemo(
    () => Array.from(new Set(books.map((book) => book.category))).filter(Boolean),
    [books]
  );

  const filteredBooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return books
      .filter((book) => {
        const matchSearch =
          !q ||
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q) ||
          (book.category || "").toLowerCase().includes(q);

        const matchCategory =
          selectedCategories.length === 0 ||
          selectedCategories.includes(book.category);

        const matchPrice = (() => {
          if (!priceRange || priceRange === "all") return true;
          if (priceRange === "200000+") return book.price > 200000;
          const [min, max] = priceRange.split("-").map(Number);
          return book.price >= min && book.price <= max;
        })();

        return matchSearch && matchCategory && matchPrice;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "price-low":
            return a.price - b.price;
          case "price-high":
            return b.price - a.price;
          case "rating":
            return b.rating - a.rating;
          case "newest":
            return Number(b.id) - Number(a.id);
          default:
            return b.reviews - a.reviews;
        }
      });
  }, [books, searchTerm, selectedCategories, priceRange, sortBy]);

  const handleCategoryChange = (category: string, checked: boolean) => {
    setSelectedCategories((prev) =>
      checked ? [...prev, category] : prev.filter((c) => c !== category)
    );
  };

  const resetFilters = () => {
    setSelectedCategories([]);
    setPriceRange("all");
    setSortBy("popularity");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {isFallbackMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-900">
          Mode pratinjau lokal: menampilkan data katalog fallback karena koneksi
          Supabase belum tersedia.
        </div>
      )}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
            Semua Buku
          </h1>
          <p className="text-slate-600 text-lg">
            Jelajahi koleksi lengkap buku kami dari berbagai kategori
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filter */}
          <div className="lg:w-64 space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                <Filter className="h-4 w-4 mr-2" /> Filter
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-3 block">
                    Kategori
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {uniqueCategories.map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox
                          id={`cat-${category}`}
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={(checked) =>
                            handleCategoryChange(category, Boolean(checked))
                          }
                        />
                        <label
                          htmlFor={`cat-${category}`}
                          className="text-sm text-slate-600 cursor-pointer"
                        >
                          {category}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">
                    Rentang Harga
                  </label>
                  <Select value={priceRange} onValueChange={setPriceRange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua harga" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Harga</SelectItem>
                      <SelectItem value="0-50000">Rp0 - Rp50.000</SelectItem>
                      <SelectItem value="50000-100000">
                        Rp50.000 - Rp100.000
                      </SelectItem>
                      <SelectItem value="100000-200000">
                        Rp100.000 - Rp200.000
                      </SelectItem>
                      <SelectItem value="200000+">Di atas Rp200.000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(selectedCategories.length > 0 || priceRange !== "all") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetFilters}
                    className="w-full"
                  >
                    Reset Filter
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div className="text-slate-600">
                Menampilkan {filteredBooks.length} dari {books.length} buku
                {searchTerm && (
                  <span className="ml-1 font-medium text-slate-900">
                    untuk &ldquo;{searchTerm}&rdquo;
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4 max-lg:justify-between max-lg:w-full">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-52">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popularity">Paling Populer</SelectItem>
                    <SelectItem value="price-low">
                      Harga: Rendah ke Tinggi
                    </SelectItem>
                    <SelectItem value="price-high">
                      Harga: Tinggi ke Rendah
                    </SelectItem>
                    <SelectItem value="rating">Rating Tertinggi</SelectItem>
                    <SelectItem value="newest">Terbaru</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex border rounded-lg bg-white">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="rounded-r-none"
                    aria-label="Tampilan grid"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="rounded-l-none"
                    aria-label="Tampilan daftar"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Book Cards */}
            {isLoading ? (
              <p className="text-slate-500">Memuat buku...</p>
            ) : filteredBooks.length === 0 ? (
              <Card className="p-10 text-center space-y-4">
                <p className="text-slate-700 font-medium">
                  Tidak ada buku yang sesuai dengan filter atau pencarian Anda.
                </p>
                <Button variant="outline" onClick={resetFilters}>
                  Reset Filter
                </Button>
              </Card>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {filteredBooks.map((book) => {
                  const detailHref = `/books/detail-book/${book.id}/${slugify(
                    book.title
                  )}`;
                  return (
                    <Card
                      key={book.id}
                      className={`group hover:shadow-lg transition-all duration-300 overflow-hidden ${
                        viewMode === "list"
                          ? "flex flex-col sm:flex-row"
                          : "flex flex-col"
                      }`}
                    >
                      <Link
                        href={detailHref}
                        className={`relative block overflow-hidden bg-slate-100 ${
                          viewMode === "list"
                            ? "w-full sm:w-44 aspect-[2/3] sm:aspect-auto sm:min-h-[220px] flex-shrink-0"
                            : "aspect-[2/3] w-full"
                        }`}
                      >
                        <Image
                          src={book.image || "/placeholder.svg"}
                          alt={book.title}
                          fill
                          sizes={
                            viewMode === "list"
                              ? "(max-width: 640px) 100vw, 176px"
                              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          }
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {book.bestseller && (
                          <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">
                            Bestseller
                          </Badge>
                        )}
                      </Link>
                      <CardContent className="p-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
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
                          {viewMode === "list" && (
                            <p className="text-sm text-slate-600 line-clamp-2">
                              {book.description}
                            </p>
                          )}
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
                        <div className="flex items-center justify-between gap-2 mt-4">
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
          </div>
        </div>
      </div>
    </div>
  );
}
