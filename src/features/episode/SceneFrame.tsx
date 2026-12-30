/**
 * A tela de uma cena: o desenho cobre tudo, os botões flutuam sobre céu e chão
 * e o texto narrado fica guardado até alguém pedir para ler.
 */
import { useId, useState, type ReactNode } from 'react';
import type { NarrationLine, StoryId } from '../../content/episode';
import { BackIcon, TextIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { useBackLevel } from '../../ui/useBackLevel';
import { EpisodeBar, Lines, SilentHint } from './parts';
import { SoundToggle } from './SoundToggle';
import type { Narration } from './useNarration';
import { useFitText } from './useFitText';

/**
 * Sem voz (desligada ou com defeito) ou sem desenho, o texto aparece sozinho.
 * O botão manda mais que isso, e só o que ele abriu entra no histórico: o voltar
 * do aparelho fecha o texto antes de sair da cena.
 */
function useReading(alone: boolean) {
  const [chosen, setChosen] = useState<boolean>();
  useBackLevel(3, chosen ? () => setChosen(false) : undefined);
  const open = chosen ?? alone;
  return { open, toggle: () => setChosen(!open) };
}

export function SceneFrame({
  story,
  title,
  onMap,
  narration,
  onRepeat,
  failed,
  reference,
  lines,
  hint,
  stage,
  children,
}: {
  story: StoryId;
  title: string;
  onMap: () => void;
  narration: Narration;
  onRepeat: () => void;
  /** O desenho não abriu. */
  failed: boolean;
  reference: string;
  lines: NarrationLine[];
  /** O que fazer na cena, escrito para o adulto. */
  hint?: string;
  stage: ReactNode;
  /** Os botões da cena. */
  children: ReactNode;
}) {
  const textId = useId();
  const reading = useReading(
    failed || !narration.enabled || narration.unavailable,
  );
  const panelRef = useFitText<HTMLElement>(
    `${lines.map((l) => l.id)}${hint}${reading.open}`,
  );

  return (
    <div
      className="noe-body"
      data-reading={reading.open || undefined}
      data-failed={failed || undefined}
    >
      <EpisodeBar
        story={story}
        title={title}
        start={
          <>
            <IconButton label="Mapa" onClick={onMap}>
              <BackIcon />
            </IconButton>
            <IconButton
              label="Ler o texto"
              aria-expanded={reading.open}
              aria-controls={textId}
              onClick={reading.toggle}
            >
              <TextIcon />
            </IconButton>
          </>
        }
        end={<SoundToggle pair {...narration} onRepeat={onRepeat} />}
      />
      {stage}
      <section
        className="noe-panel"
        id={textId}
        ref={panelRef}
        hidden={!reading.open}
      >
        <p className="noe-reference">{reference}</p>
        <Lines lines={lines} />
        {hint && <p className="noe-hint">{hint}</p>}
        <SilentHint show={narration.unavailable} />
      </section>
      <div className="noe-footer">{children}</div>
    </div>
  );
}
