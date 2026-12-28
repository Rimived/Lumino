"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { orderService } from "@/services/order";
import { toast } from "@/components/ui/sonner";

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("razorpay_payment_id");
  const orderId = searchParams.get("order_id");
  const signature = searchParams.get("razorpay_signature");

  useEffect(() => {
    if (paymentId && orderId && signature) {
      orderService
        .verifyRazorpayPayment(orderId, paymentId, signature)
        .then(() => {
          toast.success("Payment verified successfully!");
        })
        .catch((err) => {
          toast.error(err.response?.data?.message || "Payment verification failed");
        });
    }
  }, [paymentId, orderId, signature]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-20">
      <Card className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-8 w-8 text-success" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Payment Successful</h2>
        <p className="text-muted-foreground mb-8">
          Your payment has been processed successfully. Your order is now confirmed.
        </p>
        <div className="space-y-3">
          <Button
            onClick={() => router.push("/orders")}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-3"
          >
            View My Orders
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/")}
            className="w-full text-lg px-8 py-3"
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            Continue Shopping
          </Button>
        </div>
      </Card>
    </div>
  );
}
