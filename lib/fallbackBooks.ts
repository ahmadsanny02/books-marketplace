import type { Book } from "@/types/book";

export const FALLBACK_BOOKS: Book[] = [
  {
    id: "fallback-1",
    title: "Night Stalker: Misteri Kota Tua",
    author: "Raka Pratama",
    price: 89000,
    original_price: 115000,
    rating: 4.9,
    reviews: 248,
    image: "/coverFullNightStalkerss.jpg",
    category: "Fiksi",
    bestseller: true,
    description:
      "Novel thriller misteri berlatar kota tua yang mengikuti perjalanan seorang detektif dalam mengungkap rangkaian teka-teki malam yang saling terhubung.",
  },
  {
    id: "fallback-2",
    title: "Filosofi Produktivitas Modern",
    author: "Nadia Kusuma",
    price: 95000,
    original_price: 120000,
    rating: 4.8,
    reviews: 192,
    image: "/placeholder.jpg",
    category: "Pengembangan Diri",
    bestseller: true,
    description:
      "Panduan praktis membangun kebiasaan kerja mendalam, manajemen energi, dan fokus jangka panjang di era distraksi digital.",
  },
  {
    id: "fallback-3",
    title: "Arsitektur Web Full-Stack dengan TypeScript",
    author: "Budi Santoso",
    price: 145000,
    original_price: 175000,
    rating: 4.9,
    reviews: 164,
    image: "/placeholder.jpg",
    category: "Teknologi",
    bestseller: true,
    description:
      "Membahas perancangan aplikasi web modern dari frontend hingga database relasional, keamanan autentikasi, dan optimasi performa produksi.",
  },
  {
    id: "fallback-4",
    title: "Strategi Membangun Bisnis Digital dari Nol",
    author: "Dina Larasati",
    price: 110000,
    original_price: 135000,
    rating: 4.7,
    reviews: 137,
    image: "/placeholder.jpg",
    category: "Bisnis",
    bestseller: true,
    description:
      "Langkah sistematis memvalidasi ide produk, menyusun model bisnis berkelanjutan, dan mengelola pertumbuhan pelanggan secara organik.",
  },
  {
    id: "fallback-5",
    title: "Jejak Perdagangan Nusantara",
    author: "Prof. Hendra Wijaya",
    price: 125000,
    original_price: 150000,
    rating: 4.8,
    reviews: 94,
    image: "/placeholder.jpg",
    category: "Sejarah",
    bestseller: false,
    description:
      "Catatan sejarah jalur rempah dan peran pelabuhan-pelabuhan Nusantara dalam jaringan perdagangan maritim dunia.",
  },
  {
    id: "fallback-6",
    title: "Pengantar Kosmologi & Semesta",
    author: "Dr. Ardiansyah",
    price: 132000,
    original_price: 160000,
    rating: 4.6,
    reviews: 81,
    image: "/placeholder.jpg",
    category: "Sains",
    bestseller: false,
    description:
      "Penjelasan populer mengenai asal-usul alam semesta, lubang hitam, materi gelap, dan eksplorasi antariksa modern.",
  },
  {
    id: "fallback-7",
    title: "Senja di Pelabuhan Kecil",
    author: "Ayu Maharani",
    price: 78000,
    original_price: 92000,
    rating: 4.7,
    reviews: 115,
    image: "/placeholder.jpg",
    category: "Fiksi",
    bestseller: false,
    description:
      "Kumpulan kisah hangat tentang keluarga, persahabatan, dan pertemuan tak terduga di sebuah kota pesisir.",
  },
  {
    id: "fallback-8",
    title: "Desain Sistem UI yang Konsisten",
    author: "Fajar Nugroho",
    price: 155000,
    original_price: 185000,
    rating: 4.8,
    reviews: 73,
    image: "/placeholder.jpg",
    category: "Teknologi",
    bestseller: false,
    description:
      "Referensi lengkap membangun design tokens, komponen aksesibel, dan kolaborasi efektif antara desainer dan engineer.",
  },
];

export function getFallbackCategories(): string[] {
  return Array.from(new Set(FALLBACK_BOOKS.map((book) => book.category)));
}

export function getFallbackCategoryCounts(): { name: string; count: number }[] {
  const counts = FALLBACK_BOOKS.reduce<Record<string, number>>((acc, book) => {
    acc[book.category] = (acc[book.category] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts).map(([name, count]) => ({ name, count }));
}

export function getFallbackBestsellers(limit?: number): Book[] {
  const bestsellers = FALLBACK_BOOKS.filter((book) => book.bestseller);
  return typeof limit === "number" ? bestsellers.slice(0, limit) : bestsellers;
}

export function getFallbackBookById(id: string): Book | undefined {
  return FALLBACK_BOOKS.find((book) => book.id === id);
}
