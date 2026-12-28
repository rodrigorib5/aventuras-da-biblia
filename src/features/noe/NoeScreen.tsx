import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { introLines, noeStory, tapLines } from '../../content/noe';
import { NoeStage } from './NoeStage';
import { useNarration } from './useNarration';
import { MapView } from './MapView';
import { Audio, Lines, Nav, type SceneViewProps } from './parts';

export function NoeScreen({ onExit }: { onExit: () => void }) {
  const [index, setIndex] = useState(0);
  const scene = noeStory.scenes[index];
  const last = index === noeStory.scenes.length - 1;

  const View = scene.map ? MapView : SceneView;

  return (
    <main className="noe-screen">
      <p className="draft-banner">Rascunho – aguardando revisão bíblica</p>
      {/* A key zera o progresso e o desenho a cada troca de cena. */}
      <View
        key={scene.id}
        scene={scene}
        position={`${index + 1} de ${noeStory.scenes.length}`}
        onExit={onExit}
        onBack={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={last ? undefined : () => setIndex(index + 1)}
        onRestart={() => setIndex(0)}
      />
    </main>
  );
}

function SceneView({
  scene,
  position,
  onExit,
  onBack,
  onNext,
  onRestart,
}: SceneViewProps) {
  const [found, setFound] = useState<string[]>([]);
  const foundRef = useRef<string[]>([]);
  const { play, stop, unavailable } = useNarration();
  const { activity } = scene;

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
      <NoeStage scene={scene} onTap={tap} />
      <section className="noe-panel">
        <h1>{scene.title}</h1>
        <p className="noe-reference">
          {scene.reference} · cena {position}
        </p>
        <Lines lines={lines} />
        {activity && found.length > 0 && !complete && (
          <p className="noe-hint">{activity.instruction}</p>
        )}
        {activity && (
          <p
            className="noe-progress"
            aria-label={`${found.length} de ${activity.hotspots.length}`}
          >
            {activity.hotspots.map((spot, i) => (
              <span key={spot.id} aria-hidden="true">
                {i < found.length ? '★' : '☆'}
              </span>
            ))}
          </p>
        )}
        <Audio
          unavailable={unavailable}
          onRepeat={() => play(lines)}
          onStop={stop}
        />
        {!onNext && (
          <details className="noe-parents">
            <summary>Para o adulto</summary>
            <p>
              {noeStory.biblicalReferences.join(', ')} ·{' '}
              {noeStory.theologicalTheme}
            </p>
            {noeStory.parentNotes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </details>
        )}
      </section>
      <Nav
        complete={complete}
        onExit={onExit}
        onBack={onBack}
        onNext={onNext}
        onRestart={onRestart}
      />
    </div>
  );
}
