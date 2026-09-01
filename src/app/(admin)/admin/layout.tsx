"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BackButton } from "@/components/back-button";

const adminLinks = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/requests", label: "Requests", exact: true },
  { href: "/admin/settings", label: "Request Rules", exact: true },
  { href: "/admin/integrations", label: "Integrations", exact: true },
  { href: "/admin/users", label: "Users", exact: true },
  { href: "/admin/issues", label: "Issues", exact: true },
];

const isDemoMode = process.env.DEMO_MODE === "true";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-56 shrink-0 border-r border-border bg-card p-5">
        <div className="mb-8">
          <Link href="/admin" className="flex items-center gap-2 text-lg font-bold text-foreground">
            <span className="text-primary">Songseerr</span>
            <span className="text-xs text-muted-uppercase tracking-wider">Admin</span>
          </Link>
        </div>
        {isDemoMode && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
            <strong>Demo admin panel — view-only</strong>
            <p className="mt-1">No changes will be saved.</p>
          </div>
        )}
        <nav className="space-y-1.5">
          {adminLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "block rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors",
                "hover:bg-primary/10 hover:text-primary text-muted-foreground",
                pathname === link.href && "bg-primary/10 text-primary"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8 sm:p-10 lg:p-12">
        <BackButton />
        {isDemoMode && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
            <strong>Read-only demo mode:</strong> All admin actions are disabled. Data shown is for demonstration only.
          </div>
        )}
        <div className={cn("mt-6", isDemoMode && "demo-admin-disabled")}>{children}</div>
      </main>
    </div>
  );
}