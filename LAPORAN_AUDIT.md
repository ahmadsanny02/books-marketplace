# Laporan Audit Kode & Kualitas Aplikasi — Books Marketplace

**Tanggal Audit:** 25 Desember 2026  
**Stack Terdeteksi:** Next.js 15.2.4 (App Router), React 19, TypeScript 5, Tailwind CSS 3, shadcn/ui, Supabase (`@supabase/ssr` & `@supabase/auth-helpers-*`)

---

## 1. Ringkasan Status Proyek

**Status Keseluruhan:** **PERLU BANYAK PERBAIKAN (Tidak Siap Produksi)**

| Aspek Audit | Status | Ringkasan |
| :--- | :--- | :--- |
| **Keamanan & Autentikasi** | Kritis | Mismatch library Supabase, `getSession()` di middleware, tanpa RBAC admin, tombol logout tidak berfungsi. |
| **Integritas Build & TypeScript** | Kritis | **11 error TypeScript di 8 file** yang disembunyikan oleh `ignoreBuildErrors: true` di `next.config.js`. |
| **Logika Bisnis & Efisiensi DB** | Tinggi | Double-fetch menimpa data bestseller, query `SELECT *` berulang di Navbar & Footer, sorting tidak aktif, filter harga salah mata uang. |
| **Frontend, Responsivitas & UI/UX** | Sedang–Tinggi | Inkonsistensi `$` vs `Rp`, gambar terdistorsi, halaman detail & sidebar admin pecah di mobile, banyak tautan 404 dan tombol tanpa fungsi. |

---

## 2. Temuan Kritis (Backend, Keamanan & Logic)

### 2.1. Celah Keamanan Middleware, Mismatch Library Supabase, dan Absennya RBAC Admin
- **Lokasi:** `middleware.ts` (baris 1–23), `components/ClientWrapper.tsx` (baris 4–10), `lib/supabaseClient.ts` (baris 1–8)
- **Masalah:**
  1. `middleware.ts` dan `ClientWrapper.tsx` memakai paket deprecated `@supabase/auth-helpers-nextjs`, sedangkan komponen lain memakai `@supabase/ssr`. Format penyimpanan cookie keduanya berbeda sehingga sesi rawan tidak sinkron.
  2. `middleware.ts` menggunakan `supabase.auth.getSession()` yang hanya membaca cookie tanpa verifikasi ke server Supabase (rentan *cookie spoofing* dan token kedaluwarsa).
  3. Tidak ada pengecekan peran (`role === "admin"`). Setiap pengguna yang berhasil login dapat mengakses `/admin/*`.
- **Solusi:** Migrasi penuh ke `@supabase/ssr` dan gunakan `getUser()` beserta validasi peran di `middleware.ts`.

```ts
// middleware.ts
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (req.nextUrl.pathname.startsWith("/admin")) {
    if (!user || user.app_metadata?.role !== "admin") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*"],
};
```

---

### 2.2. Browser Client Dipanggil di Server Component & `params` Tidak Di-`await` (Next.js 15)
- **Lokasi:** `app/books/detail-book/[id]/[slug]/page.tsx` (baris 1, 6, 21–32)
- **Masalah:**
  1. Komponen ini adalah Server Component (`async function`), tetapi memanggil `createSupabaseBrowserClient()`.
  2. Pada Next.js 15, `params` bertipe `Promise` sehingga mengakses `params.id` tanpa `await` memicu peringatan/error runtime.
  3. Mengimpor `supabase` yang tidak diekspor dari `@/lib/supabaseClient` (TS2305).
- **Solusi:** Gunakan server client (`createServerClient` + `cookies()`) dan `await params`.

```ts
// lib/supabaseServer.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    }
  );
}
```

```tsx
// app/books/detail-book/[id]/[slug]/page.tsx
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string; slug: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: book, error } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .single();
  // ...
}
```

---

