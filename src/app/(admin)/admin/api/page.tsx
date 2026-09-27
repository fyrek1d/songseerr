import { getSettings } from "@/lib/settings";
import { getLidarrConfig, getNavidromeConfig, getJellyfinConfig } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Music, CheckCircle2, Activity, Database, Clock, Users } from "lucide-react";
import { formatDate } from "@/lib/utils";

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}) {
  return (
    <div className="relative bg-card rounded-xl border border-border flex items-start justify-between gap-4 p-5 sm:p-6">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
        <p className="text-3xl sm:text-4xl font-bold text-foreground leading-none">{value}</p>
        {description && <p className="text-xs text-muted-foreground mt-2">{description}</p>}
      </div>
      <div className="flex-shrink-0 p-3 rounded-xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );
}

export default async function ApiPage() {
  // Fetch all the data we need
  const [
    libraryCount,
    pendingCount,
    approvedCount,
    availableCount,
    settings,
    jellyfinConfig,
    lidarrConfig,
    navidromeConfig,
  ] = await Promise.all([
    prisma.libraryItem.count({ where: { type: "music" } }),
    prisma.request.count({ where: { status: "pending" } }),
    prisma.request.count({ where: { status: "approved" } }),
    prisma.request.count({ where: { status: "available" } }),
    getSettings(),
    getJellyfinConfig(),
    getLidarrConfig(),
    getNavidromeConfig(),
  ]);

  const active = pendingCount + approvedCount;
  const total = pendingCount + approvedCount + availableCount;

  // Health is determined by whichever integrations are actually configured:
  const configured = [
    jellyfinConfig?.url && jellyfinConfig?.apiKey ? "jellyfin" : null,
    lidarrConfig?.url && lidarrConfig?.apiKey ? "lidarr" : null,
    navidromeConfig?.url && navidromeConfig?.password ? "navidrome" : null,
  ].filter(Boolean);

  const stats = {
    libraryItems: libraryCount,
    activeRequests: active,
    totalRequests: total,
    apiEnabled: settings.api.enabled,
    integrations: configured,
    lastUpdated: new Date().toLocaleString(),
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl text-primary">
            <Loader2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">API Section</h2>
            <p className="text-sm text-muted-foreground">
              Monitor and configure your Songseerr API
            </p>
          </div>
        </div>
        <a
          href="/settings"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Users className="h-4 w-4" />
          Back to Settings
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Library Items"
          value={stats.libraryItems}
          icon={Music}
          description="Tracks in your music library"
        />
        <StatCard
          title="Active Requests"
          value={stats.activeRequests}
          icon={Activity}
          description="Pending + Approved requests"
        />
        <StatCard
          title="Total Requests"
          value={stats.totalRequests}
          icon={Clock}
          description="All requests ever made"
        />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl text-primary">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">API Status</h3>
                <p className="text-sm text-muted-foreground">
                  Current configuration and availability
                </p>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 py-2 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded ${
                    stats.apiEnabled ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                  }`}>
                    {stats.apiEnabled ? <CheckCircle2 className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                  </div>
                  <span className="font-medium">{stats.apiEnabled ? "Enabled" : "Disabled"}</span>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                Master switch for API access
              </div>
            </div>
            
            <div className="flex items-center justify-between gap-4 py-2 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs">{stats.integrations.filter(Boolean).length}</span>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                Configured integrations
              </div>
            </div>
            
            <div className="flex items-center justify-between gap-4 py-2">
              <div>
                <span className="text-xs">{stats.lastUpdated}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                Last updated
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}