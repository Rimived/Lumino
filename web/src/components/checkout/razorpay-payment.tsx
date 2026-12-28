"use client";

import { useEffect, useState, useCallback } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { orderService } from "@/services/order";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

interface RazorpayPaymentProps {
  orderId: number;
  amount: number;
  onSuccess: (paymentId: string) => void;
  onError: (error: string) => void;
}

export function RazorpayPayment({
  orderId,
  amount,
  onSuccess,
  onError,
}: RazorpayPaymentProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState<any>(null);

  const initiatePayment = useCallback(async () => {
    setIsLoading(true);
    try {
      // Step 1: Create Razorpay order on backend
      const response = await orderService.createRazorpayOrder(orderId);
      const razorpayOrderId = response.razorpayOrderId;

      // Step 2: Configure Razorpay options
      const rzpOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
        amount: Math.round(amount * 100), // Razorpay expects amount in paise
        currency: "INR",
        name: "Lumina Commerce",
        description: `Order #${orderId}`,
        order_id: razorpayOrderId,
        handler: async (response: any) => {
          // Step 3: Verify payment on backend
          try {
            await orderService.verifyRazorpayPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );
            onSuccess(response.razorpay_payment_id);
          } catch (err: any) {
            onError(err.response?.data?.message || "Payment verification failed");
          }
        },
        prefill: {
          name: "",
          email: "",
          contact: "",
        },
        theme: {
          color: "#1C1917",
        },
        modal: {
          ondismiss: () => {
            onError("Payment cancelled by user");
          },
        },
      };

      setOptions(rzpOptions);
    } catch (err: any) {
      onError(err.response?.data?.message || "Failed to initiate payment");
    } finally {
      setIsLoading(false);
    }
  }, [orderId, amount, onSuccess, onError]);

  // Load Razorpay SDK when options are ready
  useEffect(() => {
    if (!options) return;

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    };
    script.onerror = () => {
      onError("Failed to load payment gateway");
      setIsLoading(false);
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [options, onError]);

  return (
    <Card>
      <div className="p-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
            R
          </div>
          <span className="text-sm font-medium text-foreground">
            Razorpay Payment
          </span>
        </div>
        <p className="text-muted-foreground text-sm mb-6">
          Secure payment through Razorpay gateway
        </p>
        <Button
          size="lg"
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
          onClick={initiatePayment}
          disabled={isLoading}
        >
          {isLoading ? "Initiating Payment..." : "Pay Now with Razorpay"}
        </Button>
      </div>
    </Card>
  );
}

export interface PaymentMethodOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: "COD",
    name: "Cash on Delivery",
    description: "Pay when your order arrives",
    icon: <span className="h-5 w-5">💵</span>,
  },
  {
    id: "UPI",
    name: "UPI Payment",
    description: "Pay using UPI apps (PhonePe, Google Pay, etc.)",
    icon: <span className="h-5 w-5">📱</span>,
  },
  {
    id: "RAZORPAY",
    name: "Credit/Debit Card",
    description: "Pay securely with Razorpay",
    icon: <span className="h-5 w-5">💳</span>,
  },
  {
    id: "NET_BANKING",
    name: "Net Banking",
    description: "Pay directly from your bank account",
    icon: <span className="h-5 w-5">🏦</span>,
  },
];
