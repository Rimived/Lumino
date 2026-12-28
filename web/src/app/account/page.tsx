"use client";

import Link from "next/link";
import { User, Home, Package, CreditCard, Settings, LogOut, Heart, ShieldCheck, Truck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { authService } from "@/services/auth";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/sonner";
import type { Address } from "@/types";

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState<"profile" | "orders" | "addresses" | "wishlist" | "settings">("profile");
  const [user, setUser] = useState<any>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    authService.getProfile().then(setUser).finally(() => setIsLoading(false));
    authService.getAddresses().then(setAddresses).catch(() => setAddresses([]));
  }, []);

  const handleLogout = () => {
    authService.clearTokens();
    router.push("/login");
  };

  const router = {
    push: (path: string) => {
      window.location.href = path;
    },
  };

  const navItems = [
    { id: "profile", label: "Profile", icon: <User className="h-5 w-5" /> },
    { id: "orders", label: "Orders", icon: <Package className="h-5 w-5" /> },
    { id: "addresses", label: "Addresses", icon: <MapPinIcon className="h-5 w-5" /> },
    { id: "wishlist", label: "Wishlist", icon: <Heart className="h-5 w-5" /> },
    { id: "settings", label: "Settings", icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-background border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-72 flex-shrink-0">
            <div className="flex flex-col gap-8">
              <div className="p-6 rounded-2xl border border-border bg-card">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                    {user?.firstName?.[0] || "U"}{user?.lastName?.[0] || "S"}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{user?.fullName || "Customer"}</h3>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full text-sm">
                  Edit Profile
                </Button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "flex items-center gap-3 w-full px-4 py-3 text-sm font-medium transition-all rounded-xl",
                      activeTab === item.id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="mt-8 pt-8 border-t border-border">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/5 transition-all rounded-xl"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {activeTab === "profile" && (
              <ProfileSection user={user} isLoading={isLoading} />
            )}
            {activeTab === "orders" && <OrdersSection />}
            {activeTab === "addresses" && <AddressesSection addresses={addresses} />}
            {activeTab === "wishlist" && <WishlistSection />}
            {activeTab === "settings" && <SettingsSection />}
          </main>
        </div>
      </div>
    </div>
  );
}

function ArrowLeft({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>;
}

function MapPinIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
}

function ProfileSection({ user, isLoading }: { user: any; isLoading: boolean }) {
  if (isLoading) return <div className="h-64 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center gap-6">
        <div className="flex-1">
          <h1 className="font-serif text-3xl font-bold text-foreground">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal information</p>
        </div>
        <Button variant="outline" size="sm">
          Edit Profile
        </Button>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-serif text-xl font-bold text-foreground">Personal Information</h2>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <InfoRow label="Full Name" value={user?.fullName || "John Doe"} />
          <InfoRow label="Email" value={user?.email || "john@example.com"} />
          <InfoRow label="Phone" value={user?.phone || "+91 98765 43210"} />
          <InfoRow label="Member Since" value="January 2026" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-foreground">Account Security</h2>
            <Link href="/account/security" className="text-sm text-primary hover:underline">Change Password</Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-4 border-b border-border">
            <div>
              <h3 className="font-medium text-foreground">Two-Factor Authentication</h3>
              <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">Disabled</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

function OrdersSection() {
  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-bold text-foreground">My Orders</h1>
      <div className="text-center py-20">
        <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-foreground">No Orders Yet</h3>
        <p className="text-muted-foreground">Your order history will appear here.</p>
        <Link href="/shop" className="mt-6 inline-flex items-center gap-2 text-primary font-medium hover:underline">
          Start Shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function AddressesSection({ addresses }: { addresses: Address[] }) {
  if (addresses.length === 0) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-3xl font-bold text-foreground">Address Book</h1>
          <Button variant="outline" size="sm">
            Add Address
          </Button>
        </div>
        <div className="text-center py-20">
          <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground">No Addresses Yet</h3>
          <p className="text-muted-foreground">Your saved addresses will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-foreground">Address Book</h1>
        <Button variant="outline" size="sm">
          Add Address
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {addresses.map((addr) => (
          <AddressCard
            key={addr.id}
            type={addr.type}
            name={addr.fullName}
            street={addr.street}
            city={addr.city}
            state={addr.state}
            postalCode={addr.postalCode}
            country={addr.country}
            phone={addr.phone || ""}
            isDefault={addr.isDefault}
          />
        ))}
      </div>
    </div>
  );
}

function AddressCard({ type, name, street, city, state, postalCode, country, phone, isDefault }: { type: string; name: string; street: string; city: string; state: string; postalCode: string; country: string; phone: string; isDefault: boolean }) {
  return (
    <Card className="p-6 relative">
      {isDefault && (
        <Badge className="absolute top-4 right-4 text-xs">Default</Badge>
      )}
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs font-medium text-muted-foreground uppercase">{type}</span>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
            <EditIcon className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
            <TrashIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <p className="font-semibold text-foreground">{name}</p>
      <p className="text-muted-foreground">{street}</p>
      <p className="text-muted-foreground">{city}, {state} - {postalCode}</p>
      <p className="text-muted-foreground">{country}</p>
      <p className="text-muted-foreground">{phone}</p>
    </Card>
  );
}

function EditIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.414l8.586-8.586z" /></svg>;
}

function TrashIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862A2 2 0 015 19.142L5 7m14 0v5l3 3m0 0l-3 3m3-3H12m3 3v-5m0 0l-3 3" /></svg>;
}

function WishlistSection() {
  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-bold text-foreground">Wishlist</h1>
      <div className="text-center py-20">
        <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-foreground">Your Wishlist is Empty</h3>
        <p className="text-muted-foreground">Save items you love for later.</p>
        <Link href="/shop" className="mt-6 inline-flex items-center gap-2 text-primary font-medium hover:underline">
          Start Shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function SettingsSection() {
  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-bold text-foreground">Settings</h1>
      <Card>
        <CardHeader>
          <h2 className="font-serif text-xl font-bold text-foreground">Notification Preferences</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <SettingRow label="Order Updates" description="Receive updates about your orders" defaultChecked />
          <SettingRow label="Promotional Emails" description="Get the latest deals and offers" />
          <SettingRow label="Product Recommendations" description="Personalized product suggestions" defaultChecked />
        </CardContent>
      </Card>
    </div>
  );
}

function SettingRow({ label, description, defaultChecked }: { label: string; description: string; defaultChecked?: boolean }) {
  return (
    <div className="flex items-center justify-between p-4 border-b border-border last:border-0">
      <div>
        <h3 className="font-medium text-foreground">{label}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <input type="checkbox" className="rounded border-input text-primary" defaultChecked={defaultChecked} />
    </div>
  );
}
