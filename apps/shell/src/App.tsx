import { HashRouter, NavLink, Route, Routes } from "react-router-dom";
import { ActivityLog } from "./ActivityLog";
import { remote } from "./federation";
import { RemoteBoundary } from "./RemoteBoundary";
import { Toasts } from "./Toasts";

// Each remote is fetched only when its route (or widget) is first rendered.
const loadCampaigns = remote("campaigns/App");
const loadAnalytics = remote("analytics/App");
const loadKpiWidget = remote("analytics/KpiWidget");

const link = ({ isActive }: { isActive: boolean }) => ({
  padding: "8px 12px", borderRadius: 8, textDecoration: "none",
  color: isActive ? "var(--color-text)" : "var(--color-muted)",
  background: isActive ? "var(--color-surface-2)" : "transparent",
});

function Home() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <header>
        <h1 style={{ margin: 0 }}>Visão geral</h1>
        <p style={{ color: "var(--color-muted)", margin: "4px 0 0" }}>
          Shell (host) · porta 4300. O resumo abaixo vem do remote <code>analytics</code>.
        </p>
      </header>
      <RemoteBoundary name="analytics" load={loadKpiWidget} />
      <ActivityLog />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", minHeight: "100vh" }}>
        <nav style={{ borderRight: "1px solid var(--color-border)", padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
          <strong style={{ padding: "8px 12px 16px" }}>📡 MFE Dashboard</strong>
          <NavLink to="/" end style={link}>Visão geral</NavLink>
          <NavLink to="/campaigns" style={link}>Campanhas</NavLink>
          <NavLink to="/analytics" style={link}>Analytics</NavLink>
          <span style={{ marginTop: "auto", fontSize: 12, color: "var(--color-muted)", padding: "0 12px" }}>
            Module Federation 2.0 · React 19
          </span>
        </nav>
        <main style={{ padding: 24, maxWidth: 1100 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/campaigns" element={<RemoteBoundary key="campaigns" name="campaigns" load={loadCampaigns} />} />
            <Route path="/analytics" element={<RemoteBoundary key="analytics" name="analytics" load={loadAnalytics} />} />
          </Routes>
        </main>
      </div>
      <Toasts />
    </HashRouter>
  );
}
