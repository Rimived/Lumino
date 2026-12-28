import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-20">
      <Card className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
          <Home className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-foreground mb-2">Page Not Found</h2>
        <p className="text-muted-foreground mb-8">The page you're looking for doesn't exist.</p>
        <Button
          onClick={() => window.location.href = "/"}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-3"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
      </Card>
    </div>
  );
}
