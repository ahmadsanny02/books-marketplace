import { Card, CardContent } from "@/components/ui/card";
import { Quote, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Rina Wulandari",
    city: "Bandung",
    role: "Pembaca Fiksi & Sejarah",
    rating: 5,
    quote:
      "Pengemasan bukunya sangat rapi dengan bubble wrap tebal, jadi sudut cover tetap mulus sampai rumah. Koleksi buku lokal dan terjemahannya lengkap.",
  },
  {
    name: "Dimas Mahendra",
    city: "Jakarta",
    role: "Software Engineer",
    rating: 5,
    quote:
      "Suka banget karena bisa langsung cari buku teknologi dan membandingkan ulasannya. Pengiriman ke Jakarta cuma butuh dua hari kerja.",
  },
  {
    name: "Siti Rahmawati",
    city: "Yogyakarta",
    role: "Dosen & Penulis",
    rating: 5,
    quote:
      "Semua buku yang saya pesan 100% original dan harganya kompetitif. Fitur kategori membuat pencarian referensi jadi jauh lebih cepat.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-16 lg:py-20 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-2">
            Testimoni Pembeli
          </p>
          <h2 className="font-serif text-3xl lg:text-4xl font-bold text-slate-900">
            Dipercaya Ribuan Pembaca di Indonesia
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <Card
              key={item.name}
              className="border border-slate-200/80 bg-white shadow-sm"
            >
              <CardContent className="p-6 flex flex-col justify-between h-full space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-slate-200" />
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="font-semibold text-sm text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.role} • {item.city}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