### 2.3. Double Fetch & Race Condition Menimpa Data Bestseller di Beranda
- **Lokasi:** `app/page.tsx` (baris 41–92)
- **Masalah:** Terdapat dua `useEffect` paralel yang sama-sama memanggil `setBestsellerBooks(...)`. `useEffect` pertama mengambil 4 buku bestseller, namun `useEffect` kedua mengambil **seluruh isi tabel `books`** (`select("*")`) lalu menimpa state `bestsellerBooks`. Akibatnya bagian "Buku Pilihan" menampilkan semua buku (bukan bestseller dan tidak dibatasi 4 item) serta memicu query ganda.
- **Solusi:** Gabungkan menjadi satu `useEffect` dengan query terpisah yang selektif.

```tsx
// app/page.tsx
useEffect(() => {
  const fetchHomeData = async () => {
    const [bestsellerRes, categoriesRes] = await Promise.all([
      supabase
        .from("books")
        .select("id, title, author, price, original_price, rating, reviews, image, category, bestseller")
        .eq("bestseller", true)
        .order("id", { ascending: true })
        .limit(4),
      supabase.from("books").select("category"),
    ]);

    if (!bestsellerRes.error && bestsellerRes.data) {
      setBestsellerBooks(bestsellerRes.data as Book[]);
    }

    if (!categoriesRes.error && categoriesRes.data) {
      const counts = categoriesRes.data.reduce<Record<string, number>>((acc, row) => {
        const name = row.category || "Uncategorized";
        acc[name] = (acc[name] || 0) + 1;
        return acc;
      }, {});
      setCategoriesFromBooks(
        Object.entries(counts).map(([name, count]) => ({ name, count }))
      );
    }

    setLoading(false);
  };

  fetchHomeData();
}, [supabase]);
```

---

### 2.4. Inefisiensi Query Database & Re-instansiasi Supabase Client
- **Lokasi:** `components/navbar.tsx` (baris 35–51), `components/footer.tsx` (baris 22–38), `app/page.tsx` (baris 29), `app/books/allBooksClient.tsx` (baris 36), `app/books/best-seller/page.tsx` (baris 31)
- **Masalah:**
  1. `Navbar` dan `Footer` (yang selalu dirender di setiap halaman) masing-masing menjalankan `SELECT * FROM books` hanya untuk mengambil daftar nama `category`. Ini menimbulkan minimal 2–4 query full-table di setiap perpindahan halaman.
  2. `createSupabaseBrowserClient()` dipanggil langsung di body komponen tanpa `useMemo`/singleton sehingga membuat objek client baru di setiap render.
- **Solusi:** Memoize client di `lib/supabaseClient.ts` (singleton browser) dan ambil hanya kolom `category`, atau kirim daftar kategori sekali saja dari Server Component `app/layout.tsx`.

```ts
// lib/supabaseClient.ts
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function createSupabaseBrowserClient() {
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return browserClient;
}
```

```ts
// Query ringan untuk kategori saja (bukan select("*"))
const { data } = await supabase.from("books").select("category");
```

---

### 2.5. Fitur Sorting Tidak Berfungsi, Pencarian Parsial & Filter Harga Salah Mata Uang
- **Lokasi:** `app/books/allBooksClient.tsx` (baris 41, 74–92, 145–158, 169–185)
- **Masalah:**
  1. State `sortBy` berubah saat dropdown dipilih, tetapi tidak pernah diterapkan ke `filteredBooks`.
  2. Filter `priceRange` membandingkan harga Rupiah (`book.price`) dengan rentang USD (`0-15`, `15-25`, `25-50`, `50+`).
  3. Pencarian `matchSearch` hanya memeriksa `book.title`, tidak mencakup `author` atau `category` sesuai placeholder.
- **Solusi:** Terapkan logika `.sort()`, perluas filter pencarian, dan ubah rentang harga ke Rupiah.

