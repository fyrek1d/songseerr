import { getSettings } from "@/lib/settings";
import { IntegrationsClient } from "./integrations-client";

export const dynamic = "force-dynamic";

export default async function AdminIntegrationsPage() {
  const settings = await getSettings();
  return <IntegrationsClient initial={settings as any} />;
}