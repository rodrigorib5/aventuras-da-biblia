import { useEffect, useRef, useState, type RefObject } from 'react';
import type { NoeScene } from '../../content/noe';
import type { GameHandle } from '../../game/adapters/gameAdapter';
import type { GameCommand, GameEvent } from '../../game/gameEvents';

interface NoeStageProps {
  scene: NoeScene;
  onTap: (id: string) => void;
  onDoorClosed?: () => void;
  /** A cena já aceita pedidos (os botões só aparecem depois). */
  onReady: () => void;
  /** Recebe a função que manda pedidos à cena, quando ela está pronta. */
  sendRef?: RefObject<((command: GameCommand) => void) | null>;
}

/** O desenho de uma cena. Quem usa troca de cena mudando a `key`. */
export function NoeStage({
  scene,
  onTap,
  onDoorClosed,
  onReady,
  sendRef,
}: NoeStageProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef(onTap);
  const doorRef = useRef(onDoorClosed);
  const readyRef = useRef(onReady);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );

  useEffect(() => {
    tapRef.current = onTap;
    doorRef.current = onDoorClosed;
  }, [onTap, onDoorClosed]);

  useEffect(() => {
    let cancelled = false;
    let handle: GameHandle | undefined;

    function handleEvent(event: GameEvent) {
      if (event.type === 'SCENE_READY') {
        if (sendRef) sendRef.current = handle?.send ?? null;
        setLoadState('ready');
        readyRef.current();
      }
      if (event.type === 'DOOR_CLOSED') doorRef.current?.();
      if (event.type === 'SCENE_FAILED') setLoadState('failed');
      if (event.type === 'HOTSPOT_TAPPED') tapRef.current(event.id);
    }

    async function open() {
      const [{ startGame }, { noeModule }] = await Promise.all([
        import('../../game/adapters/gameAdapter'),
        import('../../game/modules/noe'),
      ]);
      if (cancelled) return;
      handle = startGame(areaRef.current!, noeModule(scene.id), handleEvent);
      // A cena pode ficar pronta antes de startGame devolver o handle.
      if (sendRef) sendRef.current = handle.send;
    }

    open().catch((error: unknown) => {
      console.error(error);
      if (!cancelled) setLoadState('failed');
    });

    return () => {
      cancelled = true;
      if (sendRef) sendRef.current = null;
      handle?.destroy();
    };
  }, [scene.id, sendRef]);

  return (
    <div className="noe-stage" data-state={loadState}>
      <div className="noe-frame">
        <div
          className="noe-canvas"
          ref={areaRef}
          role="img"
          aria-label={scene.picture}
        />
        {loadState === 'loading' && (
          <p className="noe-load loading">Carregando…</p>
        )}
        {loadState === 'failed' && (
          <div role="alert" className="noe-load">
            <p>Não foi possível abrir o desenho.</p>
            <button type="button" onClick={() => location.reload()}>
              Recarregar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
