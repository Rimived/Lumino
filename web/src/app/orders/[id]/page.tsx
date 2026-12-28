"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, Package, Truck, CreditCard, Clock, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = typeof params.id === "string" ? params.id : "";
  const [status, setStatus] = useState<"processing" | "shipped" | "delivered">("processing");

  const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "success" | "outline" }> = {
    processing: { label: "Processing", variant: "outline" },
    shipped: { label: "Shipped", variant: "secondary" },
    delivered: { label: "Delivered", variant: "success" },
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-background border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <span className="text-sm text-muted-foreground">Order #{orderId}</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Order Info */}
          <div className="lg:col-span-8">
            <Card>
              <CardHeader>
                <h2 className="font-serif text-2xl font-bold text-foreground">Order Details</h2>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">Order Number</h3>
                    <p className="text-muted-foreground text-sm">ORD-{orderId}</p>
                  </div>
                  <Badge variant="secondary" className="text-sm">
                    {statusLabels[status].label}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-4 rounded-xl border border-border bg-background">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase">Order Date</h4>
                    <p className="text-sm font-medium text-foreground">Dec 19, 2026</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-background">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase">Payment Method</h4>
                    <p className="text-sm font-medium text-foreground">Cash on Delivery</p>
                  </div>
                </div>

                <div className="rounded-xl border border-border overflow-hidden">
                  <h4 className="px-6 py-3 text-sm font-semibold text-muted-foreground border-b border-border bg-muted/50">Shipping Address</h4>
                  <div className="p-6">
                    <p className="text-sm text-foreground">John Doe</p>
                    <p className="text-sm text-muted-foreground">123 Main Street</p>
                    <p className="text-sm text-muted-foreground">Mumbai, Maharashtra - 400001</p>
                    <p className="text-sm text-muted-foreground">India</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <h2 className="font-serif text-xl font-bold text-foreground">Order Tracking</h2>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="relative">
                  <div className="absolute left-3 top-6 bottom-3 w-0.5 bg-border" />
                  {["processing", "shipped", "delivered", "completed"].map((step, idx) => {
                    const isActive = ["processing", "shipped", "delivered"].indexOf(status) >= idx;
                    return (
                      <div key={step} className="relative z-10 flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "bg-border text-muted-foreground"
                        )}>
                          {isActive ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <div>
                          <h4 className={cn("text-sm font-medium", isActive ? "text-foreground" : "text-muted-foreground")}>
                            {step === "processing" && "Order Confirmed"}
                            {step === "shipped" && "Shipped"}
                            {step === "delivered" && "Out for Delivery"}
                            {step === "completed" && "Delivered"}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            {step === "processing" && "Dec 19, 2026"}
                            {step === "shipped" && "Dec 20, 2026"}
                            {step === "delivered" && "Dec 22, 2026"}
                            {step === "completed" && "Dec 23, 2026"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <Card>
              <CardHeader>
                <h2 className="font-serif text-xl font-bold text-foreground">Order Summary</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">$1299.00</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">$0.00</span>
                </div>
                <div className="border-t border-border pt-4 flex justify-between text-lg font-bold">
                  <span className="text-foreground">Total</span>
                  <span className="text-foreground">$1299.00</span>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <h2 className="font-serif text-xl font-bold text-foreground">Items in This Order</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <OrderItemRow
                  name="Premium Cotton T-Shirt"
                  image="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop"
                  price="29.99"
                  qty={2}
                />
                <OrderItemRow
                  name="Denim Jeans"
                  image="https://images.unsplash.com/photo-1542272605-729778286a71?w=200&h=200&fit=crop"
                  price="79.00"
                  qty={1}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderItemRow({ name, image, price, qty }: { name: string; image: string; price: string; qty: number }) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 aspect-square bg-muted rounded-lg overflow-hidden">
        <img src={image} alt={name} className="object-cover w-full h-full" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-foreground">{name}</h4>
        <p className="text-sm text-muted-foreground">Qty: {qty}</p>
      </div>
      <span className="font-medium text-foreground">${(parseFloat(price) * qty).toFixed(2)}</span>
    </div>
  );
}