```tsx
// app/books/allBooksClient.tsx
const filteredBooks = books
  .filter((book) => {
    const q = searchTerm.toLowerCase();
    const matchSearch =
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      book.category.toLowerCase().includes(q);

    const matchCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(book.category);

    const matchPrice = (() => {
      if (!priceRange || priceRange === "all") return true;
      if (priceRange === "200000+") return book.price > 200000;
      const [min, max] = priceRange.split("-").map(Number);
      return book.price >= min && book.price <= max;
    })();

    return matchSearch && matchCategory && matchPrice;
  })
  .sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "newest":
        return Number(b.id) - Number(a.id);
      default:
        return b.reviews - a.reviews; // popularity
    }
  });
```

---

### 2.6. Celah Validasi, Keamanan Upload File & Bug State pada Admin CRUD
- **Lokasi:** `app/admin/manage-products/page.tsx` (baris 56–170, 189–238, 251–328)
- **Masalah:**
  1. **Upload tanpa validasi:** `uploadImage` tidak memeriksa tipe MIME maupun ukuran file, dan `file.name` tidak disanitasi (rentan gagal upload atau penyimpanan file berbahaya/berukuran besar).
  2. **Modal tertutup paksa saat error:** Baris 230–233 memanggil `await handleAdd(); setIsAddModalOpen(false);` tanpa mengecek apakah `handleAdd` berhasil.
  3. **Validasi input & nilai `NaN`:** `handleAdd` mengizinkan submit kosong; `handleSave` mengonversi field kosong dengan `Number(undefined)` yang menghasilkan `NaN`.
  4. **Orphan file di Storage:** `handleDelete` menghapus baris di DB tetapi tidak menghapus file gambar di bucket `book-images`.
  5. Tidak ada tombol **Batal** pada mode edit (`isEditing`).
- **Solusi:** Validasi file & field wajib, kembalikan status sukses sebelum menutup modal, dan tambahkan tombol batal.

```ts
// app/admin/manage-products/page.tsx
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const uploadImage = async (file: File): Promise<string> => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 2MB.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `books/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage
    .from("book-images")
    .upload(filePath, file, { upsert: false });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from("book-images").getPublicUrl(filePath);
  return data.publicUrl;
};
```

```tsx
// Hapus penutupan paksa di DialogFooter; tutup modal hanya di dalam handleAdd saat sukses
<Button onClick={handleAdd} disabled={isLoading}>
  Simpan
