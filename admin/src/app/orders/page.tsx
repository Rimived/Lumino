"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { orderService } from "@/services/orders";
import type { Order } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Truck, CreditCard, Package, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "PENDING", label: "Pending", variant: "warning" as const },
  { value: "CONFIRMED", label: "Confirmed", variant: "info" as const },
  { value: "PROCESSING", label: "Processing", variant: "secondary" as const },
  { value: "SHIPPED", label: "Shipped", variant: "default" as const },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery", variant: "default" as const },
  { value: "DELIVERED", label: "Delivered", variant: "success" as const },
  { value: "CANCELLED", label: "Cancelled", variant: "destructive" as const },
];

export default function OrdersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["orders", { search: searchTerm, status: statusFilter }],
    queryFn: () => orderService.getOrders({ page: 0, size: 50 }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, trackingNumber }: { id: number; status: string; trackingNumber?: string }) =>
      orderService.updateOrderStatus(id, status, trackingNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update order");
    },
  });

  const orders: Order[] = data?.content || [];

  const filteredOrders = orders.filter(
    (order) =>
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (!statusFilter || order.status === statusFilter)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Order Management</h1>
          <p className="text-muted-foreground">View and manage customer orders</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={statusFilter ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(undefined)}
          >
            All Status
          </Button>
          {statusOptions.map((s) => (
            <Button
              key={s.value}
              variant={statusFilter === s.value ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(s.value)}
              className={cn(
                s.variant === "success" && "bg-green-100 text-green-800 border-transparent",
                s.variant === "destructive" && "bg-red-100 text-red-800 border-transparent",
                s.variant === "warning" && "bg-amber-100 text-amber-800 border-transparent",
                s.variant === "info" && "bg-blue-100 text-blue-800 border-transparent",
                s.variant === "secondary" && "bg-secondary text-secondary-foreground border-transparent"
              )}
            >
              {s.label}
            </Button>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Order #</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Customer</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right">Total</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Payment</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const statusConfig = statusOptions.find((s) => s.value === order.status);
                    return (
                      <tr key={order.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                        <td className="px-4 py-4">
                          <p className="font-medium text-foreground">#{order.orderNumber}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-foreground">{order.user?.firstName || "Guest"} {order.user?.lastName || ""}</p>
                          <p className="text-xs text-muted-foreground">{order.user?.email || "Guest checkout"}</p>
                        </td>
                        <td className="px-4 py-4 text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-4 text-right font-medium text-foreground">
                          ${order.totalAmount.toFixed(2)}
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant={statusConfig?.variant || "default"} className="text-xs capitalize">
                            {statusConfig?.label || order.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant="outline" className="text-xs">
                            {order.paymentStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="flex gap-2 justify-center">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 p-0"
                              onClick={() => {
                                const newStatus = prompt(
                                  "Enter new status:",
                                  order.status
                                );
                                if (newStatus) {
                                  updateStatusMutation.mutate({
                                    id: order.id,
                                    status: newStatus,
                                  });
                                }
                              }}
                            >
                              <Edit3Icon className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Edit3Icon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.414l8.586-8.586z" />
    </svg>
  );
}
