"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Save } from "lucide-react";

type Settings = {
  musicBrainzEnabled: boolean;
  autoApproveTrusted: boolean;
  requestLimit: number;
  webhookUrl?: string;
  dateFormat: string;
  libraryIntegration: {
    jellyfin?: {
      url: string;
      apiKey: string;
    };
    navidrome?: {
      url: string;
      password: string;
      username?: string;
    };
    lidarr?: {
      url: string;
      apiKey: string;
      rootFolderId?: number;
      qualityProfileId?: number;
      metadataProfileId?: number;
    };
  };
  api: {
    enabled: boolean;
    rateLimitPerMinute: number;
    enableVersionHeader: boolean;
    corsOrigins: string;
  };
};

export function SettingsClient({ initial }: { initial: Settings }) {
  const router = useRouter();
  const { toast } = useToast();
  const [settings, setSettings] = useState<Settings>(initial);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  async function save() {
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      toast({ title: "Settings saved", variant: "success" });
      router.refresh();
    } else {
      toast({ title: "Failed to save", variant: "destructive" });
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">Request Rules</h1>
        <Button onClick={save} disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Metadata providers</CardTitle>
          <CardDescription>
MusicBrainz powers music discovery and metadata.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          
          <div className="flex items-center justify-between gap-4 py-2">
            <div>
              <Label>MusicBrainz</Label>
              <p className="text-xs text-muted-foreground">Music discovery and metadata</p>
            </div>
            <Switch
              checked={settings.musicBrainzEnabled}
              onCheckedChange={(v) => update("musicBrainzEnabled", v)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Request rules</CardTitle>
          <CardDescription>
            Control how requests flow through the queue. Requests from Trusted users
            skip the queue.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="request-limit">Request limit (per 30 days)</Label>
            <Input
              id="request-limit"
              type="number"
              min={0}
              value={settings.requestLimit}
              onChange={(e) => update("requestLimit", parseInt(e.target.value) || 0)}
            />
            <p className="text-xs text-muted-foreground">
              Set to 0 for no limit. Regular users&apos; requests still require manual
              approval; trusted users are auto-approved.
            </p>
          </div>
        </CardContent>
      </Card>

<Card>
         <CardHeader>
           <CardTitle>Notifications</CardTitle>
           <CardDescription>
             A webhook (e.g. ntfy.sh or Discord) receives request lifecycle events.
           </CardDescription>
         </CardHeader>
         <CardContent className="space-y-6">
           <div className="space-y-2">
             <Label htmlFor="webhook-url">Webhook URL</Label>
             <Input
               id="webhook-url"
               value={settings.webhookUrl || ""}
               onChange={(e) => update("webhookUrl", e.target.value)}
               placeholder="https://ntfy.sh/your-topic"
             />
           </div>
         </CardContent>
       </Card>

       <Card>
         <CardHeader>
           <CardTitle>API Settings</CardTitle>
           <CardDescription>
             Configure API access, rate limiting, and CORS settings.
           </CardDescription>
         </CardHeader>
         <CardContent className="space-y-6">
           <div className="space-y-2">
             <Label htmlFor="api-enabled">Enable API</Label>
             <Switch
               checked={settings.api.enabled}
               onCheckedChange={(v) => update("api", { ...settings.api, enabled: v })}
             />
           </div>
           <div className="space-y-2">
             <Label htmlFor="api-rate-limit">Rate Limit (requests per minute)</Label>
             <Input
               id="api-rate-limit"
               type="number"
               min={1}
               value={settings.api.rateLimitPerMinute}
               onChange={(e) => update("api", { ...settings.api, rateLimitPerMinute: parseInt(e.target.value) || 60 })}
             />
             <p className="text-xs text-muted-foreground">
               Maximum number of API requests allowed per minute per IP address.
             </p>
           </div>
           <div className="space-y-2">
             <Label htmlFor="api-version-header">Enable Version Header</Label>
             <Switch
               checked={settings.api.enableVersionHeader}
               onCheckedChange={(v) => update("api", { ...settings.api, enableVersionHeader: v })}
             />
             <p className="text-xs text-muted-foreground">
               Add X-API-Version header to responses.
             </p>
           </div>
           <div className="space-y-2">
             <Label htmlFor="api-cors-origins">CORS Origins</Label>
             <Input
               id="api-cors-origins"
               value={settings.api.corsOrigins}
               onChange={(e) => update("api", { ...settings.api, corsOrigins: e.target.value })}
               placeholder="* or https://example.com"
             />
             <p className="text-xs text-muted-foreground">
               Comma-separated list of allowed origins for CORS. Use "*" to allow all.
             </p>
           </div>
         </CardContent>
       </Card>

       <Card>
         <CardHeader>
           <CardTitle>Date Format</CardTitle>
           <CardDescription>
             Choose how dates are displayed throughout the application.
           </CardDescription>
         </CardHeader>
         <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="date-format">Date Format</Label>
            <Select value={settings.dateFormat} onValueChange={(v) => v && update("dateFormat", v)}>
              <SelectTrigger className="w-full max-w-xs" id="date-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dd/MM/yyyy">DD/MM/YYYY (e.g. 31/12/2024)</SelectItem>
                <SelectItem value="MM/dd/yyyy">MM/DD/YYYY (e.g. 12/31/2024)</SelectItem>
                <SelectItem value="yyyy-MM-dd">YYYY-MM-DD (e.g. 2024-12-31)</SelectItem>
                <SelectItem value="d MMM yyyy">D MMM YYYY (e.g. 31 Dec 2024)</SelectItem>
                <SelectItem value="MMM d, yyyy">MMM D, YYYY (e.g. Dec 31, 2024)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Default is DD/MM/YYYY. Changes apply globally after saving.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}