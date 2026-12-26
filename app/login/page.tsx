"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";

export default function LoginPage() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!supabase) {
      setError(
        "Koneksi Supabase belum dikonfigurasi. Lengkapi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setIsSubmitting(false);
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError(
        "Tidak dapat terhubung ke server Supabase. Periksa koneksi Anda."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-12 bg-slate-50">
      {/* Left Brand Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-slate-900 text-white flex-col justify-between p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.2),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(148,163,184,0.12),transparent_55%)]"
        />

        {/* Brand Logo */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center space-x-2.5">
            <div className="flex items-center justify-center w-9 h-9 bg-amber-500 rounded-lg">
              <BookOpen className="h-5 w-5 text-slate-950" />
            </div>
            <span className="text-xl font-bold tracking-tight">BookStore</span>
          </Link>
        </div>

        {/* Center Editorial Showcase */}
        <div className="relative z-10 max-w-md space-y-8">
          <div className="flex items-center gap-5 rounded-2xl border border-slate-700/80 bg-slate-800/60 p-4 backdrop-blur-sm shadow-xl">
            <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-900">
              <Image
                src="/coverFullNightStalkerss.jpg"
                alt="Koleksi BookStore"
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Panel Manajemen
              </span>
              <h2 className="font-serif text-xl font-bold leading-snug text-white">
                Kelola Katalog Buku dengan Terpusat
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Perbarui stok, harga, kategori, dan koleksi bestseller toko buku
                Anda dari satu dashboard.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span>Autentikasi terproteksi dengan peran administrator</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                <BookOpen className="h-4 w-4" />
              </span>
              <span>Sinkronisasi katalog langsung dengan halaman etalase</span>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} BookStore. Semua hak dilindungi.
        </p>
      </aside>

      {/* Right Login Form Panel */}
      <div className="lg:col-span-6 flex flex-col justify-between px-4 py-6 sm:px-10 sm:py-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>

          <Link href="/" className="lg:hidden inline-flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 bg-amber-500 rounded-lg">
              <BookOpen className="h-4 w-4 text-slate-950" />
            </div>
            <span className="text-base font-bold text-slate-900">BookStore</span>
          </Link>
        </div>

        {/* Form Card */}
        <div className="my-auto py-8 flex items-center justify-center">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-7 sm:p-9 shadow-sm space-y-6"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                Akses Administrator
              </p>
              <h1 className="font-serif text-3xl font-bold text-slate-900">
                Masuk Admin
              </h1>
              <p className="text-sm text-slate-600">
                Masukkan email dan kata sandi untuk mengelola katalog BookStore.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              {/* Email Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-slate-700"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="admin@bookstore.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors disabled:bg-slate-50 disabled:opacity-70"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Password Input with Hide/Show Toggle */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors disabled:bg-slate-50 disabled:opacity-70"
                    required
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={isSubmitting}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold py-2.5 px-4 text-sm shadow-sm transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk ke Panel Admin
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-slate-500 pt-1">
              Halaman ini khusus untuk administrator terdaftar BookStore.
            </p>
          </form>
        </div>

        <div className="text-center lg:hidden text-xs text-slate-400">
          © {new Date().getFullYear()} BookStore.
        </div>
      </div>
    </div>
  );
}
