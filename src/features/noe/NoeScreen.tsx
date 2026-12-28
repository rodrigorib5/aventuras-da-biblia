import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  introLines,
  noeStory,
  tapLines,
  type NoeScene,
} from '../../content/noe';
import { NoeStage } from './NoeStage';
import { useNarration } from './useNarration';

export function NoeScreen({ onExit }: { onExit: () => void }) {
  const [index, setIndex] = useState(0);
  const scene = noeStory.scenes[index];
  const last = index === noeStory.scenes.length - 1;

  return (
    <main className="noe-screen">
      <p className="draft-banner">Rascunho – aguardando revisão bíblica</p>
      {/* A key zera o progresso e o desenho a cada troca de cena. */}
      <SceneView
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

interface SceneViewProps {
  scene: NoeScene;
  position: string;
  onExit: () => void;
  onBack?: () => void;
  onNext?: () => void;
  onRestart: () => void;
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
  const current = lines.map((line) => line.text).join(' ');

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
        <p className="noe-text" aria-live="polite">
          {current}
        </p>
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
        {unavailable && (
          <p className="noe-hint">
            Não foi possível tocar a narração. Um adulto pode ler o texto.
          </p>
        )}
        <div className="noe-audio">
          <button type="button" onClick={() => play(lines)}>
            ♪ Ouvir de novo
          </button>
          <button type="button" className="small-button" onClick={stop}>
            Parar
          </button>
        </div>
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
      <nav className="noe-nav">
        <button type="button" onClick={onExit}>
          Início
        </button>
        {onBack && (
          <button type="button" onClick={onBack}>
            ◀ Voltar
          </button>
        )}
        {onNext ? (
          <button
            type="button"
            className={complete ? 'noe-next' : undefined}
            onClick={onNext}
          >
            Próximo ▶
          </button>
        ) : (
          <button type="button" onClick={onRestart}>
            Ver de novo
          </button>
        )}
      </nav>
    </div>
  );
}
