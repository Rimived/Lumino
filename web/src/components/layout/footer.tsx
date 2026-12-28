"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="px-4 py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                L
              </div>
              <span className="font-serif font-semibold text-xl tracking-tight">Lumina</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Premium e-commerce experience with elegant design, quality products, and exceptional service.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Instagram
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Facebook
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Twitter
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider">Shop</h3>
            <Link href="/shop" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              All Products
            </Link>
            <Link href="/shop?category=featured" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Featured
            </Link>
            <Link href="/shop?category=bestsellers" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Best Sellers
            </Link>
            <Link href="/shop?category=new-arrivals" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              New Arrivals
            </Link>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider">Support</h3>
            <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Contact Us
            </Link>
            <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              About Us
            </Link>
            <Link href="/shipping" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Shipping & Returns
            </Link>
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
          </div>

          {/* Account */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider">Account</h3>
            <Link href="/account" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              My Account
            </Link>
            <Link href="/orders" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Order History
            </Link>
            <Link href="/wishlist" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Wishlist
            </Link>
            <Link href="/cart" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Shopping Cart
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Lumina Commerce. All rights reserved.
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/terms">Terms of Service</Link>
            <span className="text-muted-foreground">|</span>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
