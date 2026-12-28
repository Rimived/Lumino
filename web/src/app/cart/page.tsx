"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Trash2, ChevronLeft, Plus, Minus, AlertTriangle } from "lucide-react";
import { cartService } from "@/services/cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import type { CartItem } from "@/types/cart";

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [couponCode, setCouponCode] = useState("");

  const loadCart = async () => {
    try {
      const data = await cartService.getCart();
      setCart(data);
    } catch (error) {
      toast.error("Failed to load cart");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    setIsLoading(true);
    try {
      const data = await cartService.updateCartItem(itemId, { quantity });
      setCart(data);
      toast.success("Cart updated");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update cart");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    setIsLoading(true);
    try {
      const data = await cartService.removeFromCart(itemId);
      setCart(data);
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error("Failed to remove item");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    toast.info("Coupon applied (demo)");
  };

  const handleCheckout = () => {
    if (!cart || cart.itemCount === 0) {
      toast.error("Your cart is empty");
      return;
    }
    router.push("/checkout");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!cart || cart.itemCount === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center py-20">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-6">
          <ShoppingCart className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Your Cart is Empty</h2>
        <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Button onClick={() => router.push("/shop")} className="px-10 py-3 text-lg">
          Start Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-background border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Shopping
          </Button>
          <span className="text-sm text-muted-foreground">Shopping Cart</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold">Shopping Cart</h2>
                  <span className="text-sm font-medium text-muted-foreground">
                    {cart.itemCount} items
                  </span>
                </div>
              </CardHeader>
              <CardContent className="py-0">
                <div className="space-y-6">
                  {cart.items.map((item: CartItem) => (
                    <div key={item.id} className="flex gap-4 py-6 border-b border-border last:border-0">
                      <div className="relative shrink-0 aspect-square bg-muted rounded-xl overflow-hidden">
                        <Image
                          src={item.productImageUrl || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop"}
                          alt={item.productName}
                          className="object-cover w-full h-full"
                          fill
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h3 className="font-semibold text-foreground">{item.productName}</h3>
                          <button onClick={() => handleRemoveItem(item.id)} className="p-2 text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        {item.variantName && (
                          <p className="text-sm text-muted-foreground mb-3">{item.variantName}</p>
                        )}
                        {!item.inStock && (
                          <Badge variant="destructive" className="text-xs mb-3">
                            Out of Stock
                          </Badge>
                        )}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 border border-input rounded-lg">
                            <Button variant="outline" size="icon" onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1 || !item.inStock}>
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="px-2 text-sm font-medium">{item.quantity}</span>
                            <Button variant="outline" size="icon" onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} disabled={!item.inStock || (item.stockQuantity && item.quantity >= item.stockQuantity)}>
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <span className="font-bold text-foreground">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Coupon */}
            <Card className="mt-6">
              <CardContent className="p-6">
                <h3 className="font-serif text-lg font-bold mb-4">Have a coupon code?</h3>
                <div className="flex gap-3 max-w-md">
                  <Input
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleApplyCoupon}>Apply</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <Card>
              <CardHeader>
                <h2 className="font-serif text-2xl font-bold">Order Summary</h2>
              </CardHeader>
              <CardContent className="py-0">
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">${cart.subtotal.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium">{cart.subtotal >= 50 ? "Free" : "$5.00"}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="font-medium">$0.00</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <>
                      <Separator />
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Discount</span>
                        <span className="font-medium text-green-600">-${cart.discountAmount.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground">${cart.finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-6">
                <Button
                  size="lg"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
                  onClick={handleCheckout}
                  disabled={cart.itemCount === 0 || !cart.items.every((i: CartItem) => i.inStock)}
                >
                  Proceed to Checkout
                </Button>
              </CardFooter>
            </Card>

            <div className="mt-6 p-4 rounded-xl bg-muted border border-border">
              <h3 className="font-serif text-lg font-bold mb-3">Secure Checkout</h3>
              <p className="text-sm text-muted-foreground mb-4">Your payment information is processed securely.</p>
              <div className="flex gap-3">
                <div className="h-8 w-8 border border-input rounded flex items-center justify-center text-xs text-muted-foreground">Visa</div>
                <div className="h-8 w-8 border border-input rounded flex items-center justify-center text-xs text-muted-foreground">Mastercard</div>
                <div className="h-8 w-8 border border-input rounded flex items-center justify-center text-xs text-muted-foreground">UPI</div>
                <div className="h-8 w-8 border border-input rounded flex items-center justify-center text-xs text-muted-foreground">Razorpay</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Image({ src, alt, className, fill }: { src: string; alt: string; className?: string; fill?: boolean }) {
  return <img src={src} alt={alt} className={className} />;
}
