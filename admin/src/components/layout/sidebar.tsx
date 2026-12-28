"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  Settings,
  LogOut,
  ChevronLeft,
  ShieldCheck,
  Truck,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: "products", label: "Products", icon: <Package className="h-5 w-5" /> },
  { id: "orders", label: "Orders", icon: <ShoppingCart className="h-5 w-5" /> },
  { id: "customers", label: "Customers", icon: <Users className="h-5 w-5" /> },
  { id: "coupons", label: "Coupons", icon: <Tag className="h-5 w-5" /> },
  { id: "shipping", label: "Shipping", icon: <Truck className="h-5 w-5" /> },
  { id: "notifications", label: "Notifications", icon: <Bell className="h-5 w-5" /> },
  { id: "settings", label: "Settings", icon: <Settings className="h-5 w-5" /> },
];

export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("lumina_admin_access_token");
    localStorage.removeItem("lumina_admin_refresh_token");
    router.push("/login");
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setIsMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transition-all duration-300",
          collapsed ? "translate-x-[-100%]" : "translate-x-0",
          "lg:relative lg:translate-x-0 lg:shadow-none lg:border-r-0"
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
              L
            </div>
            <span className={cn("font-serif font-semibold text-xl tracking-tight", collapsed && "hidden")}>
              Lumina Admin
            </span>
          </Link>
          {!collapsed && (
            <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="lg:hidden p-2 text-muted-foreground hover:text-foreground">
              <ShieldCheck className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={`/${item.id}`}
              onClick={() => setIsMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 w-full px-4 py-3 text-sm font-medium transition-all rounded-xl",
                router.pathname === `/${item.id}`
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {item.icon}
              <span className={cn("font-medium", collapsed && "hidden")}>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-8 pt-8 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/5 transition-all rounded-xl"
          >
            <LogOut className="h-5 w-5" />
            <span className={cn("font-medium", collapsed && "hidden")}>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile sidebar button */}
      {!collapsed && (
        <button
          className="lg:hidden fixed left-4 top-16 z-40 p-2 bg-card border border-border rounded-lg shadow-lg"
          onClick={() => setIsMobileOpen(true)}
        >
          <ShieldCheck className="h-5 w-5" />
        </button>
      )}
    </>
  );
}

export function TopBar() {
  return (
    <div className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex items-center justify-between h-16 px-4">
        <div className="flex items-center gap-4">
          <button className="lg:hidden p-2 text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="hidden lg:flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-background">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-muted-foreground font-medium">System Online</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 text-muted-foreground hover:text-foreground">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
          </button>
          <div className="flex items-center gap-2 pl-4 border-l border-border">
            <div className="hidden lg:flex flex-col items-end">
              <p className="text-sm font-medium text-foreground">Admin User</p>
              <p className="text-xs text-muted-foreground">superadmin@lumina.com</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
              A
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
