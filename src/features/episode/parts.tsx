import type { ComponentProps } from 'react';
import type { NarrationLine, Scene, StoryId } from '../../content/episode';
import { moisesReview } from '../../content/moises-review';
import { isApproved, noeReview, type Review } from '../../content/noe-review';
import { Art } from '../../ui/Art';
import { BackIcon, CheckIcon, NextIcon } from '../../ui/icons';
import { IconButton, TopBar } from '../../ui/TopBar';
import { SoundToggle, type SoundProps } from './SoundToggle';

/** Só os registros: o texto das histórias não vem junto. */
const REVIEWS: Record<StoryId, Review> = {
  noe: noeReview,
  moises: moisesReview,
};

export interface SceneViewProps {
  story: StoryId;
  scene: Scene;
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
            <strong>Encenação · {line.speaker ?? 'Noé'}:</strong> {line.text}
          </p>
        ) : (
          <p key={line.id}>{line.text}</p>
        ),
      )}
    </div>
  );
}

/** A barra das telas do episódio, com o aviso até um revisor humano aprovar. */
export function EpisodeBar({
  story,
  ...props
}: { story: StoryId } & Omit<ComponentProps<typeof TopBar>, 'note'>) {
  const note = isApproved(REVIEWS[story])
    ? undefined
    : 'Rascunho – aguardando revisão bíblica';
  return <TopBar {...props} note={note} />;
}

/** A barra de uma cena: volta ao mapa, pausa e repete a narração. */
export function SceneHeader({
  story,
  title,
  onMap,
  ...sound
}: { story: StoryId; title: string; onMap: () => void } & SoundProps) {
  return (
    <EpisodeBar
      story={story}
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

/** A mãozinha. Só se vê: não recebe toques nem muda o nome de um botão. */
export function TapHand() {
  return (
    <span className="tap-hand" aria-hidden="true">
      <Art name="mao" />
    </span>
  );
}

/** O nome de um botão, com a mãozinha que aponta para ele. */
function Pointed({ hand, children }: { hand: boolean; children: string }) {
  return (
    <span className="tap-label">
      {children}
      {hand && <TapHand />}
    </span>
  );
}

export function ContinueButton({
  hand,
  ...props
}: { hand: boolean } & ComponentProps<'button'>) {
  return (
    <button type="button" className="button-primary" {...props}>
      <NextIcon />
      <Pointed hand={hand}>Continuar</Pointed>
    </button>
  );
}

export function Nav({
  complete,
  hand,
  onFinish,
}: { complete: boolean; hand: boolean } & Pick<SceneViewProps, 'onFinish'>) {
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
        <Pointed hand={complete && hand}>Concluir fase</Pointed>
      </button>
    </nav>
  );
}
