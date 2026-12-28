import { useEffect, useRef, useState } from 'react';
import type { NoeScene } from '../../content/noe';
import type { GameHandle } from '../../game/adapters/gameAdapter';
import type { GameEvent } from '../../game/gameEvents';

interface NoeStageProps {
  scene: NoeScene;
  onTap: (id: string) => void;
}

/** O desenho de uma cena. Quem usa troca de cena mudando a `key`. */
export function NoeStage({ scene, onTap }: NoeStageProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef(onTap);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );

  useEffect(() => {
    tapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    let cancelled = false;
    let handle: GameHandle | undefined;

    function handleEvent(event: GameEvent) {
      if (event.type === 'SCENE_READY') setLoadState('ready');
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
    }

    open().catch((error: unknown) => {
      console.error(error);
      if (!cancelled) setLoadState('failed');
    });

    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, [scene.id]);

  return (
    <div className="noe-stage" data-state={loadState}>
      <div
        className="noe-canvas"
        ref={areaRef}
        role="img"
        aria-label={scene.picture}
      />
      {loadState === 'loading' && <p className="noe-load">Carregando…</p>}
      {loadState === 'failed' && (
        <div role="alert" className="noe-load">
          <p>Não foi possível abrir o desenho.</p>
          <button type="button" onClick={() => location.reload()}>
            Recarregar
          </button>
        </div>
      )}
    </div>
  );
}
