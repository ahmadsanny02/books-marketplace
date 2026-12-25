import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Tag } from "lucide-react";

export function PromoBannerSection() {
  return (
    <section className="py-14 lg:py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-2xl bg-slate-900 text-white px-6 py-12 sm:px-12 lg:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_right,rgba(245,158,11,0.22),transparent_50%)]"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                <Tag className="h-4 w-4" />
                Penawaran Spesial Bulan Ini
              </div>
              <h2 className="font-serif text-3xl lg:text-4xl font-bold leading-tight">
                Hemat Hingga 25% untuk Koleksi Bacaan Pilihan
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Lengkapi rak buku Anda dengan judul-judul terbaik dari berbagai
                genre. Dapatkan gratis ongkir untuk setiap pembelian di atas
                Rp500.000.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Button
                asChild
                size="lg"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold"
              >
                <Link href="/books">
                  Belanja Sekarang
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-slate-600 text-white hover:bg-slate-800 hover:text-white bg-transparent"
              >
                <Link href="/books/best-seller">Koleksi Best Seller</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
