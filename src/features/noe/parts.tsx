import type { NarrationLine, NoeScene } from '../../content/noe';

export interface SceneViewProps {
  scene: NoeScene;
  position: string;
  /** Volta ao mapa sem concluir. */
  onMap: () => void;
  onFinish: () => void;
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
  onMap,
  onFinish,
}: { complete: boolean } & Pick<SceneViewProps, 'onMap' | 'onFinish'>) {
  return (
    <nav className="noe-nav">
      <button type="button" onClick={onMap}>
        ◀ Mapa
      </button>
      <button
        type="button"
        className={complete ? 'noe-next' : undefined}
        // aria-disabled: continua alcançável pelo teclado.
        aria-disabled={!complete}
        onClick={complete ? onFinish : undefined}
      >
        Concluir fase ✓
      </button>
    </nav>
  );
}
