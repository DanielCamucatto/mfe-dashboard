import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./tokens.css";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) {
  return <button className={`ui-btn ui-btn--${variant} ${className}`.trim()} {...props} />;
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="ui-card">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}

export function Badge({ tone, children }: { tone?: string; children: ReactNode }) {
  return <span className={`ui-badge${tone ? ` ui-badge--${tone}` : ""}`}>{children}</span>;
}

export function Stat({ label, value, testId }: { label: string; value: ReactNode; testId?: string }) {
  return (
    <div className="ui-stat">
      <span className="ui-stat__value" data-testid={testId}>{value}</span>
      <span className="ui-stat__label">{label}</span>
    </div>
  );
}

export const formatNumber = (n: number) => new Intl.NumberFormat("pt-BR").format(n);
