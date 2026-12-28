"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, CreditCard, Mobile, Banknote, MapPin, CheckCircle, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { orderService } from "@/services/order";
import { RazorpayPayment, PAYMENT_METHODS } from "@/components/checkout/razorpay-payment";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

export default function CheckoutPage() {
  const router = useRouter();
  const [step, setStep] = useState<"shipping" | "payment" | "review" | "payment-processing">("shipping");
  const [isLoading, setIsLoading] = useState(false);
  const [paymentProvider, setPaymentProvider] = useState<"COD" | "RAZORPAY" | "UPI" | "CREDIT_CARD" | "NET_BANKING">("COD");
  const [razorpayOrderId, setRazorpayOrderId] = useState<string | null>(null);
  const [checkoutOrderId, setCheckoutOrderId] = useState<number | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const shippingAddress = {
    firstName: "John",
    lastName: "Doe",
    street: "123 Main Street",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400001",
    country: "India",
    phone: "+91 98765 43210",
    type: "HOME" as const,
  };

  const handleContinue = () => {
    if (step === "shipping") {
      setStep("payment");
    } else if (step === "payment") {
      if (paymentProvider === "RAZORPAY") {
        setStep("payment-processing");
      } else {
        setStep("review");
      }
    }
  };

  const handleBack = () => {
    if (step === "payment") {
      setStep("shipping");
    } else if (step === "review") {
      setStep("payment");
    } else if (step === "payment-processing") {
      setStep("payment");
    }
  };

  const handlePlaceOrder = async () => {
    setIsLoading(true);
    try {
      const response = await orderService.checkout({
        shippingAddressId: 1,
        paymentProvider,
        paymentMethod: paymentProvider === "COD" ? "Cash on Delivery" :
          paymentProvider === "UPI" ? "UPI" :
          paymentProvider === "NET_BANKING" ? "Net Banking" : undefined,
      });
      setCheckoutOrderId(response.orderId);
      if (paymentProvider === "RAZORPAY") {
        setRazorpayOrderId(response.razorpayOrderId);
        setStep("payment-processing");
      } else {
        toast.success("Order placed successfully!");
        router.push(`/orders/${response.orderId}`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to place order");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRazorpaySuccess = (paymentId: string) => {
    toast.success("Payment successful!");
    setPaymentError(null);
    if (checkoutOrderId) {
      router.push(`/orders/${checkoutOrderId}`);
    } else {
      router.push(`/orders/${razorpayOrderId || "0"}`);
    }
  };

  const handleRazorpayError = (error: string) => {
    setPaymentError(error);
    setStep("payment");
  };

  const orderSummary = {
    subtotal: 1299.00,
    shipping: 0,
    tax: 0,
    discount: 0,
    total: 1299.00,
  };

  const stepLabels: Record<string, string> = {
    shipping: "Shipping Details",
    payment: "Payment Method",
    review: "Review & Place Order",
  };

  const stepDescriptions: Record<string, string> = {
    shipping: "Enter your shipping address",
    payment: "Choose how you'd like to pay",
    review: "Review your order before placing it",
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-background border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Cart
          </Button>
          <span className="text-sm text-muted-foreground">Checkout</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {["shipping", "payment", "review"].map((s, idx) => (
            <div key={s} className="flex flex-col items-center gap-2 relative">
              <div className="relative z-10">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors",
                    step === s || step === "payment-processing"
                      ? "bg-primary text-primary-foreground"
                      : step !== s && (["shipping", "payment", "review"].indexOf(step) > ["shipping", "payment", "review"].indexOf(s))
                        ? "bg-accent text-accent-foreground"
                        : "bg-border text-muted-foreground"
                  )}
                >
                  {step === s || step === "payment-processing" ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    idx + 1
                  )}
                </div>
              </div>
              <span className="text-xs font-medium text-muted-foreground">{stepLabels[s]}</span>
              {idx < 2 && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-full h-0.5 bg-border z-0" />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-8">
            {step === "shipping" && (
              <Card>
                <CardHeader>
                  <h2 className="font-serif text-2xl font-bold text-foreground">{stepLabels.shipping}</h2>
                  <p className="text-muted-foreground text-sm">{stepDescriptions.shipping}</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>First Name</Label>
                      <Input value={shippingAddress.firstName} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name</Label>
                      <Input value={shippingAddress.lastName} disabled />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value="john@example.com" disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={shippingAddress.phone} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Street Address</Label>
                    <Input value={shippingAddress.street} disabled />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>City</Label>
                      <Input value={shippingAddress.city} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label>State</Label>
                      <Input value={shippingAddress.state} disabled />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Postal Code</Label>
                      <Input value={shippingAddress.postalCode} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label>Country</Label>
                      <Input value={shippingAddress.country} disabled />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button onClick={handleContinue} size="lg">
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )}

            {step === "payment" && (
              <Card>
                <CardHeader>
                  <h2 className="font-serif text-2xl font-bold text-foreground">{stepLabels.payment}</h2>
                  <p className="text-muted-foreground text-sm">{stepDescriptions.payment}</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {PAYMENT_METHODS.map(({ id, name, description, icon }) => (
                      <button
                        key={id}
                        onClick={() => setPaymentProvider(id as any)}
                        className={cn(
                          "flex items-center gap-4 p-4 rounded-xl border transition-all",
                          paymentProvider === id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border text-muted-foreground hover:border-accent hover:bg-accent/5"
                        )}
                      >
                        <div className="p-2 rounded-lg bg-background shrink-0">{icon}</div>
                        <div>
                          <h3 className="font-semibold text-foreground">{name}</h3>
                          <p className="text-sm text-muted-foreground">{description}</p>
                        </div>
                        {paymentProvider === id && (
                          <CheckCircle className="h-4 w-4 text-primary" />
                        )}
                      </button>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline" onClick={handleBack}>
                    Back
                  </Button>
                  <Button onClick={handleContinue} size="lg">
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )}

            {step === "payment-processing" && (
              <Card>
                <CardHeader>
                  <h2 className="font-serif text-2xl font-bold text-foreground">Process Payment</h2>
                  <p className="text-muted-foreground text-sm">Complete your payment to place the order</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {paymentError && (
                    <div className="p-4 rounded-lg border border-destructive/50 bg-destructive/5 text-destructive">
                      <p className="text-sm">{paymentError}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPaymentError(null)}
                        className="mt-3"
                      >
                        Try Again
                      </Button>
                    </div>
                  )}
                  <RazorpayPayment
                    orderId={checkoutOrderId || 0}
                    amount={orderSummary.total}
                    onSuccess={handleRazorpaySuccess}
                    onError={handleRazorpayError}
                  />
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline" onClick={handleBack}>
                    Back
                  </Button>
                </CardFooter>
              </Card>
            )}

            {step === "review" && (
              <Card>
                <CardHeader>
                  <h2 className="font-serif text-2xl font-bold text-foreground">{stepLabels.review}</h2>
                  <p className="text-muted-foreground text-sm">{stepDescriptions.review}</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-foreground">Shipping To</h3>
                      <p className="text-sm text-muted-foreground">
                        {shippingAddress.street}, {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.postalCode}
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-start gap-4">
                    <CreditCard className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-foreground">Payment Method</h3>
                      <p className="text-sm text-muted-foreground capitalize">{paymentProvider.replace("_", " ")}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${orderSummary.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>{orderSummary.shipping === 0 ? "Free" : `$${orderSummary.shipping.toFixed(2)}`}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>${orderSummary.tax.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-foreground">Total</span>
                      <span className="text-foreground">${orderSummary.total.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-6">
                  {paymentProvider === "RAZORPAY" ? (
                    <>
                      <Button
                        size="lg"
                        className="w-full bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-50 disabled:pointer-events-none"
                        onClick={handlePlaceOrder}
                        loading={isLoading}
                      >
                        Initialize Payment
                      </Button>
                      <p className="text-sm text-muted-foreground text-center mt-3">
                        You'll be redirected to Razorpay to complete payment
                      </p>
                    </>
                  ) : (
                    <Button
                      size="lg"
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
                      onClick={handlePlaceOrder}
                      loading={isLoading}
                    >
                      Place Order
                    </Button>
                  )}
                </CardFooter>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <Card>
              <CardHeader>
                <h2 className="font-serif text-2xl font-bold text-foreground">Order Summary</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${orderSummary.subtotal.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">{orderSummary.shipping === 0 ? "Free" : `$${orderSummary.shipping.toFixed(2)}`}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">${orderSummary.tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-foreground">Total</span>
                  <span className="text-foreground">${orderSummary.total.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
