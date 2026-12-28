"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Bell, Send, Users, Clock, AlertCircle, CheckCircle, Search, Trash2, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";

interface Notification {
  id: number;
  type: string;
  title: string;
  content: string;
  isRead: boolean;
  isSent: boolean;
  createdAt: string;
  recipientCount: number;
}

const mockNotifications: Notification[] = [
  {
    id: 1,
    type: "ORDER_CONFIRMED",
    title: "Order Confirmed",
    content: "Your order has been confirmed and is being processed.",
    isRead: true,
    isSent: true,
    createdAt: "2026-12-19T10:00:00Z",
    recipientCount: 150,
  },
  {
    id: 2,
    type: "ORDER_SHIPPED",
    title: "Order Shipped",
    content: "Your order has been shipped and is on its way.",
    isRead: true,
    isSent: true,
    createdAt: "2026-12-18T14:30:00Z",
    recipientCount: 120,
  },
  {
    id: 3,
    type: "PROMOTIONAL",
    title: "Flash Sale: 50% OFF",
    content: "Don't miss our biggest sale of the season!",
    isRead: false,
    isSent: false,
    createdAt: "2026-12-19T09:00:00Z",
    recipientCount: 0,
  },
  {
    id: 4,
    type: "SYSTEM_ALERT",
    title: "System Maintenance",
    content: "Scheduled maintenance on Dec 25, 2026 from 2:00 AM to 4:00 AM UTC.",
    isRead: false,
    isSent: false,
    createdAt: "2026-12-18T16:00:00Z",
    recipientCount: 0,
  },
];

const notificationTypes = [
  { value: "ORDER_CONFIRMED", label: "Order Confirmed", color: "success" },
  { value: "ORDER_SHIPPED", label: "Order Shipped", color: "primary" },
  { value: "ORDER_DELIVERED", label: "Order Delivered", color: "success" },
  { value: "PROMOTIONAL", label: "Promotional", color: "accent" },
  { value: "SYSTEM_ALERT", label: "System Alert", color: "destructive" },
];

export default function NotificationManagementPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newNotification, setNewNotification] = useState({
    type: "PROMOTIONAL",
    title: "",
    content: "",
    sendToAll: true,
  });
  const [isSending, setIsSending] = useState(false);
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["admin", "notifications"],
    queryFn: () => Promise.resolve(mockNotifications),
  });

  const sendNotificationMutation = useMutation({
    mutationFn: async (data: {
      type: string;
      title: string;
      content: string;
      sendToAll: boolean;
    }) => {
      setIsSending(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsSending(false);
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
      toast.success("Notification sent successfully");
      setIsDialogOpen(false);
      setNewNotification({ type: "PROMOTIONAL", title: "", content: "", sendToAll: true });
    },
    onError: () => {
      setIsSending(false);
      toast.error("Failed to send notification");
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Notification Management</h1>
          <p className="text-muted-foreground">Send push notifications and manage announcements</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Bell className="h-4 w-4 mr-2" />
          Send Notification
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Notifications"
          value={notifications?.length || 0}
          icon={<Bell className="h-5 w-5 text-primary" />}
          change="+12%"
        />
        <StatCard
          title="Sent Today"
          value={24}
          icon={<Send className="h-5 w-5 text-success" />}
          change="+5%"
        />
        <StatCard
          title="Pending"
          value={notifications?.filter(n => !n.isSent).length || 0}
          icon={<Clock className="h-5 w-5 text-warning" />}
          change="-2%"
        />
        <StatCard
          title="Failed"
          value={0}
          icon={<AlertCircle className="h-5 w-5 text-destructive" />}
          change="0%"
        />
      </div>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : notifications?.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No notifications found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Title</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Type</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Recipients</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-center">Status</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {notifications.map((n) => (
                    <tr key={n.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">{n.title}</p>
                        <p className="text-sm text-muted-foreground">{n.content}</p>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={n.type === "PROMOTIONAL" ? "secondary" : "outline"} className="text-xs capitalize">
                          {n.type.replace(/_/g, " ").toLowerCase()}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">{n.recipientCount}</td>
                      <td className="px-4 py-4 text-center">
                        <Badge variant={n.isSent ? "success" : "secondary"} className="text-xs capitalize">
                          {n.isSent ? "Sent" : "Pending"}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                          onClick={() => {}}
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

      {/* Send Notification Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Push Notification</DialogTitle>
            <DialogDescription>
              Compose and send a push notification to users
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            sendNotificationMutation.mutate(newNotification);
          }} className="space-y-6 p-6">
            <div className="space-y-2">
              <Label>Notification Type</Label>
              <select
                value={newNotification.type}
                onChange={(e) => setNewNotification({ ...newNotification, type: e.target.value })}
                className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {notificationTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={newNotification.title}
                onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
                placeholder="Enter notification title"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <textarea
                value={newNotification.content}
                onChange={(e) => setNewNotification({ ...newNotification, content: e.target.value })}
                placeholder="Enter notification content"
                rows={4}
                className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>
                <input
                  type="checkbox"
                  checked={newNotification.sendToAll}
                  onChange={(e) => setNewNotification({ ...newNotification, sendToAll: e.target.checked })}
                  className="rounded border-input text-primary"
                />
                Send to all users
              </Label>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSending || !newNotification.title || !newNotification.content}>
                {isSending ? "Sending..." : "Send Notification"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ title, value, icon, change }: { title: string; value: number; icon: React.ReactNode; change: string }) {
  return (
    <Card className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <CardContent className="pb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <h3 className="text-2xl font-bold text-foreground">{value}</h3>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <span>▲</span> {change} vs last period
            </p>
          </div>
          <div className="p-3 rounded-lg bg-muted">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
