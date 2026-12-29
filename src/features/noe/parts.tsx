import type { ComponentProps } from 'react';
import type { NarrationLine, NoeScene } from '../../content/noe';
import { isApproved, noeReview } from '../../content/noe-review';
import { BackIcon, CheckIcon } from '../../ui/icons';
import { IconButton, TopBar } from '../../ui/TopBar';
import { SoundToggle, type SoundProps } from './SoundToggle';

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

/** A barra das telas do episódio, com o aviso até um revisor humano aprovar. */
export function EpisodeBar(props: Omit<ComponentProps<typeof TopBar>, 'note'>) {
  const note = isApproved(noeReview)
    ? undefined
    : 'Rascunho – aguardando revisão bíblica';
  return <TopBar {...props} note={note} />;
}

/** A barra de uma cena: volta ao mapa, pausa e repete a narração. */
export function SceneHeader({
  title,
  onMap,
  ...sound
}: { title: string; onMap: () => void } & SoundProps) {
  return (
    <EpisodeBar
      title={title}
      start={
        <IconButton label="Mapa" onClick={onMap}>
          <BackIcon />
        </IconButton>
      }
      end={<SoundToggle pair {...sound} />}
    />
  );
}

export function SilentHint({ show }: { show: boolean }) {
  return show ? (
    <p className="noe-hint">
      Não foi possível tocar a narração. Um adulto pode ler o texto.
    </p>
  ) : null;
}

export function Nav({
  complete,
  onFinish,
}: { complete: boolean } & Pick<SceneViewProps, 'onFinish'>) {
  return (
    <nav className="noe-nav">
      <button
        type="button"
        className={complete ? 'button-primary' : undefined}
        // aria-disabled: continua alcançável pelo teclado.
        aria-disabled={!complete}
        onClick={complete ? onFinish : undefined}
      >
        <CheckIcon />
        Concluir fase
      </button>
    </nav>
  );
}
