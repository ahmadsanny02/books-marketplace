"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus(
      "Terima kasih! Email Anda telah terdaftar untuk rekomendasi buku & promo terbaru."
    );
    setEmail("");
  };

  return (
    <section className="py-16 lg:py-20 bg-slate-50 border-t border-slate-200">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center space-y-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700 mx-auto">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="font-serif text-3xl lg:text-4xl font-bold text-slate-900">
            Dapatkan Rekomendasi Buku Mingguan
          </h2>
          <p className="text-slate-600 text-base leading-relaxed">
            Berlangganan newsletter kami untuk informasi rilis terbaru, kurasi
            editor, dan promo spesial langsung ke kotak masuk Anda.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan alamat email Anda"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <Button
              type="submit"
              size="lg"
              className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-7"
            >
              Berlangganan
            </Button>
          </form>

          {status && (
            <p className="text-sm font-medium text-emerald-700">{status}</p>
          )}

          <p className="text-xs text-slate-500">
            Kami menghargai privasi Anda. Tanpa spam, bisa berhenti kapan saja.
          </p>
        </div>
      </div>
    </section>
  );
}
