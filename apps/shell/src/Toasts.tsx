import { on, type MfeEvents } from "@mfe/events";
import { useEffect, useState } from "react";

type Toast = MfeEvents["notify"] & { id: number };

/** The shell owns global UI (notifications); remotes just emit "notify". */
export function Toasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(
    () =>
      on("notify", (t) => {
        const id = Date.now() + Math.random();
        setToasts((list) => [...list, { ...t, id }]);
        setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 3500);
      }),
    [],
  );
  return (
    <div aria-live="polite" style={{ position: "fixed", right: 24, bottom: 24, display: "grid", gap: 8, zIndex: 10 }}>
      {toasts.map((t) => (
        <div key={t.id} role="status" style={{
          background: "var(--color-surface-2)", border: "1px solid var(--color-border)", borderLeft: `4px solid var(--color-${t.tone === "error" ? "danger" : t.tone === "success" ? "success" : "primary"})`,
          padding: "10px 14px", borderRadius: 8, minWidth: 260, fontSize: 14,
        }}>{t.message}</div>
      ))}
    </div>
  );
}
