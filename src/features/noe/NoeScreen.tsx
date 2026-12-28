import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { introLines, noeStory, tapLines } from '../../content/noe';
import { NoeStage } from './NoeStage';
import { useNarration } from './useNarration';
import { GatherView } from './GatherView';
import { LevelMap } from './LevelMap';
import type { GameCommand } from '../../game/gameEvents';
import {
  loadNoeProgress,
  saveNoeProgress,
} from '../../services/progressService';
import { useProfileStore } from '../../stores/profileStore';
import { Audio, Lines, Nav, type SceneViewProps } from './parts';

export function NoeScreen({ onExit }: { onExit: () => void }) {
  const storage = useProfileStore((state) => state.storage);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const [completed, setCompleted] = useState<number>();
  const [phase, setPhase] = useState<number>();
  // A fase que acabou de ser concluída: o mapa comemora e Noé anda dali.
  const [finished, setFinished] = useState<number>();

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    void loadNoeProgress(profileId).then((value) => {
      if (!cancelled) setCompleted(value);
    });
    return () => {
      cancelled = true;
    };
  }, [storage, profileId]);

  function save(value: number) {
    setCompleted(value);
    void saveNoeProgress(profileId, value);
  }

  const scene = phase === undefined ? undefined : noeStory.scenes[phase];
  const View = scene?.map ? GatherView : SceneView;

  return (
    <main className="noe-screen">
      <p className="draft-banner">Rascunho – aguardando revisão bíblica</p>
      {completed === undefined ? (
        <p className="noe-waiting">Carregando…</p>
      ) : scene ? (
        // A key zera o progresso e o desenho a cada fase.
        <View
          key={scene.id}
          scene={scene}
          position={`${phase! + 1} de ${noeStory.scenes.length}`}
          onMap={() => setPhase(undefined)}
          onFinish={() => {
            if (phase! + 1 > completed) save(phase! + 1);
            setFinished(phase);
            setPhase(undefined);
          }}
        />
      ) : (
        <LevelMap
          completed={completed}
          finished={finished}
          onExit={onExit}
          onPlay={(index) => {
            setFinished(undefined);
            setPhase(index);
          }}
          onRestart={() => {
            setFinished(undefined);
            save(0);
          }}
        />
      )}
    </main>
  );
}

function SceneView({ scene, position, onMap, onFinish }: SceneViewProps) {
  const [found, setFound] = useState<string[]>([]);
  const foundRef = useRef<string[]>([]);
  const { play, stop, unavailable } = useNarration();
  const { activity } = scene;
  const sendRef = useRef<((command: GameCommand) => void) | null>(null);

  const complete = !activity || found.length === activity.hotspots.length;
  const latest = activity?.hotspots.find((spot) => spot.id === found.at(-1));
  const lines = useMemo(
    () => (latest ? tapLines(scene, latest, complete) : introLines(scene)),
    [scene, latest, complete],
  );
  // Ao trocar de cena este componente sai, e useNarration para o áudio.
  useEffect(() => {
    play(introLines(scene));
  }, [scene, play]);

  const tap = useCallback(
    (id: string) => {
      const spot = activity?.hotspots.find((item) => item.id === id);
      if (!spot || foundRef.current.includes(id)) return;
      foundRef.current = [...foundRef.current, id];
      setFound(foundRef.current);
      const finished = foundRef.current.length === activity!.hotspots.length;
      play(tapLines(scene, spot, finished));
    },
    [scene, activity, play],
  );

  return (
    <div className="noe-body">
      <NoeStage scene={scene} onTap={tap} sendRef={sendRef} />
      <section className="noe-panel">
        <h1>{scene.title}</h1>
        <p className="noe-reference">
          {scene.reference} · cena {position}
        </p>
        <Lines lines={lines} />
        {activity && found.length > 0 && !complete && (
          <p className="noe-hint">{activity.instruction}</p>
        )}
        {activity && !complete && (
          <div className="noe-actions">
            <p>
              {found.length} de {activity.hotspots.length}
            </p>
            <button
              type="button"
              onClick={() => sendRef.current?.({ type: 'TAP_NEXT' })}
            >
              Ajudar
            </button>
          </div>
        )}
        <Audio
          unavailable={unavailable}
          onRepeat={() => play(lines)}
          onStop={stop}
        />
      </section>
      <Nav complete={complete} onMap={onMap} onFinish={onFinish} />
    </div>
  );
}
