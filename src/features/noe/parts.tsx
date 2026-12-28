import type { NarrationLine, NoeScene } from '../../content/noe';

export interface SceneViewProps {
  scene: NoeScene;
  position: string;
  onExit: () => void;
  onBack?: () => void;
  onNext?: () => void;
  onRestart: () => void;
}

/** O texto narrado. As falas encenadas vêm sempre marcadas, sem aspas. */
export function Lines({ lines }: { lines: NarrationLine[] }) {
  return (
    <div className="noe-text" aria-live="polite">
      {lines.map((line) =>
        line.kind === 'dramatization' ? (
          <p key={line.id} className="noe-drama">
            <strong>Encenação · Noé:</strong> {line.text}
          </p>
        ) : (
          <p key={line.id}>{line.text}</p>
        ),
      )}
    </div>
  );
}

export function Audio({
  unavailable,
  onRepeat,
  onStop,
}: {
  unavailable: boolean;
  onRepeat: () => void;
  onStop: () => void;
}) {
  return (
    <>
      {unavailable && (
        <p className="noe-hint">
          Não foi possível tocar a narração. Um adulto pode ler o texto.
        </p>
      )}
      <div className="noe-audio">
        <button type="button" onClick={onRepeat}>
          ♪ Ouvir de novo
        </button>
        <button type="button" className="small-button" onClick={onStop}>
          Parar
        </button>
      </div>
    </>
  );
}

export function Nav({
  complete,
  onExit,
  onBack,
  onNext,
  onRestart,
}: { complete: boolean } & Pick<
  SceneViewProps,
  'onExit' | 'onBack' | 'onNext' | 'onRestart'
>) {
  return (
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
  );
}
