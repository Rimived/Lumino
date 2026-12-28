"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact";
}

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  const primaryImage = product.images.find((img) => img.isPrimary) || product.images[0];

  if (variant === "compact") {
    return (
      <Card className="h-full group overflow-hidden border-0 bg-transparent shadow-none hover:shadow-sm transition-shadow duration-300">
        <Link href={`/product/${product.slug}`} className="block">
          <div className="aspect-square relative overflow-hidden bg-muted rounded-lg">
            <Image
              src={primaryImage?.url || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop"}
              alt={product.name}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
              fill
            />
            <div className="absolute top-2 right-2">
              <Button variant="ghost" size="icon" className="bg-background/90 backdrop-blur-sm">
                <Heart className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <CardHeader className="p-3 pt-2">
            <CardHeader className="pb-0">
              <h3 className="text-base font-montserrat font-medium leading-none">
                {product.name}
              </h3>
            </CardHeader>
          </CardHeader>
          <CardFooter className="p-3 pb-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">${product.basePrice.toFixed(2)}</span>
              {product.discountPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  ${product.basePrice.toFixed(2)}
                </span>
              )}
            </div>
          </CardFooter>
        </Link>
      </Card>
    );
  }

  return (
    <Card className="h-full group relative overflow-hidden">
      <div className="aspect-[4/5] relative overflow-hidden bg-muted">
        <Image
          src={primaryImage?.url || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=625&fit=crop"}
          alt={product.name}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          fill
        />
        <div className="absolute top-3 left-3">
          {product.isNewArrival && (
            <Badge variant="outline" className="bg-background text-xs">New</Badge>
          )}
          {product.isBestseller && (
            <Badge variant="secondary" className="text-xs">Best Seller</Badge>
          )}
        </div>
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button variant="ghost" size="icon" className="bg-background/90 backdrop-blur-sm h-8 w-8">
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <CardHeader className="p-3 pt-2">
        <Link href={`/product/${product.slug}`}>
          <h3 className="text-base font-montserrat font-medium leading-none line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-muted-foreground font-montserrat">
          {product.brand.name}
        </p>
      </CardHeader>
      <CardFooter className="p-3 pb-2">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-bold text-foreground">${product.basePrice.toFixed(2)}</span>
            {product.discountPrice && (
              <div className="flex items-baseline gap-1">
                <span className="text-accent font-bold">${product.discountPrice.toFixed(2)}</span>
                <span className="text-xs text-muted-foreground line-through">
                  ${product.basePrice.toFixed(2)}
                </span>
              </div>
            )}
          </div>
          <Button size="icon" variant="outline" className="h-8 w-8 bg-accent text-accent-foreground border-transparent hover:bg-accent/90">
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function ProductList({ products }: { products: Product[] }) {
  return (
    <div className="space-y-6">
      {products.map((product) => (
        <div key={product.id} className="flex gap-6">
          <div className="shrink-0 aspect-square bg-muted rounded-lg overflow-hidden">
            <Image
              src={product.images[0]?.url || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=300&fit=crop"}
              alt={product.name}
              className="object-cover w-full h-full"
              fill
            />
          </div>
          <div className="flex-1">
            <Link href={`/product/${product.slug}`}>
              <h3 className="font-serif text-lg font-semibold leading-none">{product.name}</h3>
            </Link>
            <p className="text-sm text-muted-foreground">{product.shortDescription}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-bold">${product.basePrice.toFixed(2)}</span>
              <Button variant="outline" size="sm">
                Add to Cart
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
