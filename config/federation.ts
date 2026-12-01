/** Shared Module Federation settings: every app must agree on what is a singleton. */
export const shared = {
  react: { singleton: true, requiredVersion: "^19.0.0" },
  "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
  "@mfe/ui": { singleton: true },
  "@mfe/events": { singleton: true },
};

export const ports = { shell: 4300, campaigns: 4301, analytics: 4302 } as const;

/**
 * Where an app is served from. Locally it's localhost:<port>; in production set
 * <NAME>_URL (e.g. CAMPAIGNS_URL=https://cdn.example.com/campaigns/) at build time.
 */
export function publicUrl(app: keyof typeof ports): string {
  const env = process.env[`${app.toUpperCase()}_URL`];
  return (env ?? `http://localhost:${ports[app]}/`).replace(/\/?$/, "/");
}

/** Remotes only accept cross-origin requests from the shell (allowlist, not "*"). */
export function shellOrigins(): string[] {
  const shell = process.env.SHELL_URL ? new URL(process.env.SHELL_URL).origin : undefined;
  return [`http://localhost:${ports.shell}`, `http://127.0.0.1:${ports.shell}`, ...(shell ? [shell] : [])];
}
