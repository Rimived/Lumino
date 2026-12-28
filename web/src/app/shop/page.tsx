"use client";

import { useState } from "react";
import { useQuery, useRouter, useSearchParams } from "@tanstack/react-query";
import { useSearchParams as useNextSearchParams } from "next/navigation";
import { SlidersHorizontal, Tag, Star, Package, Search, X, ArrowLeft } from "lucide-react";
import { productService } from "@/services/product";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export default function ShopPage() {
  const router = useRouter();
  const searchParams = useNextSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [filters, setFilters] = useState({
    keyword: searchParams.get("keyword") || "",
    categoryId: searchParams.get("categoryId") || undefined,
    brandId: searchParams.get("brandId") || undefined,
    minPrice: searchParams.get("minPrice") || undefined,
    maxPrice: searchParams.get("maxPrice") || undefined,
    sortBy: searchParams.get("sortBy") || "createdAt",
    sortDir: searchParams.get("sortDir") || "desc",
    page: parseInt(searchParams.get("page") || "0"),
    size: parseInt(searchParams.get("size") || "20"),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["products", filters],
    queryFn: () => productService.getProducts(filters),
    enabled: true,
  });

  const handleFilterChange = (key: string, value: string | number | undefined) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 0 }));
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (filters.keyword) params.set("keyword", filters.keyword as string);
    if (filters.categoryId) params.set("categoryId", filters.categoryId as string);
    if (filters.brandId) params.set("brandId", filters.brandId as string);
    if (filters.minPrice) params.set("minPrice", filters.minPrice as string);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice as string);
    params.set("sortBy", filters.sortBy as string);
    params.set("sortDir", filters.sortDir as string);
    params.set("page", filters.page as string);
    params.set("size", filters.size as string);
    router.push(`/shop?${params.toString()}`);
    setIsFilterOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
          <div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Shop All Products</h1>
            <p className="text-muted-foreground">
              {data?.totalElements} products found
            </p>
          </div>
          <div className="flex gap-3 w-full lg:w-auto">
            <Button variant="outline" size="sm" onClick={() => setIsFilterOpen(true)}>
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange("sortBy", e.target.value)}
              className="bg-background border border-input rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="createdAt">Newest First</option>
              <option value="basePrice">Price: Low to High</option>
              <option value="basePrice!desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Sidebar filters (mobile) */}
        {isFilterOpen && (
          <div className="fixed inset-0 z-50 flex flex-col lg:hidden bg-card border-r border-border shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="font-serif text-xl font-bold">Filters</h2>
              <button onClick={() => setIsFilterOpen(false)} className="p-2">
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterPanel filters={filters} onChange={handleFilterChange} />
            <div className="p-6 flex gap-3">
              <Button variant="outline" flex="1" onClick={() => setIsFilterOpen(false)}>
                Cancel
              </Button>
              <Button flex="1" onClick={applyFilters}>
                Apply Filters
              </Button>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop filters */}
          <div className="hidden lg:block lg:col-span-1">
            <FilterPanel filters={filters} onChange={handleFilterChange} />
            <div className="mt-8 flex gap-3">
              <Button variant="outline" flex="1" onClick={applyFilters}>
                Reset
              </Button>
              <Button flex="1" onClick={applyFilters}>
                Apply
              </Button>
            </div>
          </div>

          {/* Product grid */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">Products</h2>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg border border-border bg-background hover:bg-accent">
                  <div className="h-8 w-8 border border-border rounded bg-background" />
                </button>
                <button className="p-2 rounded-lg border border-border bg-background hover:bg-accent">
                  <div className="h-8 w-8 flex items-center justify-center gap-2 border border-border rounded bg-background">
                    <div className="h-4 w-4 border border-border rounded" />
                    <div className="h-4 w-4 border border-border rounded" />
                  </div>
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <SkeletonProductCard key={i} />
                ))}
              </div>
            ) : data?.products && data.products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Search className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your filters</p>
                <Button onClick={() => router.push("/shop")} className="mt-6">
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing {data.page + 1} of {data.totalPages} pages
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page === 0}
                    onClick={() => handleFilterChange("page", (filters.page as number) - 1)}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page >= (data.totalPages as number) - 1}
                    onClick={() => handleFilterChange("page", (filters.page as number) + 1)}
                  >
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterPanel({ filters, onChange }: { filters: any; onChange: (key: string, value: any) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-serif text-lg font-bold mb-4">Categories</h3>
        <div className="space-y-2">
          <button
            onClick={() => onChange("categoryId", undefined)}
            className={cn("w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors", !filters.categoryId && "bg-accent text-accent-foreground")}
          >
            <span>All Categories</span>
            {!filters.categoryId && <Check className="h-4 w-4" />}
          </button>
          <button
            onClick={() => onChange("categoryId", 1)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors"
          >
            Electronics
          </button>
          <button
            onClick={() => onChange("categoryId", 2)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors"
          >
            Fashion
          </button>
          <button
            onClick={() => onChange("categoryId", 3)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors"
          >
            Home & Living
          </button>
        </div>
      </div>

      <Separator />
      <div>
        <h3 className="font-serif text-lg font-bold mb-4">Price Range</h3>
        <div className="flex gap-3">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice || ""}
            onChange={(e) => onChange("minPrice", e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice || ""}
            onChange={(e) => onChange("maxPrice", e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <Separator />
      <div>
        <h3 className="font-serif text-lg font-bold mb-4">Rating</h3>
        <div className="space-y-2">
          <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-500" />
            4 stars & up
          </button>
          <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-500" />
            3 stars & up
          </button>
        </div>
      </div>

      <Separator />
      <div>
        <h3 className="font-serif text-lg font-bold mb-4">Availability</h3>
        <div className="space-y-2">
          <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors">
            <Package className="h-4 w-4" />
            In Stock
          </button>
        </div>
      </div>
    </div>
  );
}

function Check() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;
}

function SkeletonProductCard() {
  return (
    <div className="flex flex-col gap-4">
      <div className="aspect-[4/5] bg-muted rounded-xl" />
      <div className="h-4 bg-muted rounded w-3/4 mb-2" />
      <div className="h-3 bg-muted rounded w-1/2" />
    </div>
  );
}