</Button>
```

---

### 2.7. 11 Error TypeScript Tersembunyi & Konfigurasi Build Tidak Aman
- **Lokasi:**
  - `next.config.js` (baris 11–16)
  - `app/page.tsx` (baris 10), `app/books/allBooksClient.tsx` (baris 19), `app/books/best-seller/page.tsx` (baris 10), `app/books/detail-book/[id]/[slug]/page.tsx` (baris 1), `components/footer.tsx` (baris 16, 21, 34), `components/navbar.tsx` (baris 34, 47)
  - `components/ui/calendar.tsx` (baris 57), `components/ui/drawer.tsx` (baris 4)
  - `package.json` (`supabase` di `dependencies`, duplikasi lockfile `package-lock.json` & `pnpm-lock.yaml`)
- **Masalah:** Hasil eksekusi `npx tsc --noEmit` menemukan **11 error kompilasi** (import `{ supabase }` yang tidak ada, tipe `Book` tidak didefinisikan di `navbar.tsx` & `footer.tsx`, modul `vaul` tidak terpasang, dan properti `IconLeft` yang sudah dihapus di `react-day-picker` v9). Semua error ini lolos build karena `ignoreBuildErrors: true` dan `ignoreDuringBuilds: true`.
- **Solusi:**
  1. Buat tipe terpusat `types/book.ts` dan impor di semua komponen yang membutuhkan.
  2. Hapus import mati `import { supabase } from "@/lib/supabaseClient";`.
  3. Hapus komponen UI tidak terpakai (`drawer.tsx`, `calendar.tsx`) atau sesuaikan dengan versi dependensi.
  4. Pindahkan `supabase` ke `devDependencies`, hapus salah satu lockfile, dan aktifkan kembali pengecekan build di `next.config.js`:

```js
// next.config.js
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },
  images: { unoptimized: true },
};
```

---

### 2.8. Tombol Logout Tidak Berfungsi & Rute Mati (Broken Links / 404)
- **Lokasi:**
  - `components/ClientNavbarWrapper.tsx` (baris 15–19)
  - `app/admin/page.tsx` (baris 4–6)
  - `app/page.tsx` (baris 228), `app/books/allBooksClient.tsx` (baris 217)
  - `components/navbar.tsx` (baris 75, 94, 199, 209–241), `components/footer.tsx` (baris 91–127, 179–196), `components/layouts/AdminLayout.tsx` (baris 28–33)
- **Masalah:**
  1. `ClientNavbarWrapper.tsx` hanya merender `<div>Logout</div>` tanpa event handler `signOut()`.
  2. Link detail buku memakai path relatif tanpa `/` awal (`books/detail-book/...`), yang di halaman `/books` dapat mengarah ke `/books/books/detail-book/...`.
  3. Semua link kategori di `footer.tsx` (baris 121) di-hardcode ke `href="/category/fiction"`.
  4. Rute `/all-books`, `/bestsellers`, `/category/*`, `/about`, `/new-releases`, `/deals`, `/authors`, `/wishlist`, `/profile`, `/orders`, `/privacy`, `/terms`, `/help`, `/admin/users`, dan `/admin/settings` belum dibuat (menghasilkan 404).
- **Solusi:** Implementasikan logout fungsional dan perbaiki seluruh path tautan.

```tsx
// components/ClientNavbarWrapper.tsx
"use client";

import { usePathname, useRouter } from "next/navigation";
import { Navbar } from "./navbar";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";

export default function ClientNavbarWrapper() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const showOtherMenu = pathname.startsWith("/admin");

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <Navbar
      otherMenu={
        showOtherMenu ? (
          <button onClick={handleLogout} className="w-full text-left text-red-600">
            Logout
          </button>
        ) : null
      }
    />
  );
}
```

```tsx
// Gunakan leading slash pada semua link detail buku
<Link href={`/books/detail-book/${book.id}/${slugify(book.title)}`}>
```

---

## 3. Temuan Visual (Frontend & UI/UX)

### 3.1. Inkonsistensi Mata Uang (`$` vs `Rp`) & Bahasa Campuran
- **Lokasi:** `app/books/best-seller/page.tsx` (baris 133–138), `app/books/allBooksClient.tsx` (baris 151–155), `app/page.tsx` (baris 314), `app/login/page.tsx` (baris 32–33, 48)
- **Masalah:** Halaman Beranda, Semua Buku, dan Detail Buku memakai `Rp`, sedangkan halaman Best Seller memakai `$` tanpa pemisah ribuan, filter harga memakai `$0 - $15`, dan teks fitur di Beranda menulis `"di atas $50"`. Halaman Login mencampur bahasa Inggris dan Indonesia.
- **Solusi:** Buat satu helper formatter mata uang di `lib/utils.ts` dan gunakan di semua halaman.

```ts
// lib/utils.ts
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
```

---

### 3.2. Gambar Cover Buku Terdistorsi (`width={0} height={0}` & Tanpa `object-cover`)
- **Lokasi:** `app/page.tsx` (baris 233–239), `app/books/allBooksClient.tsx` (baris 229–238), `app/admin/manage-products/page.tsx` (baris 342–348)
- **Masalah:** `<Image>` dipasang `h-[500px] w-full` tanpa `object-cover` (bahkan `width={0} height={0}` di `app/page.tsx`), sehingga cover buku terlihat melar/gepeng dan kartu terlalu tinggi di desktop maupun mobile.
- **Solusi:** Gunakan rasio aspek proporsional (`aspect-[2/3]`) dan `object-cover`.

```tsx
<div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-100">
  <Image
    src={book.image || "/placeholder.svg"}
    alt={book.title}
    fill
    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
    className="object-cover group-hover:scale-105 transition-transform duration-300"
  />
</div>
```

---

### 3.3. Layout Halaman Detail Buku Tidak Responsif di Mobile
- **Lokasi:** `app/books/detail-book/[id]/[slug]/page.tsx` (baris 42–55)
- **Masalah:** Container utama memakai `flex space-x-10 justify-center` tanpa `flex-col lg:flex-row`. Pada layar mobile, gambar dan deskripsi berjejer menyempit secara horizontal hingga layout pecah. Selain itu `group-hover:scale-105` tidak aktif karena tidak ada class `group` pada pembungkusnya.
- **Solusi:**

```tsx
// app/books/detail-book/[id]/[slug]/page.tsx
<div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start justify-center">
  <div className="w-full max-w-md mx-auto lg:mx-0 p-2 shadow-md rounded-md overflow-hidden group">
    <Image
      src={book.image || "/placeholder.svg"}
      alt={book.title}
      width={500}
      height={700}
      className="w-full h-auto aspect-[2/3] object-cover group-hover:scale-105 transition-transform duration-300 rounded-md"
    />
  </div>
  <div className="w-full lg:w-1/2 space-y-4">
    {/* Informasi buku */}
  </div>
