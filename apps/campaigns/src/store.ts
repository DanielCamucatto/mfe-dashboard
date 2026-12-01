import type { Campaign } from "@mfe/events";

/** Module-level store: survives the component unmounting when the user changes route in the shell. */
let campaigns: Campaign[] = [
  { id: "c1", name: "Black Friday — clientes VIP", channel: "sms", audience: 120_000, createdAt: "2026-11-20" },
  { id: "c2", name: "Newsletter de dezembro", channel: "email", audience: 48_500, createdAt: "2026-11-25" },
  { id: "c3", name: "Lembrete de carrinho", channel: "whatsapp", audience: 9_800, createdAt: "2026-11-28" },
];
const listeners = new Set<() => void>();

export const store = {
  get: () => campaigns,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  add(c: Campaign) {
    campaigns = [c, ...campaigns];
    listeners.forEach((fn) => fn());
  },
  remove(id: string) {
    campaigns = campaigns.filter((c) => c.id !== id);
    listeners.forEach((fn) => fn());
  },
};
