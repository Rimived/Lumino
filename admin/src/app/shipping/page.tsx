"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Truck, MapPin, Package, Clock, CheckCircle, AlertTriangle, Search, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  cost: number;
  estimatedDays: string;
  isActive: boolean;
}

interface PincodeCheck {
  pincode: string;
  available: boolean;
  estimatedDays: string;
  shippingCost: number;
}

interface TrackingInfo {
  orderId: number;
  orderNumber: string;
  status: string;
  carrier: string;
  trackingNumber: string;
  estimatedDelivery: string;
  events: Array<{
    status: string;
    date: string;
    location: string;
    description: string;
  }>;
}

const shippingMethods: ShippingMethod[] = [
  {
    id: "standard",
    name: "Standard Delivery",
    description: "3-5 business days",
    cost: 0,
    estimatedDays: "3-5 days",
    isActive: true,
  },
  {
    id: "express",
    name: "Express Delivery",
    description: "1-2 business days",
    cost: 5.00,
    estimatedDays: "1-2 days",
    isActive: true,
  },
  {
    id: "same_day",
    name: "Same Day Delivery",
    description: "Delivered today",
    cost: 15.00,
    estimatedDays: "Today",
    isActive: false,
  },
];

const mockPincodeChecks: PincodeCheck[] = [
  { pincode: "400001", available: true, estimatedDays: "1-2 days", shippingCost: 0 },
  { pincode: "400002", available: true, estimatedDays: "1-2 days", shippingCost: 0 },
  { pincode: "400003", available: true, estimatedDays: "2-3 days", shippingCost: 0 },
  { pincode: "110001", available: true, estimatedDays: "2-3 days", shippingCost: 0 },
  { pincode: "110002", available: false, estimatedDays: "N/A", shippingCost: 0 },
];

const mockTrackingInfo: TrackingInfo[] = [
  {
    orderId: 1001,
    orderNumber: "LUM20261219",
    status: "delivered",
    carrier: "Delhivery",
    trackingNumber: "DLH123456789",
    estimatedDelivery: "Dec 23, 2026",
    events: [
      { status: "Order Confirmed", date: "Dec 19, 2026", location: "Mumbai", description: "Order confirmed and processing" },
      { status: "Shipped", date: "Dec 20, 2026", location: "Mumbai Hub", description: "Package shipped from warehouse" },
      { status: "Out for Delivery", date: "Dec 22, 2026", location: "Mumbai - Andheri", description: "Out for delivery" },
      { status: "Delivered", date: "Dec 23, 2026", location: "Mumbai - Andheri", description: "Delivered successfully" },
    ],
  },
  {
    orderId: 1002,
    orderNumber: "LUM20261218",
    status: "shipped",
    carrier: "Blue Dart",
    trackingNumber: "BD987654321",
    estimatedDelivery: "Dec 21, 2026",
    events: [
      { status: "Order Confirmed", date: "Dec 18, 2026", location: "Delhi", description: "Order confirmed" },
      { status: "Shipped", date: "Dec 19, 2026", location: "Delhi Hub", description: "Package shipped" },
    ],
  },
];

export default function ShippingManagementPage() {
  const [searchPincode, setSearchPincode] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const queryClient = useQueryClient();

  const { data: trackingData, isLoading } = useQuery({
    queryKey: ["shipping", "tracking"],
    queryFn: () => Promise.resolve(mockTrackingInfo),
  });

  const checkPincodeMutation = useMutation({
    mutationFn: async (pincode: string) => {
      setIsChecking(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      const result = mockPincodeChecks.find(p => p.pincode === pincode);
      setIsChecking(false);
      return result || { pincode, available: false, estimatedDays: "N/A", shippingCost: 0 };
    },
    onSuccess: (data) => {
      toast.success(data.available 
        ? `Service available at ${data.pincode} (${data.estimatedDays})`
        : `Service not available at ${data.pincode}`);
    },
    onError: () => {
      setIsChecking(false);
      toast.error("Failed to check pincode");
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Shipping Management</h1>
          <p className="text-muted-foreground">Manage shipping methods, tracking, and delivery</p>
        </div>
      </div>

      {/* Shipping Methods */}
      <Card>
        <CardHeader>
          <CardTitle>Shipping Methods</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {shippingMethods.map((method) => (
            <div key={method.id} className="flex items-center justify-between p-4 border-b border-border last:border-0">
              <div>
                <h3 className="font-medium text-foreground">{method.name}</h3>
                <p className="text-sm text-muted-foreground">{method.description}</h3>
              </div>
              <div className="flex items-center gap-4">
                <span className={cn(
                  "text-sm font-medium",
                  method.cost === 0 ? "text-green-600" : "text-foreground"
                )}>
                  {method.cost === 0 ? "Free" : `$${method.cost.toFixed(2)}`}
                </span>
                <Badge variant={method.isActive ? "success" : "secondary"} className="text-xs capitalize">
                  {method.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Pincode Check */}
      <Card>
        <CardHeader>
          <CardTitle>Check Delivery Availability</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3 max-w-md">
            <Input
              placeholder="Enter PIN code"
              value={searchPincode}
              onChange={(e) => setSearchPincode(e.target.value)}
              className="flex-1"
            />
            <Button
              onClick={() => checkPincodeMutation.mutate(searchPincode)}
              disabled={isChecking || !searchPincode}
              loading={isChecking}
            >
              Check
            </Button>
          </div>
          <Separator />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {mockPincodeChecks.map((check) => (
              <div key={check.pincode} className="p-4 rounded-xl border border-border bg-background">
                <h4 className="font-medium text-foreground">PIN {check.pincode}</h4>
                <p className="text-sm text-muted-foreground">
                  {check.available 
                    ? `Available - ${check.estimatedDays}` 
                    : "Not Available"
                  }
                </p>
                <Badge variant={check.available ? "success" : "destructive"} className="text-xs">
                  {check.available ? "Serviceable" : "Not Serviceable"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Order Tracking */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Order Tracking</CardTitle>
          <Button variant="outline" size="sm">
            Track Order
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Order #</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Carrier</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Tracking #</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Est. Delivery</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trackingData.map((order) => (
                    <tr key={order.orderId} className="border-b border-border hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">#{order.orderNumber}</p>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={getStatusVariant(order.status)} className="text-xs capitalize">
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">{order.carrier}</td>
                      <td className="px-4 py-4 text-muted-foreground">{order.trackingNumber}</td>
                      <td className="px-4 py-4 text-muted-foreground">{order.estimatedDelivery}</td>
                      <td className="px-4 py-4 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 p-0"
                          onClick={() => {}}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function getStatusVariant(status: string) {
  switch (status.toLowerCase()) {
    case "delivered": return "success";
    case "shipped": return "primary";
    case "processing": return "secondary";
    case "cancelled": return "destructive";
    default: return "outline";
  }
}
