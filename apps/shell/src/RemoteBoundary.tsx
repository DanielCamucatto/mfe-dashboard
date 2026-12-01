import { Button, Card } from "@mfe/ui";
import { Component, lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";

type Loader = () => Promise<{ default: ComponentType }>;
interface Props { name: string; load: Loader }
interface State { error: Error | null; attempt: number }

/**
 * Isolates a remote: while it loads we show a skeleton, and if it fails
 * (deploy broken, CDN down, runtime error) only this area shows a fallback.
 * The rest of the shell, and the other remotes, keep working.
 *
 * It takes a *loader* instead of a lazy component because React.lazy caches a
 * rejected promise forever: retrying needs a fresh lazy() per attempt.
 */
export class RemoteBoundary extends Component<Props, State> {
  state: State = { error: null, attempt: 0 };
  private cache: { attempt: number; load: Loader; Comp: LazyExoticComponent<ComponentType> } | null = null;

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(`[shell] remote "${this.props.name}" failed`, error);
  }

  retry = () => this.setState((s) => ({ error: null, attempt: s.attempt + 1 }));

  private component() {
    // New lazy() when retrying *or* when the boundary is reused for another remote.
    if (this.cache?.attempt !== this.state.attempt || this.cache.load !== this.props.load) {
      this.cache = { attempt: this.state.attempt, load: this.props.load, Comp: lazy(this.props.load) };
    }
    return this.cache.Comp;
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" data-testid={`fallback-${this.props.name}`}>
          <Card title={`Módulo "${this.props.name}" indisponível`}>
            <p style={{ marginTop: 0, color: "var(--color-muted)" }}>
              O restante do painel continua funcionando. Tente de novo em instantes.
            </p>
            <Button variant="ghost" onClick={this.retry}>Tentar de novo</Button>
          </Card>
        </div>
      );
    }
    const Remote = this.component();
    return (
      <Suspense fallback={<Card><span style={{ color: "var(--color-muted)" }}>Carregando {this.props.name}…</span></Card>}>
        <Remote />
      </Suspense>
    );
  }
}
