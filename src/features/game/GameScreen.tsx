import { useEffect, useRef, useState } from 'react';
import type { GameHandle } from '../../game/adapters/gameAdapter';
import type { GameEvent } from '../../game/gameEvents';

export function GameScreen({ onExit }: { onExit: () => void }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [stars, setStars] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let handle: GameHandle | undefined;

    function handleEvent(event: GameEvent) {
      if (event.type === 'SCENE_READY') setReady(true);
      else setStars(event.total);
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

    void open();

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
        {!ready && <p>Carregando…</p>}
      </header>
      <div className="game-area" ref={areaRef} />
    </main>
  );
}
