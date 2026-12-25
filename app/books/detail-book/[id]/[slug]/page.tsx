import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Star } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { getFallbackBookById } from "@/lib/fallbackBooks";
import { BookDetailActions } from "@/components/BookDetailActions";
import { formatRupiah } from "@/lib/utils";
import type { Book } from "@/types/book";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string; slug: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  let book: Book | null = null;

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("books")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        book = data as Book;
      }
    } catch {
      // Koneksi Supabase gagal; lanjut ke data fallback
    }
  }

  if (!book) {
    book = getFallbackBookById(id) ?? null;
  }

  if (!book) {
    return notFound();
  }

  return (
    <div className="py-12 lg:py-20">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <Button asChild variant="ghost" size="sm">
            <Link href="/books">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Katalog
            </Link>
          </Button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start justify-center">
          {/* Gambar Buku */}
          <div className="w-full max-w-md mx-auto lg:mx-0 p-2 shadow-md rounded-lg bg-white overflow-hidden group">
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-slate-100">
              <Image
                src={book.image || "/placeholder.svg"}
                alt={book.title}
                fill
                sizes="(max-width: 1024px) 100vw, 448px"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>

          {/* Informasi Buku */}
          <div className="w-full lg:w-1/2 space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                {book.category}
              </Badge>
              {book.bestseller && (
                <Badge className="bg-red-500 text-white hover:bg-red-600">
                  Bestseller
                </Badge>
              )}
            </div>

            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-slate-900">
                {book.title}
              </h1>
              <p className="text-lg text-slate-600 mt-1">oleh {book.author}</p>
            </div>

            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
              <span className="font-medium text-slate-800">{book.rating}</span>
              <span className="text-sm text-slate-500">
                ({book.reviews} ulasan)
              </span>
            </div>

            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {book.description || "Deskripsi buku belum tersedia."}
            </p>

            <div className="flex items-baseline gap-4 pt-2">
              <span className="text-3xl font-bold text-slate-900">
                {formatRupiah(book.price)}
              </span>
              {book.original_price > book.price && (
                <span className="text-base text-slate-500 line-through">
                  {formatRupiah(book.original_price)}
                </span>
              )}
            </div>

            <BookDetailActions book={book} />
          </div>
        </div>
      </div>
    </div>
  );
}
