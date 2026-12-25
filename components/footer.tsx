"use client";

import Link from "next/link";
import { BookOpen, Mail, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";
import { getFallbackCategories } from "@/lib/fallbackBooks";

export function Footer() {
  const supabase = createSupabaseBrowserClient();
  const [categories, setCategories] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setCategories(getFallbackCategories());
      return;
    }

    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase.from("books").select("category");
        if (error) {
          setCategories(getFallbackCategories());
          return;
        }

        const unique = Array.from(
          new Set((data || []).map((item) => item.category).filter(Boolean))
        ) as string[];
        setCategories(unique.length > 0 ? unique : getFallbackCategories());
      } catch {
        setCategories(getFallbackCategories());
      }
    };

    fetchCategories();
  }, [supabase]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatusMessage("Terima kasih telah berlangganan!");
    setEmail("");
  };

  return (
    <footer className="bg-slate-900 text-white">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-8 h-8 bg-amber-500 rounded-lg">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">BookStore</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Marketplace buku terlengkap dengan koleksi dari berbagai genre.
              Temukan bacaan favorit Anda dengan harga terbaik.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Tautan Cepat</h3>
            <div className="space-y-2">
              <Link
                href="/"
                className="block text-slate-300 hover:text-white transition-colors"
              >
                Beranda
              </Link>
              <Link
                href="/books"
                className="block text-slate-300 hover:text-white transition-colors"
              >
                Semua Buku
              </Link>
              <Link
                href="/books/best-seller"
                className="block text-slate-300 hover:text-white transition-colors"
              >
                Best Seller
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Kategori</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <Link
                  key={category}
                  href={`/books?category=${encodeURIComponent(category)}`}
                  className="block text-slate-300 hover:text-white transition-colors"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact & Newsletter */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Hubungi Kami</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span className="text-slate-300 text-sm">
                  Jl. Sudirman No. 123, Jakarta
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-slate-400" />
                <span className="text-slate-300 text-sm">+62 21 1234 5678</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-slate-400" />
                <span className="text-slate-300 text-sm">
                  info@bookstore.com
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Newsletter</h4>
              <form onSubmit={handleSubscribe} className="flex space-x-2">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Anda"
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-400"
                />
                <Button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-amber-950"
                >
                  Kirim
                </Button>
              </form>
              {statusMessage && (
                <p className="text-xs text-amber-300">{statusMessage}</p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-slate-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-slate-400 text-sm">
              © {new Date().getFullYear()} BookStore. Semua hak dilindungi.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
