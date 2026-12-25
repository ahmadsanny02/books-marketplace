"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Search, ShoppingCart, User, Menu } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabaseClient";
import { getFallbackCategories } from "@/lib/fallbackBooks";
import { useCart } from "@/components/CartProvider";

type NavbarProps = {
  otherMenu?: React.ReactNode;
};

export function Navbar({ otherMenu }: NavbarProps) {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const { totalItems, openCart, lastAddedAt } = useCart();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [isCartBumping, setIsCartBumping] = useState(false);

  useEffect(() => {
    if (!lastAddedAt) return;
    setIsCartBumping(true);
    const timer = window.setTimeout(() => setIsCartBumping(false), 600);
    return () => window.clearTimeout(timer);
  }, [lastAddedAt]);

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    router.push(trimmed ? `/books?q=${encodeURIComponent(trimmed)}` : "/books");
    setIsSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="flex items-center justify-center w-8 h-8 bg-amber-500 rounded-lg">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">BookStore</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link
              href="/"
              className="text-slate-700 hover:text-amber-600 font-medium transition-colors"
            >
              Beranda
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger className="text-slate-700 hover:text-amber-600 font-medium transition-colors">
                Kategori
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {categories.length === 0 ? (
                  <DropdownMenuItem disabled>Memuat kategori...</DropdownMenuItem>
                ) : (
                  categories.map((category) => (
                    <DropdownMenuItem key={category} asChild>
                      <Link
                        href={`/books?category=${encodeURIComponent(category)}`}
                      >
                        {category}
                      </Link>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <Link
              href="/books"
              className="text-slate-700 hover:text-amber-600 font-medium transition-colors"
            >
              Semua Buku
            </Link>
            <Link
              href="/books/best-seller"
              className="text-slate-700 hover:text-amber-600 font-medium transition-colors"
            >
              Best Seller
            </Link>
          </nav>

          {/* Search Bar - Desktop */}
          <div className="hidden lg:flex items-center flex-1 max-w-sm mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <form onSubmit={handleSearchSubmit}>
                <Input
                  placeholder="Cari buku, penulis, atau kategori..."
                  className="pl-10 pr-4 w-full"
                  onChange={(e) => setSearchTerm(e.target.value)}
                  value={searchTerm}
                />
              </form>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-2">
            {/* Search Button - Mobile */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Cari buku"
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* Shopping Cart Button */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              data-cart-target="true"
              onClick={openCart}
              aria-label={`Buka keranjang belanja (${totalItems} item)`}
              className={`relative ${isCartBumping ? "animate-cart-bump" : ""}`}
            >
              {isCartBumping && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-amber-400 animate-cart-ring"
                />
              )}
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1.5 -right-1.5 h-5 min-w-[1.25rem] flex items-center justify-center px-1 text-[11px] font-bold bg-amber-500 text-slate-950 hover:bg-amber-500">
                  {totalItems > 99 ? "99+" : totalItems}
                </Badge>
              )}
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Menu akun">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/login">Panel Admin</Link>
                </DropdownMenuItem>
                {otherMenu && <DropdownMenuItem>{otherMenu}</DropdownMenuItem>}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Buka menu navigasi"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-4 mt-8">
                  <Link href="/" className="text-lg font-medium">
                    Beranda
                  </Link>
                  <Link href="/books" className="text-lg font-medium">
                    Semua Buku
                  </Link>
                  <Link
                    href="/books/best-seller"
                    className="text-lg font-medium"
                  >
                    Best Seller
                  </Link>
                  {categories.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-lg font-medium">Kategori</p>
                      <div className="pl-4 space-y-2">
                        {categories.map((category) => (
                          <Link
                            key={category}
                            href={`/books?category=${encodeURIComponent(
                              category
                            )}`}
                            className="block text-slate-600 hover:text-amber-600"
                          >
                            {category}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="pt-4 border-t">
                    <Link
                      href="/login"
                      className="block text-slate-600 hover:text-amber-600"
                    >
                      Panel Admin
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <div className="lg:hidden py-4 border-t">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Cari buku, penulis, atau kategori..."
                className="pl-10 pr-4 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
