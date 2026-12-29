/**
 * Uma tela carregada sob demanda: "Carregando…" e, se o arquivo dela não vier,
 * um aviso com saída. O navegador guarda a falha: só recarregar tenta de novo.
 */
import { Component, Suspense, type ReactNode } from 'react';

interface Props {
  onExit: () => void;
  children: ReactNode;
}

export class LazyScreen extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="lazy-screen" role="alert">
          <p>Não foi possível abrir esta tela.</p>
          <button
            type="button"
            className="button-primary"
            onClick={() => location.reload()}
          >
            Recarregar
          </button>
          <button type="button" onClick={this.props.onExit}>
            Início
          </button>
        </main>
      );
    }
    return (
      <Suspense
        fallback={
          <main className="lazy-screen">
            <p className="loading">Carregando…</p>
          </main>
        }
      >
        {this.props.children}
      </Suspense>
    );
  }
}
