import { useEffect, useRef, useState, type RefObject } from 'react';
import type { DanielSceneId } from '../../content/daniel';
import type { DaviSceneId } from '../../content/davi';
import type { Scene, StoryId } from '../../content/episode';
import type { MoisesSceneId } from '../../content/moises';
import type { NoeSceneId } from '../../content/noe';
import type { GameHandle, GameModule } from '../../game/adapters/gameAdapter';
import type { GameCommand, GameEvent } from '../../game/gameEvents';

/** As cenas de cada história, baixadas quando uma delas abre. */
const MODULES: Record<StoryId, (scene: string) => Promise<GameModule>> = {
  noe: async (scene) =>
    (await import('../../game/modules/noe')).noeModule(scene as NoeSceneId),
  moises: async (scene) =>
    (await import('../../game/modules/moises')).moisesModule(
      scene as MoisesSceneId,
    ),
  davi: async (scene) =>
    (await import('../../game/modules/davi')).daviModule(scene as DaviSceneId),
  daniel: async (scene) =>
    (await import('../../game/modules/daniel')).danielModule(
      scene as DanielSceneId,
    ),
};

interface SceneStageProps {
  story: StoryId;
  scene: Scene;
  onTap: (id: string) => void;
  /** A última animação terminou (buscar pessoas). */
  onSceneEnd?: () => void;
  /** A cena já aceita pedidos (os botões só aparecem depois). */
  onReady: () => void;
  /** O desenho não abriu: a fase segue só com texto, voz e botões. */
  onFail: () => void;
  /** Recebe a função que manda pedidos à cena, quando ela está pronta. */
  sendRef?: RefObject<((command: GameCommand) => void) | null>;
}

/** O desenho de uma cena. Quem usa troca de cena mudando a `key`. */
export function SceneStage({
  story,
  scene,
  onTap,
  onSceneEnd,
  onReady,
  onFail,
  sendRef,
}: SceneStageProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  /** A parte da tela sem botão por cima, onde o desenho se enquadra. */
  const safeRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef(onTap);
  const endRef = useRef(onSceneEnd);
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );

  useEffect(() => {
    tapRef.current = onTap;
    endRef.current = onSceneEnd;
    failRef.current = onFail;
  }, [onTap, onSceneEnd, onFail]);

  useEffect(() => {
    let cancelled = false;
    let failed = false;
    let handle: GameHandle | undefined;

    // Com o desenho quebrado não há para quem mandar pedidos.
    function fail() {
      failed = true;
      if (sendRef) sendRef.current = null;
      setLoadState('failed');
      failRef.current();
    }

    function handleEvent(event: GameEvent) {
      if (event.type === 'SCENE_READY') {
        if (sendRef) sendRef.current = handle?.send ?? null;
        setLoadState('ready');
        readyRef.current();
      }
      if (event.type === 'SCENE_ENDED') endRef.current?.();
      if (event.type === 'SCENE_FAILED') fail();
      if (event.type === 'HOTSPOT_TAPPED') tapRef.current(event.id);
    }

    async function open() {
      const [{ startGame }, module] = await Promise.all([
        import('../../game/adapters/gameAdapter'),
        MODULES[story](scene.id),
      ]);
      if (cancelled) return;
      handle = startGame(
        canvasRef.current!,
        module,
        handleEvent,
        safeRef.current!,
      );
      // A cena pode ficar pronta, ou falhar, antes de startGame devolver o handle.
      if (sendRef && !failed) sendRef.current = handle.send;
    }

    open().catch((error: unknown) => {
      console.error(error);
      if (!cancelled) fail();
    });

    return () => {
      cancelled = true;
      if (sendRef) sendRef.current = null;
      handle?.destroy();
    };
  }, [story, scene.id, sendRef]);

  // O quadro não tem caixa: o canvas cobre a cena e a área livre é uma linha
  // dela (noe.css).
  return (
    <div className="noe-stage" data-state={loadState}>
      <div
        className="noe-canvas"
        ref={canvasRef}
        role="img"
        aria-label={scene.picture}
      />
      <div className="noe-safe" ref={safeRef}>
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
