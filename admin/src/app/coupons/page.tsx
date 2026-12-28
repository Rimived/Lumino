"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { couponService } from "@/services/coupons";
import type { Coupon } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Tag, Plus, Trash2, Edit3 } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose, DialogTrigger } from "@/components/ui/dialog";

export default function CouponsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["coupons", { search: searchTerm }],
    queryFn: () => couponService.getCoupons({ page: 0, size: 50 }),
  });

  const createMutation = useMutation({
    mutationFn: couponService.createCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Coupon created successfully");
      setIsDialogOpen(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create coupon");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: couponService.deleteCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Coupon deleted successfully");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete coupon");
    },
  });

  const coupons: Coupon[] = data?.content || [];

  const handleCreate = () => setIsDialogOpen(true);
  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this coupon?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      code: formData.get("code"),
      type: formData.get("type"),
      value: parseFloat(formData.get("value") as string),
      minOrderValue: formData.get("minOrderValue") ? parseFloat(formData.get("minOrderValue") as string) : undefined,
      maxDiscount: formData.get("maxDiscount") ? parseFloat(formData.get("maxDiscount") as string) : undefined,
      usageLimit: formData.get("usageLimit") ? parseInt(formData.get("usageLimit") as string) : undefined,
      startsAt: formData.get("startsAt"),
      expiresAt: formData.get("expiresAt"),
      isActive: true,
    };
    createMutation.mutate(data);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Coupon Management</h1>
          <p className="text-muted-foreground">Create and manage discount coupons</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Coupon
        </Button>
      </div>

      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search coupons..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coupons</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : coupons.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No coupons found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Code</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Type</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right">Value</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right">Usage</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Expires</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-center">Status</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-4 font-medium text-foreground">{coupon.code}</td>
                      <td className="px-4 py-4 text-muted-foreground capitalize">{coupon.type}</td>
                      <td className="px-4 py-4 text-right font-medium text-foreground">
                        {coupon.type === "PERCENTAGE" ? `${coupon.value}%` : `$${coupon.value.toFixed(2)}`}
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-foreground">
                        {coupon.usedCount}/{coupon.usageLimit || "∞"}
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {new Date(coupon.expiresAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge variant={coupon.isActive ? "success" : "secondary"} className="text-xs capitalize">
                          {coupon.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(coupon.id)}
                        >
                          <Trash2 className="h-4 w-4" />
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Coupon</DialogTitle>
            <DialogDescription>Create a new discount coupon</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-6 p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Coupon Code</Label>
                <Input name="code" placeholder="SAVE20" required />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Input name="type" defaultValue="PERCENTAGE" />
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input name="value" type="number" placeholder="20" required />
              </div>
              <div className="space-y-2">
                <Label>Min Order Value ($)</Label>
                <Input name="minOrderValue" type="number" placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Max Discount ($)</Label>
                <Input name="maxDiscount" type="number" placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Usage Limit</Label>
                <Input name="usageLimit" type="number" placeholder="100" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Starts At</Label>
                <Input name="startsAt" type="datetime-local" required />
              </div>
              <div className="space-y-2">
                <Label>Expires At</Label>
                <Input name="expiresAt" type="datetime-local" required />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Create Coupon</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
