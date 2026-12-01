import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { ports, publicUrl, shared } from "../../config/federation";

// Host: knows *where* each remote lives (its manifest), not *what version* it is.
// Remotes are registered at runtime (src/federation.ts), not here: with build-time
// remotes, one remote being down at startup breaks the whole shell.
export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: "shell",
      shared,
      dts: false,
    }),
  ],
  source: {
    define: {
      __REMOTES__: JSON.stringify({
        campaigns: `${publicUrl("campaigns")}mf-manifest.json`,
        analytics: `${publicUrl("analytics")}mf-manifest.json`,
      }),
    },
  },
  server: { port: ports.shell },
  output: { assetPrefix: process.env.SHELL_URL ?? "/" },
  html: { title: "MFE Dashboard · Module Federation" },
});
