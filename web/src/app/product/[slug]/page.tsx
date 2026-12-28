"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { ShoppingCart, Heart, Plus, Minus, Mail, Phone, Truck, ShieldCheck, Star, ChevronLeft } from "lucide-react";
import { productService } from "@/services/product";
import { cartService } from "@/services/cart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import type { Product } from "@/types";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const slug = typeof params.slug === "string" ? params.slug : "";
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => productService.getProduct(slug),
    enabled: !!slug,
  });

  const handleAddToCart = () => {
    if (!product) return;
    cartService
      .addToCart({ productId: product.id, variantId: selectedVariant || undefined, quantity })
      .then(() => {
        toast.success("Added to cart");
        router.push("/cart");
      })
      .catch(() => toast.error("Failed to add to cart"));
  };

  const handleBuyNow = () => {
    if (!product) return;
    cartService
      .addToCart({ productId: product.id, variantId: selectedVariant || undefined, quantity })
      .then(() => {
        router.push("/checkout");
      })
      .catch(() => toast.error("Failed to proceed to checkout"));
  };

  const currentPrice = selectedVariant
    ? product?.variants.find((v) => v.id === parseInt(selectedVariant))?.priceAdjustment ||
      product?.basePrice ||
      0
    : product?.basePrice || 0;

  const selectedVariantObj = product?.variants.find((v) => v.id === parseInt(selectedVariant || "0"));
  const inStock = selectedVariantObj ? selectedVariantObj.stockQuantity >= quantity : true;

  if (isLoading) {
    return <ProductDetailsSkeleton />;
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-foreground">Product not found</h2>
          <Button onClick={() => router.push("/shop")} className="mt-4">
            Back to Shop
          </Button>
        </div>
      </div>
    );
  }

  const primaryImage = product.images.find((img) => img.isPrimary) || product.images[0];

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-background border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <span className="text-sm text-muted-foreground">{product.name}</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Image Gallery */}
          <div className="lg:col-span-5 space-y-6">
            <div className="relative aspect-square bg-muted rounded-2xl overflow-hidden group cursor-pointer">
              <Image
                src={primaryImage?.url || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=600&fit=crop"}
                alt={product.name}
                className="object-cover w-full h-full transition-opacity duration-300 group-hover:opacity-90"
                priority
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-all duration-300 flex items-center justify-center">
                <span className="text-white font-medium">Zoom</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, index) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    "aspect-square bg-muted rounded-xl overflow-hidden border-2 transition-all",
                    activeImage === index ? "border-primary" : "border-transparent hover:border-accent"
                  )}
                >
                  <Image
                    src={img.url}
                    alt={product.name}
                    className="object-cover w-full h-full"
                    fill
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-7">
            <div className="flex flex-col lg:flex-row lg:items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {product.isNewArrival && <Badge variant="outline" size="sm">New Arrival</Badge>}
                  {product.isBestseller && <Badge variant="secondary" size="sm">Best Seller</Badge>}
                </div>
                <h1 className="font-serif text-4xl font-bold text-foreground leading-tight mb-4">
                  {product.name}
                </h1>
                <p className="text-muted-foreground text-sm font-medium mb-6">
                  {product.brand.name} • {product.sku}
                </p>

                {/* Pricing */}
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl font-bold text-foreground">
                    ${currentPrice.toFixed(2)}
                  </span>
                  {product.discountPrice && currentPrice !== product.basePrice && (
                    <span className="text-accent font-bold text-xl">
                      ${product.discountPrice.toFixed(2)}
                    </span>
                  )}
                  {product.discountPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      ${product.basePrice.toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Variants */}
                {product.variants.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-foreground mb-3">Select Variant</h3>
                    <div className="flex gap-3 wrap">
                      {product.variants.map((variant) => (
                        <button
                          key={variant.id}
                          onClick={() => setSelectedVariant(variant.id.toString())}
                          className={cn(
                            "px-4 py-2 rounded-lg border text-sm font-medium transition-all whitespace-nowrap",
                            selectedVariant === variant.id.toString()
                              ? "bg-primary text-primary-foreground border-primary"
                              : "border-border text-muted-foreground hover:border-accent hover:text-foreground bg-background"
                          )}
                        >
                          {variant.variantName} - {variant.stockQuantity > 0 ? `In Stock` : "Out of Stock"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stock Status */}
                <div className="mb-6">
                  <span className={cn("text-sm font-medium", inStock ? "text-green-600" : "text-destructive")}>
                    {inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </div>

                {/* Quantity Selector */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-foreground mb-2">Quantity</label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity === 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-12 text-center text-sm border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity((q) => q + 1)}
                      disabled={!inStock || (selectedVariantObj && quantity >= selectedVariantObj.stockQuantity)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto flex-1 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
                    onClick={handleAddToCart}
                    disabled={!inStock}
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto flex-1 border-primary text-primary hover:bg-primary/5 disabled:opacity-50 disabled:pointer-events-none"
                    onClick={handleBuyNow}
                    disabled={!inStock}
                  >
                    Buy Now
                  </Button>
                </div>

                {/* Wishlist */}
                <Button
                  variant="ghost"
                  className="mt-4 w-full sm:w-auto flex-1 h-10"
                  onClick={() => toast.success("Added to wishlist")}
                >
                  <Heart className="h-4 w-4 mr-2" />
                  Add to Wishlist
                </Button>
              </div>

              {/* Delivery Info */}
              <div className="lg:w-72 space-y-4">
                <DeliveryInfoCard icon={<Truck className="h-5 w-5 text-accent" />} title="Fast Delivery" description="Get it delivered within 2-3 business days" />
                <DeliveryInfoCard icon={<ShieldCheck className="h-5 w-5 text-accent" />} title="Secure Payment" description="100% secure payment gateway" />
                <DeliveryInfoCard icon={<Mail className="h-5 w-5 text-accent" />} title="Easy Returns" description="30-day money back guarantee" />
              </div>
            </div>
          </div>
        </div>

        {/* Description & Specs */}
        <div className="mt-16 lg:mt-20">
          <Tabs>
            <TabsList>
              <TabsTrigger>Description</TabsTrigger>
              <TabsTrigger>Specifications</TabsTrigger>
              <TabsTrigger>Reviews ({product.reviewCount || 0})</TabsTrigger>
            </TabsList>
            <TabsContent value="description">
              <div className="prose prose-lg text-muted-foreground max-w-none">
                {product.description || "No description available."}
              </div>
            </TabsContent>
            <TabsContent value="specifications">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SpecRow label="Weight" value={product.weightGrams ? `${product.weightGrams}g` : "N/A"} />
                <SpecRow label="Dimensions" value={product.lengthCm ? `${product.lengthCm} × ${product.widthCm} × ${product.heightCm} cm` : "N/A"} />
                <SpecRow label="Brand" value={product.brand.name} />
                <SpecRow label="SKU" value={product.sku || "N/A"} />
              </div>
            </TabsContent>
            <TabsContent value="reviews">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-bold text-foreground">
                    {product.averageRating?.toFixed(1) || "0.0"}
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className={cn("h-5 w-5", product.averageRating && product.averageRating >= star ? "fill-yellow-400 text-yellow-500" : "text-muted-foreground")} />
                    ))}
                  </div>
                  <span className="text-muted-foreground text-sm">({product.reviewCount || 0} reviews)</span>
                </div>
                <div className="text-muted-foreground text-sm">Be the first to review this product.</div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function DeliveryInfoCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-muted text-foreground shrink-0">{icon}</div>
        <div>
          <h3 className="font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </Card>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-border pb-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

function ProductDetailsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-6">
        <div className="aspect-square bg-muted rounded-2xl animate-pulse" />
        <div className="grid grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-square bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
      <div className="lg:col-span-7 space-y-6">
        <div className="h-4 bg-muted rounded w-1/3 mb-2 animate-pulse" />
        <div className="h-6 bg-muted rounded w-full mb-2 animate-pulse" />
        <div className="h-4 bg-muted rounded w-1/2 mb-6 animate-pulse" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-4 bg-muted rounded w-3/4 animate-pulse" />
          ))}
        </div>
        <div className="h-10 bg-muted rounded flex items-center gap-2 px-3 animate-pulse" />
        <div className="flex gap-4">
          <div className="h-10 bg-muted rounded flex-1 animate-pulse" />
          <div className="h-10 bg-muted rounded flex-1 animate-pulse" />
        </div>
        <div className="h-10 bg-muted rounded w-full animate-pulse" />
      </div>
    </div>
  );
}

function Tabs({ children }: { children: React.ReactNode }) {
  return <div className="default">{children}</div>;
}

function TabsList({ children }: { children: React.ReactNode }) {
  return <div className="flex gap-8 border-b border-border mb-8">{children}</div>;
}

function TabsTrigger({ children, value }: { children: React.ReactNode; value?: string }) {
  return (
    <button className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors pb-2 border-b-2 border-transparent hover:border-primary">
      {children}
    </button>
  );
}

function TabsContent({ children, value }: { children: React.ReactNode; value?: string }) {
  return <div>{children}</div>;
}
