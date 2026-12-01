import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { ports, publicUrl, shared, shellOrigins } from "../../config/federation";

// Remote: exposes modules and also runs standalone on its own port.
export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: "analytics",
      exposes: { "./App": "./src/App.tsx", "./KpiWidget": "./src/KpiWidget.tsx" },
      shared,
      dts: false,
    }),
  ],
  server: { port: ports.analytics, cors: { origin: shellOrigins() } },
  output: { assetPrefix: publicUrl("analytics") },
  dev: { assetPrefix: publicUrl("analytics") },
  html: { title: "analytics (standalone)" },
});
