import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import type { ComponentType } from "react";

declare const __REMOTES__: Record<"campaigns" | "analytics", string>;

/**
 * Remotes are registered at runtime instead of in the build config.
 * A remote is only fetched when something renders it, so if it is down the
 * failure stays inside its RemoteBoundary instead of taking the shell with it.
 */
registerRemotes(Object.entries(__REMOTES__).map(([name, entry]) => ({ name, entry })));

// The contract: what each remote exposes. Each team owns the implementation.
type Exposed = "campaigns/App" | "analytics/App" | "analytics/KpiWidget";

export function remote(id: Exposed) {
  return async () => {
    const mod = await loadRemote<{ default: ComponentType }>(id);
    if (!mod) throw new Error(`Remote module "${id}" could not be loaded`);
    return mod;
  };
}
