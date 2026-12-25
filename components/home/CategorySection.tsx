import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Atom,
  BookOpen,
  Briefcase,
  Cpu,
  Feather,
  Landmark,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

type CategorySectionProps = {
  categories: { name: string; count: number }[];
  loading: boolean;
};

function getCategoryIcon(categoryName: string): LucideIcon {
  const key = categoryName.toLowerCase();
  if (key.includes("fiksi") || key.includes("novel")) return Feather;
  if (key.includes("teknologi") || key.includes("komputer")) return Cpu;
  if (key.includes("bisnis") || key.includes("ekonomi")) return Briefcase;
  if (key.includes("sejarah")) return Landmark;
  if (key.includes("sains") || key.includes("ilmu")) return Atom;
  if (key.includes("pengembangan") || key.includes("diri")) return Sparkles;
  return BookOpen;
}

export function CategorySection({ categories, loading }: CategorySectionProps) {
  return (
    <section className="py-16 lg:py-20 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-2">
              Eksplorasi Genre
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-slate-900">
              Jelajahi Berdasarkan Kategori
            </h2>
          </div>
          <Link
            href="/books"
            className="text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors"
          >
            Lihat semua kategori →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card key={idx} className="border-slate-200 bg-white">
                <CardContent className="p-5 flex flex-col items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-14" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.name);
              return (
                <Link
                  key={category.name}
                  href={`/books?category=${encodeURIComponent(category.name)}`}
                  className="group block"
                >
                  <Card className="h-full border border-slate-200/80 bg-white transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-amber-300 group-hover:shadow-md">
                    <CardContent className="p-5 text-center flex flex-col items-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700 mb-3.5 transition-colors group-hover:bg-amber-500 group-hover:text-slate-950">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {category.count} buku
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
