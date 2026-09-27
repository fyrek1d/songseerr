"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { ProfileClient } from "./profile/profile-client";

interface DashboardClientProps {
  user: {
    id: string;
    email: string;
    username: string;
    role: string;
    createdAt: string;
  };
  requests: {
    id: string;
    type: string;
    title: string;
    subtitle?: string | null;
    coverUrl?: string | null;
    externalId: string;
    externalUrl?: string | null;
    status: string;
    userId: string;
    note?: string | null;
    createdAt: string;
    updatedAt: string;
    approvedAt: string | null;
    declinedAt: string | null;
    fulfilledAt: string | null;
    user: {
      username: string;
    };
  }[];
  collections: {
    id: string;
    name: string;
    isPublic: boolean;
    _count: {
      items: number;
    };
  }[];
  stats: {
    pending: number;
    approved: number;
    available: number;
    total: number;
  };
}

export function DashboardClient({ user, requests, collections, stats }: DashboardClientProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    email: user.email,
    username: user.username,
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        const updatedUser = { ...user, ...data.user };
        setFormData({ email: updatedUser.email, username: updatedUser.username, password: "" });
        toast({ title: 'Profile updated successfully', variant: "success" });
      } else {
        toast({ title: data.error || 'Failed to update profile', variant: "destructive" });
      }
    } catch {
      toast({ title: 'An error occurred', variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-section pt-0">
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-2xl font-bold text-foreground mb-6">Edit Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Username</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Leave blank to keep current"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        </div>
      </section>
      <section className="page-section pt-0">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                {user.username[0]?.toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-2xl">{user.username}</CardTitle>
                  <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                    {user.role}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Total requests</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats.total}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Pending</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats.pending}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Approved</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats.approved}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Available</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats.available}</p></CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Request history</h2>
            <ProfileClient requests={requests} user={user} />
          </div>
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">My collections ({collections.length})</h2>
            <div className="space-y-2">
              {collections.map((c) => (
                <a
                  key={c.id}
                  href={`/collections/${c.id}`}
                  className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 transition-colors hover:border-primary/50"
                >
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c._count.items} items · {c.isPublic ? "public" : "private"}
                    </p>
                  </div>
                </a>
              ))}
              {collections.length === 0 && (
                <p className="text-sm text-muted-foreground">No collections yet.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}