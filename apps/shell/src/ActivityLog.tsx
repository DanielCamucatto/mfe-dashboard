import { on, replay } from "@mfe/events";
import { Card } from "@mfe/ui";
import { useEffect, useState } from "react";

const describe = () => [
  ...replay("campaign:created").map((c) => `Campanha criada: ${c.name} (${c.channel.toUpperCase()})`),
  ...replay("campaign:deleted").map((d) => `Campanha excluída: ${d.id.slice(0, 8)}`),
];

/** Shows the cross-MFE event stream, so you can see the contract in action. */
export function ActivityLog() {
  const [items, setItems] = useState(describe);
  useEffect(() => {
    const refresh = () => setItems(describe());
    const a = on("campaign:created", refresh);
    const b = on("campaign:deleted", refresh);
    return () => { a(); b(); };
  }, []);
  return (
    <Card title="Eventos entre micro-frontends">
      {items.length === 0 ? (
        <p style={{ margin: 0, color: "var(--color-muted)" }}>
          Nenhum evento ainda. Crie uma campanha em <strong>Campanhas</strong> e volte aqui.
        </p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 18 }}>{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
      )}
    </Card>
  );
}