</div>
```

---

### 3.4. Sidebar AdminLayout Rusak di Mobile & Layout Publik Muncul di Halaman Admin/Login
- **Lokasi:** `components/layouts/AdminLayout.tsx` (baris 14–38), `components/ClientWrapper.tsx` (baris 13–17), `app/admin/manage-products/page.tsx` (baris 339)
- **Masalah:**
  1. Pada `AdminLayout.tsx` baris 21, `<nav>` memakai `fixed h-full` ketika `aside` aktif sehingga menimpa judul `"Admin Panel"` dan menutupi konten tanpa overlay/backdrop.
  2. `ClientWrapper.tsx` tetap menampilkan `<Navbar>` toko (dengan ikon keranjang/wishlist) dan `<Footer>` publik di halaman `/login` dan `/admin/*`.
  3. Kartu produk di `manage-products/page.tsx` (baris 339) memakai `flex flex-row` tanpa breakpoint mobile (`flex-col sm:flex-row`), sehingga terjepit di layar kecil.
- **Solusi:** Perbaiki struktur sidebar responsif pada `AdminLayout.tsx` dan sembunyikan Navbar/Footer publik pada rute `/admin` dan `/login` (atau pisahkan menggunakan Next.js Route Groups).

```tsx
// components/layouts/AdminLayout.tsx
<aside
  className={`bg-white shadow w-64 px-6 py-8 transition-transform duration-200
    fixed inset-y-0 left-0 z-40 lg:static lg:translate-x-0
    ${aside ? "translate-x-0" : "-translate-x-full"}`}
>
  <div className="flex items-center justify-between mb-8">
    <h2 className="text-xl font-bold">Admin Panel</h2>
    <button className="lg:hidden text-xl" onClick={() => setAside(false)} aria-label="Tutup menu">
      ✕
    </button>
  </div>
  <nav className="space-y-4">
    <Link href="/admin/dashboard" className="block text-gray-700 font-medium hover:text-amber-600">
      Dashboard
    </Link>
    <Link href="/admin/manage-products" className="block text-gray-600 hover:text-amber-600">
      Produk
    </Link>
  </nav>
</aside>
```

---

### 3.5. HTML Tidak Valid (Button di Dalam Link), Search Mobile Mati & Elemen UI Dummy
- **Lokasi:**
  - `app/page.tsx` (baris 181–183, 227–288, 355–364)
  - `app/books/allBooksClient.tsx` (baris 215–298)
  - `components/navbar.tsx` (baris 104–118, 137–178, 256–265)
- **Masalah:**
  1. `<Button>` diletakkan di dalam `<Link>` (melanggar spesifikasi HTML & aksesibilitas; klik tombol "Beli" langsung berpindah halaman).
  2. Input pencarian mobile di `navbar.tsx` (baris 256–265) tidak dibungkus `<form>` dan tidak memiliki `value`/`onChange`, sehingga tidak bisa digunakan untuk mencari. Pencarian desktop memakai `window.location.href` (reload penuh) bukan `router.push()`.
  3. Badge Navbar (`3`, `2`, `5`) bersifat statis/hardcoded, kartu kategori di Beranda menampilkan lingkaran abu-abu kosong (ikon di-comment out), dan tombol Newsletter/Keranjang tidak memiliki aksi apa pun.
- **Solusi:** Gunakan `useRouter` untuk pencarian desktop & mobile, pasang `<Link>` hanya pada gambar/judul kartu, dan tampilkan ikon pada kartu kategori.

```tsx
// components/navbar.tsx — handler pencarian untuk desktop & mobile
const router = useRouter();

const handleSearchSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (!searchTerm.trim()) return;
  router.push(`/books?q=${encodeURIComponent(searchTerm.trim())}`);
  setIsSearchOpen(false);
};
```

---

### 3.6. Styling Form Login Kaku & Duplikasi File CSS Global
- **Lokasi:** `app/login/page.tsx` (baris 31), `app/globals.css`, `styles/globals.css`, `app/books/allBooksClient.tsx` (baris 212)
- **Masalah:**
  1. Form login memakai `h-96` tetap tanpa `w-full max-w-md` maupun indikator loading saat proses login; pesan error yang panjang dapat membuat tombol submit meluap keluar kartu.
  2. Terdapat dua file CSS global (`app/globals.css` dan `styles/globals.css`) dengan token warna berbeda; `styles/globals.css` tidak pernah diimpor dan menimbulkan inkonsistensi token `--sidebar-*`.
  3. Halaman `/books` tidak memiliki *empty state* saat hasil pencarian/filter kosong (`filteredBooks.length === 0`).
- **Solusi:** Hapus `styles/globals.css` (pindahkan variabel `--sidebar-*` ke `app/globals.css` jika diperlukan), tambahkan empty state di `allBooksClient.tsx`, dan perbaiki container form login:

```tsx
// app/login/page.tsx
<form
  onSubmit={handleLogin}
  className="w-full max-w-md mx-4 flex flex-col bg-white p-8 rounded-xl shadow-md space-y-4"
>
```

---

## 4. Kesimpulan

Proyek **Books Marketplace** saat ini **belum layak naik ke produksi**. Prioritas perbaikan yang harus segera dilakukan secara berurutan:

1. **Prioritas 1 (Keamanan & Stabilitas Build):** Migrasi penuh autentikasi ke `@supabase/ssr` dengan `getUser()` + validasi peran admin di `middleware.ts`, perbaiki seluruh 11 error TypeScript, matikan `ignoreBuildErrors`/`ignoreDuringBuilds`, perbaiki Server Component detail buku (`await params`), dan aktifkan fungsi Logout.
2. **Prioritas 2 (Logika Bisnis & Performa DB):** Hapus double-fetch di `app/page.tsx`, hentikan query `SELECT *` berulang di `Navbar` & `Footer`, aktifkan sorting & filter harga Rupiah di `allBooksClient.tsx`, serta lengkapi validasi input & keamanan upload file di `manage-products/page.tsx`.
3. **Prioritas 3 (UI/UX & Responsivitas):** Seragamkan mata uang ke Rupiah (`Rp`), perbaiki rasio gambar (`object-cover`), perbaiki responsivitas halaman detail buku, form login, dan `AdminLayout`, serta bersihkan tautan 404 dan elemen UI dummy.
