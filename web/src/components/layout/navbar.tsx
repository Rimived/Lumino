"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, User, Menu, X, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { apiClient } from "@/services/api";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    apiClient.clearTokens();
    router.push("/login");
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex items-center justify-between h-16 px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
            L
          </div>
          <span className="font-serif font-semibold text-xl tracking-tight">Lumina</span>
        </Link>

        {/* Search */}
        <div className="hidden md:flex-1 md:flex items-center gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search products, brands & more"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>
          <Button size="icon" variant="outline" className="ml-2">
            <Heart className="h-4 w-4" />
          </Button>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-3">
          <Link href="/cart" className="relative p-2 text-muted-foreground hover:text-foreground">
            <ShoppingCart className="h-5 w-5" />
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 text-muted-foreground hover:text-foreground">
                <User className="h-5 w-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleLogout}>Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {isMenuOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 z-50 w-80 bg-card border-r border-border transform translate-x-full transition-transform duration-300 ease-in-out sm:translate-x-0">
            <div className="flex items-center justify-between h-16 px-4">
              <span className="font-serif font-semibold text-xl">Lumina</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-2">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <Link href="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg hover:bg-accent">
                <HomeIcon className="h-4 w-4" /> Home
              </Link>
              <Link href="/shop" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg hover:bg-accent">
                <ShopIcon className="h-4 w-4" /> Shop
              </Link>
              <Link href="/cart" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg hover:bg-accent">
                <ShoppingCart className="h-4 w-4" /> Cart
              </Link>
              <div className="h-px bg-border my-2" />
              <DropdownMenuItem onClick={handleLogout}>Sign Out</DropdownMenuItem>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}

function HomeIcon({ className }: { className?: string }) {
  return <span className={className} />;
}

function ShopIcon({ className }: { className?: string }) {
  return <span className={className} />;
}
