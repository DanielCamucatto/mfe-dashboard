import { Card, Stat, formatNumber } from "@mfe/ui";
import { useMetrics } from "./useMetrics";

/** Small widget exposed separately so the shell can embed it on its home page. */
export default function KpiWidget() {
  const m = useMetrics();
  return (
    <Card title="Resumo (remote analytics)">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        <Stat label="Campanhas" value={m.count} testId="kpi-campaigns" />
        <Stat label="Mensagens enviadas" value={formatNumber(m.audience)} testId="kpi-audience" />
        <Stat label="Entregues (97,8%)" value={formatNumber(m.delivered)} />
      </div>
    </Card>
  );
}
