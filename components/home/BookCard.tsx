import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { slugify } from "@/lib/utils";
import type { Book } from "@/types/book";

type BookCardProps = {
  book: Book;
};

export function BookCard({ book }: BookCardProps) {
  const detailHref = `/books/detail-book/${book.id}/${slugify(book.title)}`;

  return (
    <Link href={detailHref} className="group block h-full focus:outline-none">
      <Card className="h-full overflow-hidden border border-slate-200/80 bg-white shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-amber-500 flex flex-col">
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-100">
          <Image
            src={book.image || "/placeholder.svg"}
            alt={book.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <CardContent className="p-4 flex-1 flex flex-col gap-2">
          <h3 className="font-semibold text-base text-slate-900 line-clamp-2 group-hover:text-amber-600 transition-colors">
            {book.title}
          </h3>
          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {book.description || "Deskripsi singkat buku belum tersedia."}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

export function BookCardSkeleton() {
  return (
    <Card className="h-full overflow-hidden border border-slate-200/80 bg-white flex flex-col">
      <Skeleton className="aspect-[2/3] w-full rounded-none" />
      <CardContent className="p-4 space-y-2.5">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </CardContent>
    </Card>
  );
}
