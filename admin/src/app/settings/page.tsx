"use client";

import Link from "next/link";
import { Settings, ShieldCheck, Bell, User, CreditCard, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your admin preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <SettingRow
                label="Site Name"
                type="text"
                placeholder="Lumina Commerce"
              />
              <SettingRow
                label="Site Description"
                type="text"
                placeholder="Premium e-commerce platform"
              />
              <SettingRow
                label="Support Email"
                type="email"
                placeholder="support@lumina.com"
              />
              <SettingRow
                label="Currency"
                type="select"
                placeholder="USD"
              />
              <SettingRow
                label="Timezone"
                type="select"
                placeholder="UTC"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <SettingRow label="SMTP Host" type="text" placeholder="smtp.example.com" />
              <SettingRow label="SMTP Port" type="number" placeholder="587" />
              <SettingRow label="SMTP Username" type="text" placeholder="user@example.com" />
              <SettingRow label="SMTP Password" type="password" placeholder="••••••••" />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <QuickAction
                icon={<ShieldCheck className="h-5 w-5 text-primary" />}
                title="Security"
                description="Manage admin security settings"
                href="/security"
              />
              <QuickAction
                icon={<Bell className="h-5 w-5 text-primary" />}
                title="Notifications"
                description="Configure notification preferences"
                href="/notifications"
              />
              <QuickAction
                icon={<CreditCard className="h-5 w-5 text-primary" />}
                title="Payments"
                description="Configure payment gateways"
                href="/payments"
              />
              <QuickAction
                icon={<Truck className="h-5 w-5 text-primary" />}
                title="Shipping"
                description="Manage shipping methods"
                href="/shipping"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SettingRow({ label, type, placeholder }: { label: string; type: string; placeholder: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input type={type} placeholder={placeholder} />
    </div>
  );
}

function QuickAction({ icon, title, description, href }: { icon: React.ReactNode; title: string; description: string; href: string }) {
  return (
    <Button
      variant="ghost"
      onClick={() => window.location.href = href}
      className="w-full flex items-start gap-2 text-left py-3 hover:bg-accent transition-colors"
    >
      <div className="flex items-center gap-2">
        {icon}
        <h4 className="font-medium text-foreground">{title}</h4>
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </Button>
  );
}
