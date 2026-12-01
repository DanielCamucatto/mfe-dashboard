import { createRoot } from "react-dom/client";
import App from "./App";

// Standalone mode: the team can develop and test this micro-frontend without the shell.
createRoot(document.getElementById("root")!).render(
  <div style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>
    <App />
  </div>,
);
