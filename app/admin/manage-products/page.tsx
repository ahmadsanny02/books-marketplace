"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/layouts/AdminLayout";
import { PencilIcon, Trash } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/utils";
import type { Book } from "@/types/book";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

const EMPTY_FORM: Partial<Book> = {
  title: "",
  author: "",
  category: "",
  price: 0,
  original_price: 0,
  rating: 0,
  reviews: 0,
  bestseller: false,
  description: "",
};

function toSafeNumber(val: unknown, fallback = 0): number {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

export default function ProductsPage() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Book>>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);

  const fetchBooks = useCallback(async () => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Gagal mengambil data buku:", error);
    } else {
      setBooks((data as Book[]) || []);
    }
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    const init = async () => {
      if (!supabase) {
        router.replace("/login");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || user.app_metadata?.role !== "admin") {
        router.replace("/login");
        return;
      }

      fetchBooks();
    };

    init();
  }, [fetchBooks, router, supabase]);

  const uploadImage = async (file: File): Promise<string> => {
    if (!supabase) {
      throw new Error("Koneksi Supabase belum tersedia.");
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error("Format gambar harus JPG, PNG, atau WebP.");
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error("Ukuran gambar maksimal 2MB.");
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `books/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage
      .from("book-images")
      .upload(filePath, file, { upsert: false });

    if (error) {
      throw new Error(error.message || "Gagal mengunggah gambar.");
    }

    const { data: publicUrl } = supabase.storage
      .from("book-images")
      .getPublicUrl(filePath);

    return publicUrl.publicUrl;
  };

  const removeStorageImage = async (imageUrl?: string) => {
    if (!supabase || !imageUrl || !imageUrl.includes("/book-images/")) return;
    const storagePath = imageUrl.split("/book-images/")[1];
    if (!storagePath) return;
    await supabase.storage.from("book-images").remove([storagePath]);
  };

  const handleAdd = async () => {
    setFormError(null);

    if (!supabase) {
      setFormError("Koneksi Supabase belum tersedia.");
      return;
    }

    if (!formData.title?.trim() || !formData.author?.trim()) {
      setFormError("Judul dan penulis wajib diisi.");
      return;
    }

    const price = toSafeNumber(formData.price, -1);
    if (price < 0) {
      setFormError("Harga harus berupa angka valid.");
      return;
    }

    setIsSubmitting(true);
    let uploadedImageUrl = "/placeholder.svg";

    if (newImageFile) {
      try {
        uploadedImageUrl = await uploadImage(newImageFile);
      } catch (err) {
        setFormError(
          err instanceof Error ? err.message : "Gagal mengunggah gambar."
        );
        setIsSubmitting(false);
        return;
      }
    }

    const { data, error } = await supabase
      .from("books")
      .insert([
        {
          title: formData.title.trim(),
          author: formData.author.trim(),
          category: formData.category?.trim() || "Umum",
          price,
          original_price: toSafeNumber(formData.original_price, price),
          rating: Math.min(5, toSafeNumber(formData.rating, 0)),
          reviews: toSafeNumber(formData.reviews, 0),
          bestseller: Boolean(formData.bestseller),
          description: formData.description?.trim() || "",
          image: uploadedImageUrl,
        },
      ])
      .select();

    setIsSubmitting(false);

    if (error) {
      setFormError("Gagal menambah buku: " + error.message);
      return;
    }

    setBooks((prev) => [...prev, ...((data as Book[]) || [])]);
    setFormData(EMPTY_FORM);
    setNewImageFile(null);
    setIsAddModalOpen(false);
  };

  const handleEdit = (book: Book) => {
    setFormError(null);
    setIsEditing(book.id);
    setFormData(book);
    setImageFile(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(null);
    setFormData(EMPTY_FORM);
    setImageFile(null);
    setFormError(null);
  };

  const handleSave = async () => {
    if (!isEditing) return;
    setFormError(null);

    if (!supabase) {
      setFormError("Koneksi Supabase belum tersedia.");
      return;
    }

    if (!formData.title?.trim() || !formData.author?.trim()) {
      setFormError("Judul dan penulis wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    let imageUrl = formData.image || "/placeholder.svg";
    const previousImage = formData.image;

    try {
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const payload = {
        title: formData.title.trim(),
        author: formData.author.trim(),
        category: formData.category?.trim() || "Umum",
        image: imageUrl,
        price: toSafeNumber(formData.price, 0),
        original_price: toSafeNumber(formData.original_price, 0),
        rating: Math.min(5, toSafeNumber(formData.rating, 0)),
        reviews: toSafeNumber(formData.reviews, 0),
        bestseller: Boolean(formData.bestseller),
        description: formData.description?.trim() || "",
      };

      const { data, error } = await supabase
        .from("books")
        .update(payload)
        .eq("id", isEditing)
        .select()
        .single();

      if (error) {
        setFormError("Gagal menyimpan perubahan: " + error.message);
        setIsSubmitting(false);
        return;
      }

      if (imageFile && previousImage && previousImage !== imageUrl) {
        await removeStorageImage(previousImage);
      }

      setBooks((prev) =>
        prev.map((book) => (book.id === isEditing ? (data as Book) : book))
      );
      setIsEditing(null);
      setFormData(EMPTY_FORM);
      setImageFile(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal mengunggah gambar."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (book: Book) => {
    if (!supabase) {
      alert("Koneksi Supabase belum tersedia.");
      return;
    }

    const confirmed = confirm(`Yakin ingin menghapus buku "${book.title}"?`);
    if (!confirmed) return;

    const { error } = await supabase.from("books").delete().eq("id", book.id);

    if (error) {
      alert("Gagal menghapus buku: " + error.message);
      return;
    }

    await removeStorageImage(book.image);
    setBooks((prev) => prev.filter((item) => item.id !== book.id));
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Manajemen Produk
          </h1>
          <Dialog
            open={isAddModalOpen}
            onOpenChange={(open) => {
              setIsAddModalOpen(open);
              if (open) {
                setFormData(EMPTY_FORM);
                setNewImageFile(null);
                setFormError(null);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button>+ Tambah Produk</Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Tambah Produk Baru</DialogTitle>
              </DialogHeader>

              {formError && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="space-y-3">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setNewImageFile(e.target.files[0]);
                    }
                  }}
                  className="w-full p-2 border rounded text-sm"
                />
                <input
                  placeholder="Judul *"
                  value={formData.title || ""}
                  className="w-full p-2 border rounded"
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
                <input
                  placeholder="Penulis *"
                  value={formData.author || ""}
                  className="w-full p-2 border rounded"
                  onChange={(e) =>
                    setFormData({ ...formData, author: e.target.value })
                  }
                />
                <input
                  placeholder="Kategori"
                  value={formData.category || ""}
                  className="w-full p-2 border rounded"
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={0}
                    placeholder="Harga (Rp)"
                    value={formData.price || ""}
                    className="w-full p-2 border rounded"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: toSafeNumber(e.target.value),
                      })
                    }
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Harga Asli (Rp)"
                    value={formData.original_price || ""}
                    className="w-full p-2 border rounded"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        original_price: toSafeNumber(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    id="new-bestseller"
                    type="checkbox"
                    checked={Boolean(formData.bestseller)}
                    onChange={(e) =>
                      setFormData({ ...formData, bestseller: e.target.checked })
                    }
                  />
                  <label htmlFor="new-bestseller" className="text-sm">
                    Best Seller
                  </label>
                </div>
                <textarea
                  placeholder="Deskripsi"
                  value={formData.description || ""}
                  rows={3}
                  className="w-full p-2 border rounded"
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Batal
                </Button>
                <Button onClick={handleAdd} disabled={isSubmitting}>
                  {isSubmitting ? "Menyimpan..." : "Simpan"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <p className="text-slate-500">Memuat data buku...</p>
        ) : books.length === 0 ? (
          <Card className="p-8 text-center text-slate-500">
            Belum ada produk buku. Klik &ldquo;+ Tambah Produk&rdquo; untuk
            menambahkan buku baru.
          </Card>
        ) : (
          <div className="space-y-4">
            {books.map((book) => (
              <div key={book.id}>
                {isEditing === book.id ? (
                  <Card className="p-4 space-y-3">
                    {formError && (
                      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                        {formError}
                      </p>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          setImageFile(e.target.files[0]);
                        }
                      }}
                      className="w-full p-2 border rounded text-sm"
                    />
                    <input
                      value={formData.title || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      placeholder="Judul *"
                      className="w-full p-2 border rounded"
                    />
                    <input
                      value={formData.author || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, author: e.target.value })
                      }
                      placeholder="Penulis *"
                      className="w-full p-2 border rounded"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="number"
                        min={0}
                        value={formData.price ?? ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            price: toSafeNumber(e.target.value),
                          })
                        }
                        placeholder="Harga (Rp)"
                        className="w-full p-2 border rounded"
                      />
                      <input
                        type="number"
                        min={0}
                        value={formData.original_price ?? ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            original_price: toSafeNumber(e.target.value),
                          })
                        }
                        placeholder="Harga Asli (Rp)"
                        className="w-full p-2 border rounded"
                      />
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        max={5}
                        value={formData.rating ?? ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            rating: toSafeNumber(e.target.value),
                          })
                        }
                        placeholder="Rating (0-5)"
                        className="w-full p-2 border rounded"
                      />
                      <input
                        type="number"
                        min={0}
                        value={formData.reviews ?? ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            reviews: toSafeNumber(e.target.value),
                          })
                        }
                        placeholder="Jumlah Ulasan"
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <input
                      value={formData.category || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      placeholder="Kategori"
                      className="w-full p-2 border rounded"
                    />
                    <div className="flex items-center space-x-2">
                      <input
                        id={`edit-bestseller-${book.id}`}
                        type="checkbox"
                        checked={Boolean(formData.bestseller)}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            bestseller: e.target.checked,
                          })
                        }
                      />
                      <label
                        htmlFor={`edit-bestseller-${book.id}`}
                        className="text-sm"
                      >
                        Best Seller
                      </label>
                    </div>
                    <textarea
                      value={formData.description || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                      placeholder="Deskripsi"
                      className="w-full p-2 border rounded"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={handleCancelEdit}
                        disabled={isSubmitting}
                      >
                        Batal
                      </Button>
                      <Button onClick={handleSave} disabled={isSubmitting}>
                        {isSubmitting ? "Menyimpan..." : "Simpan"}
                      </Button>
                    </div>
                  </Card>
                ) : (
                  <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col sm:flex-row">
                    <div className="relative w-full sm:w-36 aspect-[2/3] sm:aspect-auto sm:min-h-[180px] flex-shrink-0 bg-slate-100 overflow-hidden">
                      <Image
                        src={book.image || "/placeholder.svg"}
                        alt={book.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 144px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {book.bestseller && (
                        <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">
                          Bestseller
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <Badge variant="secondary" className="text-xs">
                          {book.category}
                        </Badge>
                        <h3 className="font-semibold text-slate-900 line-clamp-2 group-hover:text-amber-600 transition-colors">
                          {book.title}
                        </h3>
                        <p className="text-sm text-slate-600">{book.author}</p>
                        <p className="text-sm font-semibold text-slate-900">
                          {formatRupiah(book.price)}
                        </p>
                        <p className="text-sm text-slate-600 line-clamp-2">
                          {book.description}
                        </p>
                      </div>
                      <div className="flex justify-end mt-4 gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleEdit(book)}
                          aria-label={`Edit ${book.title}`}
                        >
                          <PencilIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(book)}
                          aria-label={`Hapus ${book.title}`}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
