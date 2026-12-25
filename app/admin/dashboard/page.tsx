"use client";

import AdminLayout from "@/components/layouts/AdminLayout";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [totalBooks, setTotalBooks] = useState<number | null>(null);

  useEffect(() => {
    const checkAuthAndLoad = async () => {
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

      const { count } = await supabase
        .from("books")
        .select("*", { count: "exact", head: true });

      setTotalBooks(count ?? 0);
    };

    checkAuthAndLoad();
  }, [router, supabase]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Produk Buku</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalBooks === null ? "..." : totalBooks}
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
