import { on, replay, type Campaign } from "@mfe/events";
import { useEffect, useState } from "react";

// Baseline that, in a real system, would come from the analytics API.
const BASE: Campaign[] = [
  { id: "c1", name: "", channel: "sms", audience: 120_000, createdAt: "" },
  { id: "c2", name: "", channel: "email", audience: 48_500, createdAt: "" },
  { id: "c3", name: "", channel: "whatsapp", audience: 9_800, createdAt: "" },
];

function current(): Campaign[] {
  const deleted = new Set(replay("campaign:deleted").map((d) => d.id));
  return [...BASE, ...replay("campaign:created")].filter((c) => !deleted.has(c.id));
}

export function useMetrics() {
  const [campaigns, setCampaigns] = useState(current);

  useEffect(() => {
    const refresh = () => setCampaigns(current());
    refresh(); // catch events emitted between first render and subscription
    const offCreated = on("campaign:created", refresh);
    const offDeleted = on("campaign:deleted", refresh);
    return () => { offCreated(); offDeleted(); };
  }, []);

  const audience = campaigns.reduce((s, c) => s + c.audience, 0);
  const byChannel = (["sms", "email", "whatsapp"] as const).map((channel) => ({
    channel,
    audience: campaigns.filter((c) => c.channel === channel).reduce((s, c) => s + c.audience, 0),
  }));
  return { count: campaigns.length, audience, delivered: Math.round(audience * 0.978), byChannel };
}
