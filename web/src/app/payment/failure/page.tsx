"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function PaymentFailurePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-20">
      <Card className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Payment Failed</h2>
        <p className="text-muted-foreground mb-8">
          Your payment could not be processed. Please try again or choose a different payment method.
        </p>
        <div className="space-y-3">
          <Button
            onClick={() => router.push("/checkout")}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-3"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/cart")}
            className="w-full text-lg px-8 py-3"
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            Back to Cart
          </Button>
        </div>
      </Card>
    </div>
  );
}
