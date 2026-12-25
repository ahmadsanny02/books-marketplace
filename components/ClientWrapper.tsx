"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import ClientNavbarWrapper from "./ClientNavbarWrapper";
import { Footer } from "./footer";
import { CartProvider } from "./CartProvider";
import { CartDrawer } from "./CartDrawer";
import { Toaster } from "@/components/ui/sonner";

export default function ClientWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isStandaloneLayout =
    pathname.startsWith("/admin") || pathname.startsWith("/login");

  if (isStandaloneLayout) {
    return <main>{children}</main>;
  }

  return (
    <CartProvider>
      <ClientNavbarWrapper />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
      <Toaster position="bottom-right" richColors theme="light" />
    </CartProvider>
  );
}
