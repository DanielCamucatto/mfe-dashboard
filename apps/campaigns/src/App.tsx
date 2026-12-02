import { emit, type Campaign } from "@mfe/events";
import { Badge, Button, Card, formatNumber } from "@mfe/ui";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { store } from "./store";

const channels: Campaign["channel"][] = ["sms", "email", "whatsapp"];

export default function CampaignsApp() {
  const campaigns = useSyncExternalStore(store.subscribe, store.get);
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<Campaign["channel"]>("sms");
  const [audience, setAudience] = useState("1000");

  function create(e: FormEvent) {
    e.preventDefault();
    const campaign: Campaign = {
      id: crypto.randomUUID(),
      name: name.trim(),
      channel,
      audience: Number(audience),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    store.add(campaign);
    // Other micro-frontends react to this without importing anything from here.
    emit("campaign:created", campaign);
    emit("notify", { message: `Campanha "${campaign.name}" criada`, tone: "success" });
    setName("");
  }

  function remove(c: Campaign) {
    store.remove(c.id);
    emit("campaign:deleted", { id: c.id });
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <style>{`.campaigns-table th, .campaigns-table td { padding: 8px 12px; }`}</style>
      <header>
        <h1 style={{ margin: 0 }}>Campanhas</h1>
        <p style={{ color: "var(--color-muted)", margin: "4px 0 0" }}>Remote <code>campaigns</code> · build e deploy independentes</p>
      </header>

      <Card title="Nova campanha">
        <form onSubmit={create} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 12, alignItems: "end" }}>
          <label className="ui-label">
            Nome
            <input className="ui-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Ex.: Promoção de Natal" />
          </label>
          <label className="ui-label">
            Canal
            <select className="ui-input" value={channel} onChange={(e) => setChannel(e.target.value as Campaign["channel"])}>
              {channels.map((c) => <option key={c} value={c}>{c.toUpperCase()}</option>)}
            </select>
          </label>
          <label className="ui-label">
            Público
            <input className="ui-input" type="number" min={1} value={audience} onChange={(e) => setAudience(e.target.value)} required />
          </label>
          <Button type="submit" disabled={!name.trim()}>Criar</Button>
        </form>
      </Card>

      <Card title={`${campaigns.length} campanhas`}>
        <table className="campaigns-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "var(--color-muted)" }}>
              <th>Nome</th><th>Canal</th><th style={{ textAlign: "right" }}>Público</th><th>Criada em</th><th />
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr key={c.id} style={{ borderTop: "1px solid var(--color-border)" }}>
                <td>{c.name}</td>
                <td><Badge tone={c.channel}>{c.channel.toUpperCase()}</Badge></td>
                <td style={{ textAlign: "right" }}>{formatNumber(c.audience)}</td>
                <td>{c.createdAt}</td>
                <td style={{ textAlign: "right" }}>
                  <Button variant="ghost" onClick={() => remove(c)} aria-label={`Excluir ${c.name}`}>Excluir</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
