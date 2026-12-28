"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const router = useRouter();
  const [errorInfo, setErrorInfo] = useState<{ message: string; statusCode?: number } | null>(null);

  useEffect(() => {
    if (error && "digest" in error) {
      setErrorInfo({
        message: "Something went wrong",
        statusCode: 500,
      });
    } else {
      setErrorInfo({
        message: error?.message || "An unexpected error occurred",
      });
    }
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground">Something went wrong</h2>
        <p className="text-muted-foreground mb-6">{errorInfo?.message}</p>
        <div className="flex gap-3 justify-center">
          <Button
            onClick={() => {
              reset();
              window.location.reload();
            }}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/")}
            className="flex-1 text-foreground hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Home
          </Button>
        </div>
      </Card>
    </div>
  );
}
