"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ShoppingBag, Star, Truck, ShieldCheck } from "lucide-react";
import { productService } from "@/services/product";
import { ProductCard, ProductGrid } from "@/components/product/product-card";
import { HeroBanner, PromoCard, CategoryCard } from "@/components/product/hero-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"trending" | "bestsellers" | "new-arrivals">("trending");

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productService.getProducts,
  });

  const { data: featuredProducts } = useQuery({
    queryKey: ["featured-products"],
    queryFn: productService.getFeaturedProducts,
  });

  const { data: bestsellerProducts } = useQuery({
    queryKey: ["bestseller-products"],
    queryFn: productService.getBestsellerProducts,
  });

  const { data: newArrivalProducts } = useQuery({
    queryKey: ["new-arrival-products"],
    queryFn: productService.getNewArrivals,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: productService.getCategories,
  });

  const tabs = [
    { id: "trending", label: "Trending Now" },
    { id: "bestsellers", label: "Best Sellers" },
    { id: "new-arrivals", label: "New Arrivals" },
  ];

  const currentProducts =
    activeTab === "bestsellers"
      ? bestsellerProducts
      : activeTab === "new-arrivals"
        ? newArrivalProducts
        : products || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center justify-center px-6 py-20 text-center lg:py-32">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-semibold mb-6 animate-bounce">
            Flash Sale: Up to 50% OFF
          </div>
          <h1 className="font-serif text-5xl font-bold text-foreground leading-tight mb-6 lg:text-7xl">
            Elevate Your<br />
            <span className="text-accent">Everyday Essentials</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto lg:text-xl">
            Discover handcrafted premium products designed for those who appreciate
            quality, elegance, and timeless style.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-10 py-3 text-lg" asChild>
              <Link href="/shop">Shop Collection</Link>
            </Button>
            <Button variant="outline" size="lg" className="px-10 py-3 text-lg border-border/50 hover:border-primary">
              Explore Categories
            </Button>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <Image
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=800&fit=crop"
            alt="Hero"
            className="object-cover w-full h-full opacity-60"
            fill
            priority
          />
        </div>
      </section>

      {/* Trust Signals */}
      <section className="border-y border-border bg-background py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center gap-8 md:gap-12 items-center">
          <TrustIcon icon={<Truck className="h-5 w-5" />} label="Free Shipping" />
          <TrustIcon icon={<ShieldCheck className="h-5 w-5" />} label="Secure Payment" />
          <TrustIcon icon={<Star className="h-5 w-5" />} label="Quality Guaranteed" />
          <TrustIcon icon={<ShoppingBag className="h-5 w-5" />} label="Easy Returns" />
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-serif text-3xl font-bold text-foreground">Shop by Category</h2>
              <p className="text-muted-foreground">Explore our curated collections</p>
            </div>
            <Link href="/shop" className="text-sm font-medium text-primary hover:underline">
              View All Categories <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </div>

          {categories && categories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/shop?category=${category.slug}`}
                  className="group relative block aspect-square overflow-hidden rounded-xl border border-border bg-card hover:border-accent transition-all duration-300"
                >
                  <Image
                    src={
                      category.imageUrl ||
                      `https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop`
                    }
                    alt={category.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    fill
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end p-4">
                    <h3 className="text-lg font-serif font-bold text-white">{category.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {[
                { name: "Electronics", image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=400&fit=crop" },
                { name: "Fashion", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop" },
                { name: "Home & Living", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop" },
                { name: "Beauty", image: "https://images.unsplash.com/photo-1556228578-0d85b6f3e1e5?w=400&h=400&fit=crop" },
              ].map((cat) => (
                <Link
                  key={cat.name}
                  href="/shop"
                  className="group relative block aspect-square overflow-hidden rounded-xl border border-border bg-card hover:border-accent transition-all duration-300"
                >
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    fill
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end p-4">
                    <h3 className="text-lg font-serif font-bold text-white">{cat.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promo Section */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <PromoCard
              title="Summer Collection"
              subtitle="Lightweight fabrics for warm days ahead"
              image="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&h=800&fit=crop"
              link="/shop"
            />
            <PromoCard
              title="Essential Basics"
              subtitle="Timeless pieces for everyday wear"
              image="https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=600&h=800&fit=crop"
              link="/shop"
            />
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-serif text-3xl font-bold text-foreground">{tabs.find(t => t.id === activeTab)?.label}</h2>
              <p className="text-muted-foreground">Discover what's popular right now</p>
            </div>
            <div className="flex gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : currentProducts.length > 0 ? (
            <ProductGrid products={currentProducts} />
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No products found</p>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          <Card className="bg-primary text-primary-foreground rounded-3xl p-10 md:p-16 text-center">
            <h2 className="font-serif text-3xl font-bold mb-4">Join Our Newsletter</h2>
            <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">
              Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 justify-center">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 rounded-xl text-foreground bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-auto"
              />
              <Button className="bg-accent text-accent-foreground px-8 py-4 text-lg hover:bg-accent/90">
                Subscribe
              </Button>
            </form>
          </Card>
        </div>
      </section>
    </div>
  );
}

function TrustIcon({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="p-2 rounded-lg bg-muted text-foreground">
        {icon}
      </div>
      <span className="text-sm font-medium text-foreground">{label}</span>
    </div>
  );
}

function SkeletonCard() {
  return (
    <Card className="h-full animate-pulse">
      <div className="aspect-[4/5] bg-muted rounded-xl mb-4" />
      <CardHeader>
        <h3 className="h-4 w-3/4 bg-muted rounded mb-2" />
        <p className="h-3 w-1/2 bg-muted rounded" />
      </CardHeader>
    </Card>
  );
}
