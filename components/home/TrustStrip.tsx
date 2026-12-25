import { ShieldCheck, Truck, PackageCheck, RefreshCw } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "100% Buku Original",
    description: "Langsung dari penerbit & distributor resmi",
  },
  {
    icon: Truck,
    title: "Pengiriman Cepat",
    description: "Estimasi 2–3 hari kerja ke seluruh Indonesia",
  },
  {
    icon: PackageCheck,
    title: "Gratis Ongkir",
    description: "Untuk transaksi di atas Rp500.000",
  },
  {
    icon: RefreshCw,
    title: "Garansi Tukar Baru",
    description: "Penggantian mudah jika ditemukan cacat cetak",
  },
];

export function TrustStrip() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_ITEMS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {title}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
