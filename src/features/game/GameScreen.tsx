import { useEffect, useRef, useState } from 'react';
import type { GameHandle } from '../../game/adapters/gameAdapter';
import type { GameEvent } from '../../game/gameEvents';

export function GameScreen({ onExit }: { onExit: () => void }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );
  const [stars, setStars] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let handle: GameHandle | undefined;

    function handleEvent(event: GameEvent) {
      switch (event.type) {
        case 'SCENE_READY':
          setLoadState('ready');
          break;
        case 'SCENE_FAILED':
          setLoadState('failed');
          break;
        case 'STAR_TAPPED':
          setStars(event.total);
          break;
      }
    }

    // import() dinâmico: o Phaser não pesa na tela inicial.
    async function open() {
      const [{ startGame }, { testModule }] = await Promise.all([
        import('../../game/adapters/gameAdapter'),
        import('../../game/modules/test'),
      ]);
      // Saiu da tela durante o carregamento (ou montagem dupla do StrictMode).
      if (cancelled) return;
      handle = startGame(areaRef.current!, testModule, handleEvent);
    }

    open().catch((error: unknown) => {
      console.error(error);
      if (!cancelled) setLoadState('failed');
    });

    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, []);

  return (
    <main className="game-screen">
      <header className="game-bar">
        <button type="button" onClick={onExit}>
          Voltar
        </button>
        <p role="status">Estrelas: {stars}</p>
        {loadState === 'loading' && <p>Carregando…</p>}
        {loadState === 'failed' && (
          // Depois de um deploy, o arquivo antigo pode não existir mais: só
          // recarregar resolve. A recarga acontece apenas pelo toque.
          <div role="alert" className="game-error">
            <p>Não foi possível abrir o jogo.</p>
            <button type="button" onClick={() => location.reload()}>
              Recarregar
            </button>
          </div>
        )}
      </header>
      <div className="game-area" ref={areaRef} />
    </main>
  );
}
