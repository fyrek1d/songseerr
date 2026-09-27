"use client";

import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

type Request = {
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
};

type User = {
  id: string;
  email: string;
  username: string;
  role: string;
  createdAt: string;
};

const statusStyles: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  approved: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  available: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  declined: "bg-destructive/10 text-destructive",
};

export function ProfileClient({ requests, user }: { requests: Request[]; user: User }) {
  if (requests.length === 0) {
    return <p className="text-sm text-muted-foreground">No requests yet.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Edit Profile</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={user.email}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              onChange={(e) => console.log(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input
              type="text"
              value={user.username}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              onChange={(e) => console.log(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              onChange={(e) => console.log(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            onClick={() => console.log("Update profile")}
          >
            Update
          </button>
        </div>
      </div>
      <div className="space-y-2">
        {requests.map((r) => (
          <div key={r.id} className="flex items-center justify-between rounded-lg border bg-card px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{r.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {r.subtitle} · {r.type} · {formatDate(r.createdAt, "dd/MM/yyyy")}
              </p>
            </div>
            <Badge className={statusStyles[r.status]}>{r.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}