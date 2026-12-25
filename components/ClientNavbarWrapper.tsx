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
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <Navbar
      otherMenu={
        showOtherMenu ? (
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left text-red-600 font-medium"
          >
            Keluar
          </button>
        ) : null
      }
    />
  );
}
