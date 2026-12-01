/**
 * Typed event bus for cross-micro-frontend communication.
 *
 * Micro-frontends never import each other: they talk through events on `window`,
 * so each one can be deployed (or fail) independently. The contract lives here,
 * in one place, and TypeScript enforces it on both sides.
 */

export interface Campaign {
  id: string;
  name: string;
  channel: "sms" | "email" | "whatsapp";
  audience: number;
  createdAt: string;
}

export interface MfeEvents {
  "campaign:created": Campaign;
  "campaign:deleted": { id: string };
  "notify": { message: string; tone?: "info" | "success" | "error" };
}

export type MfeEventName = keyof MfeEvents;

const PREFIX = "mfe:";

/**
 * Event history. Because @mfe/events is a Module Federation *singleton*, every
 * micro-frontend gets this same array, so a remote loaded later can replay what
 * happened before it was mounted.
 */
const history: { name: MfeEventName; detail: unknown }[] = [];

export function emit<K extends MfeEventName>(name: K, detail: MfeEvents[K], target: EventTarget = window): void {
  history.push({ name, detail });
  target.dispatchEvent(new CustomEvent(PREFIX + name, { detail }));
}

/** Past events of a type, oldest first. */
export function replay<K extends MfeEventName>(name: K): MfeEvents[K][] {
  return history.filter((e) => e.name === name).map((e) => e.detail as MfeEvents[K]);
}

/** Test helper. */
export function clearHistory(): void {
  history.length = 0;
}

/** Subscribes to an event and returns the unsubscribe function (handy in useEffect). */
export function on<K extends MfeEventName>(
  name: K,
  handler: (detail: MfeEvents[K]) => void,
  target: EventTarget = window,
): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<MfeEvents[K]>).detail);
  target.addEventListener(PREFIX + name, listener);
  return () => target.removeEventListener(PREFIX + name, listener);
}
