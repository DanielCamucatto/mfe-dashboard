import { Badge, Card, formatNumber } from "@mfe/ui";
import KpiWidget from "./KpiWidget";
import { useMetrics } from "./useMetrics";

export default function AnalyticsApp() {
  const { audience, byChannel } = useMetrics();
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Analytics</h1>
        <p style={{ color: "var(--color-muted)", margin: "4px 0 0" }}>Remote <code>analytics</code> · build e deploy independentes</p>
      </header>
      <KpiWidget />
      <Card title="Mensagens por canal">
        <div style={{ display: "grid", gap: 12 }}>
          {byChannel.map(({ channel, audience: n }) => {
            const pct = audience ? (n / audience) * 100 : 0;
            return (
              <div key={channel} style={{ display: "grid", gridTemplateColumns: "100px 1fr 120px", gap: 12, alignItems: "center" }}>
                <Badge tone={channel}>{channel.toUpperCase()}</Badge>
                <div style={{ background: "var(--color-surface-2)", borderRadius: 6, height: 12 }}>
                  <div style={{ width: `${pct}%`, background: "var(--color-primary)", height: "100%", borderRadius: 6, transition: "width .3s" }} />
                </div>
                <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{formatNumber(n)} · {pct.toFixed(0)}%</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
