/** O quadro comum dos desafios e das atividades: barra, cartão e rodapé. */
import type { ReactNode } from 'react';
import type { StoryId } from '../../content/episode';
import { BackIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { EpisodeBar, SilentHint } from './parts';
import { SoundToggle } from './SoundToggle';
import type { Narration } from './useNarration';

export function ActivityFrame({
  story,
  title,
  onMap,
  narration,
  onRepeat,
  steps,
  heading,
  children,
  feedback,
  kind,
  reference,
  footer,
  party,
}: {
  story: StoryId;
  title: string;
  onMap: () => void;
  narration: Narration;
  onRepeat: () => void;
  steps?: ReactNode;
  heading: string;
  children: ReactNode;
  feedback?: string;
  /** O tipo do retorno, para o estilo e os testes. */
  kind?: string;
  reference: string;
  footer?: ReactNode;
  /** Enfeite de festa. */
  party?: boolean;
}) {
  return (
    <>
      <EpisodeBar
        story={story}
        title={title}
        start={
          <IconButton label="Mapa" onClick={onMap}>
            <BackIcon />
          </IconButton>
        }
        end={<SoundToggle pair {...narration} onRepeat={onRepeat} />}
      />
      <div className="quiz">
        {steps}
        <section className="quiz-card">
          <h2>{heading}</h2>
          {children}
          <p className="quiz-feedback" role="status" data-kind={kind}>
            {feedback}
          </p>
          <p className="noe-reference">{reference}</p>
          <SilentHint show={narration.unavailable} />
        </section>
        <div className="quiz-footer">{footer}</div>
        {party && (
          <div className="level-confetti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i}>★</span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
