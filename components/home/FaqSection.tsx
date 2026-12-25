import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    id: "faq-1",
    question: "Apakah semua buku yang dijual di BookStore 100% original?",
    answer:
      "Ya. Seluruh judul buku yang tersedia berasal langsung dari penerbit dan distributor resmi sehingga kualitas cetakan, kertas, dan keasliannya terjamin.",
  },
  {
    id: "faq-2",
    question: "Berapa lama estimasi pengiriman pesanan?",
    answer:
      "Pesanan diproses dalam 1 hari kerja dengan estimasi pengiriman 2–3 hari kerja untuk wilayah Jabodetabek & Pulau Jawa, serta 3–6 hari kerja untuk luar Pulau Jawa.",
  },
  {
    id: "faq-3",
    question: "Bagaimana syarat untuk mendapatkan gratis ongkir?",
    answer:
      "Gratis ongkir berlaku otomatis untuk setiap transaksi dengan total belanja minimal Rp500.000 ke seluruh wilayah Indonesia.",
  },
  {
    id: "faq-4",
    question: "Bagaimana jika buku yang diterima cacat cetak atau salah kirim?",
    answer:
      "Kami menyediakan garansi tukar baru selama 7 hari sejak paket diterima. Cukup sertakan foto atau video unboxing melalui kontak layanan pelanggan kami.",
  },
  {
    id: "faq-5",
    question: "Apakah bisa memesan buku dalam jumlah banyak untuk komunitas atau kantor?",
    answer:
      "Tentu. Anda dapat menghubungi kami melalui email info@bookstore.com untuk penawaran harga khusus pengadaan perpustakaan, komunitas baca, maupun perusahaan.",
  },
];

export function FaqSection() {
  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Bantuan &amp; Informasi
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-slate-900">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Masih ada pertanyaan lain seputar pesanan atau ketersediaan judul?
              Hubungi tim kami di{" "}
              <span className="font-medium text-slate-900">
                info@bookstore.com
              </span>
              .
            </p>
          </div>

          <div className="lg:col-span-8">
            <Accordion type="single" collapsible className="w-full space-y-3">
              {FAQ_ITEMS.map((item) => (
                <AccordionItem
                  key={item.id}
                  value={item.id}
                  className="rounded-xl border border-slate-200 px-5 data-[state=open]:border-amber-300 data-[state=open]:bg-amber-50/30 transition-colors"
                >
                  <AccordionTrigger className="text-left font-medium text-slate-900 hover:no-underline py-4">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-slate-600 leading-relaxed pb-4">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
