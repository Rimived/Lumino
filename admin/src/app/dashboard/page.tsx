"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboard";
import type { DashboardStats, SalesDataPoint, BestSellingProduct, RecentOrder } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Button } from "@/components/ui/button";
import { tr, format } from "date-fns";
import { ArrowRight, Package, Truck, CreditCard, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const statCards = [
  {
    title: "Total Revenue",
    value: "$0.00",
    change: "+12.5%",
    changeType: "positive" as const,
    icon: <CreditCard className="h-5 w-5" />,
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-500",
  },
  {
    title: "Total Orders",
    value: "0",
    change: "+8.2%",
    changeType: "positive" as const,
    icon: <Package className="h-5 w-5" />,
    iconBg: "bg-green-500/10",
    iconColor: "text-green-500",
  },
  {
    title: "Total Customers",
    value: "0",
    change: "+5.1%",
    changeType: "positive" as const,
    icon: <Users className="h-5 w-5" />,
    iconBg: "bg-purple-500/10",
    iconColor: "text-purple-500",
  },
  {
    title: "Total Products",
    value: "0",
    change: "+3.4%",
    changeType: "positive" as const,
    icon: <Truck className="h-5 w-5" />,
    iconBg: "bg-orange-500/10",
    iconColor: "text-orange-500",
  },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"7d" | "30d" | "90d">("30d");

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: dashboardService.getStats,
  });

  const { data: salesData, isLoading: salesLoading } = useQuery({
    queryKey: ["dashboard", "sales", activeTab],
    queryFn: () => dashboardService.getSalesAnalytics(activeTab),
  });

  const { data: bestSelling, isLoading: productsLoading } = useQuery({
    queryKey: ["dashboard", "best-selling"],
    queryFn: dashboardService.getBestSellingProducts,
  });

  const { data: recentOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ["dashboard", "recent-orders"],
    queryFn: dashboardService.getRecentOrders,
  });

  const resolvedStats: DashboardStats = stats || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    pendingOrders: 0,
    lowStockAlerts: 0,
  };

  const resolvedSales: SalesDataPoint[] = salesData || [
    { name: "Mon", sales: 0, orders: 0 },
    { name: "Tue", sales: 0, orders: 0 },
    { name: "Wed", sales: 0, orders: 0 },
    { name: "Thu", sales: 0, orders: 0 },
    { name: "Fri", sales: 0, orders: 0 },
    { name: "Sat", sales: 0, orders: 0 },
    { name: "Sun", sales: 0, orders: 0 },
  ];

  const resolvedBestSelling: BestSellingProduct[] = bestSelling || [];
  const resolvedRecentOrders: RecentOrder[] = recentOrders || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back to Lumina Commerce Admin
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={() => setActiveTab("7d")}>
            7 Days
          </Button>
          <Button
            variant={activeTab === "30d" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("30d")}
          >
            30 Days
          </Button>
          <Button variant="outline" size="sm" onClick={() => setActiveTab("90d")}>
            90 Days
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <StatCard key={idx} stat={stat} value={getStatValue(idx, resolvedStats)} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Sales Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                {!salesLoading && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={resolvedSales}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <QuickAction
                icon={<Package className="h-5 w-5 text-primary" />}
                title="Add Product"
                description="Add a new product to the catalog"
                href="/products/new"
              />
              <QuickAction
                icon={<Truck className="h-5 w-5 text-primary" />}
                title="Manage Orders"
                description="View and update order status"
                href="/orders"
              />
              <QuickAction
                icon={<Users className="h-5 w-5 text-primary" />}
                title="Customers"
                description="Manage customer accounts"
                href="/customers"
              />
              <QuickAction
                icon={<CreditCard className="h-5 w-5 text-primary" />}
                title="Coupons"
                description="Create discount coupons"
                href="/coupons"
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Best Selling Products */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Best Selling Products</CardTitle>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {resolvedBestSelling.length > 0 ? (
                  resolvedBestSelling.map((product) => (
                    <div key={product.id} className="flex items-center gap-4">
                      <div className="shrink-0 aspect-square bg-muted rounded-lg overflow-hidden">
                        <img src={product.image} alt={product.name} className="object-cover w-full h-full" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">{product.name}</h4>
                        <p className="text-sm text-muted-foreground">{product.sales} units sold</p>
                      </div>
                      <span className="font-bold text-foreground">${product.revenue.toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No best-selling products data available
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Recent Orders</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resolvedRecentOrders.length > 0 ? (
                resolvedRecentOrders.map((order) => (
                  <div key={order.id} className="p-3 rounded-xl border border-border bg-background">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-medium text-foreground">#{order.orderNumber}</span>
                      <Badge variant="outline" className="text-xs">
                        {order.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{order.customerName}</p>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-sm font-medium text-foreground">${order.total.toFixed(2)}</span>
                      <span className="text-xs text-muted-foreground ml-1">{new Date(order.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No recent orders
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {resolvedStats.lowStockAlerts > 0 && (
        <Card className="border-l-4 border-destructive">
          <CardContent className="flex items-center gap-4 p-6">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <div>
              <h3 className="font-medium text-foreground">Low Stock Alert</h3>
              <p className="text-sm text-muted-foreground">
                {resolvedStats.lowStockAlerts} products are running low on stock. Please restock soon.
              </p>
            </div>
            <Button variant="outline" size="sm">
              View Products
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ stat, value }: { stat: any; value: string | number }) {
  return (
    <Card className="stat-card">
      <CardContent className="pb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{stat.title}</p>
            <h3 className="text-2xl font-bold text-foreground">{value}</h3>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <span>▲</span> {stat.change} vs last period
            </p>
          </div>
          <div className={cn("p-3 rounded-xl", stat.iconBg)}>
            {stat.icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickAction({ icon, title, description, href }: { icon: React.ReactNode; title: string; description: string; href: string }) {
  return (
    <Button
      variant="ghost"
      onClick={() => window.location.href = href}
      className="w-flex flex-col items-start gap-2 text-left py-3 hover:bg-accent transition-colors"
    >
      <div className="flex items-center gap-2">
        {icon}
        <h4 className="font-medium text-foreground">{title}</h4>
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </Button>
  );
}

function getStatValue(idx: number, stats: DashboardStats): string | number {
  switch (idx) {
    case 0: return stats.totalRevenue.toFixed(2);
    case 1: return stats.totalOrders;
    case 2: return stats.totalCustomers;
    case 3: return stats.totalProducts;
    default: return "0";
  }
}

function AlertTriangle({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
}
