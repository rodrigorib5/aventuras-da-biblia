/** Achar os pares; as cartas vêm da história. */
import { useEffect, useState } from 'react';
import {
  almostLine,
  cueLine,
  showLine,
  type Episode,
  type Game,
  type Gift,
} from '../../content/episode';
import { Art } from '../../ui/Art';
import { CheckIcon } from '../../ui/icons';
import { ActivityFrame } from './ActivityFrame';
import { playAnimalSound } from './animalSounds';
import { handDue } from './handDue';
import {
  close,
  deal,
  finished,
  flip,
  hinted,
  type MemoryResult,
} from './memoryLogic';
import { ContinueButton, TapHand } from './parts';
import { useNarration } from './useNarration';

/** Quanto duas cartas diferentes ficam à vista. */
const SHOWN_MS = 1500;

export function MemoryView({
  episode,
  game,
  gift,
  onComplete,
  onDone,
  onMap,
}: {
  episode: Episode;
  game: Game;
  /** O presente que os pares abririam agora, se ainda não foi ganho. */
  gift?: Gift;
  /** O último par foi achado: é a hora de registrar. */
  onComplete: () => void;
  /** Segue para o desafio. */
  onDone: () => void;
  onMap: () => void;
}) {
  const { gameIntro, gameRight, gameDone, cards } = episode;
  const byId = (id: string) => cards.find((card) => card.id === id)!;
  const [state, setState] = useState(() =>
    deal(
      cards.map((card) => card.id),
      Math.random,
    ),
  );
  const [feedback, setFeedback] = useState<MemoryResult | 'hint'>();
  // Registrar muda o que seria novo: vale o presente de quando a tela abriu.
  const [prize] = useState(gift);
  const narration = useNarration();
  const { play, stop, current } = narration;
  const done = finished(state);
  const shown = hinted(state);
  const mismatch = state.open.length === 2;
  // Antes do primeiro toque, a mão mostra onde tocar.
  const pointing = feedback === undefined && handDue(current);

  useEffect(() => {
    play([gameIntro(game)]);
  }, [game, gameIntro, play]);

  useEffect(() => {
    if (!mismatch) return;
    const timer = setTimeout(() => setState(close), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [mismatch, state]);

  const ending = [gameDone(game), ...(prize ? [prize.line] : []), cueLine];
  const replay = () =>
    play(done ? ending : shown === undefined ? [gameIntro(game)] : [showLine]);

  function tap(index: number) {
    const outcome = flip(state, index);
    if (outcome.result === 'ignored') return;
    setState(outcome.state);
    const card = byId(state.cards[index]);
    const name = card.line;
    const hint =
      outcome.result === 'first' && hinted(outcome.state) !== undefined;
    setFeedback(hint ? 'hint' : outcome.result);
    if (outcome.result === 'pair' || outcome.result === 'done') {
      if (card.sound) playAnimalSound(card.sound);
    }
    if (outcome.result === 'done') {
      onComplete();
      play(ending);
    } else if (outcome.result === 'pair') play([name, gameRight(game)]);
    else if (outcome.result === 'again') play([name, almostLine]);
    else play(hint ? [name, showLine] : [name]);
  }

  const message: Partial<Record<NonNullable<typeof feedback>, string>> = {
    pair: game.right,
    again: almostLine.text,
    hint: showLine.text,
    done: prize?.line.text,
  };

  return (
    <ActivityFrame
      story={episode.id}
      title="Achar os pares"
      onMap={onMap}
      narration={narration}
      onRepeat={replay}
      heading={done ? game.done : game.instruction}
      feedback={feedback && message[feedback]}
      kind={feedback}
      reference={game.reference}
      party={done}
      footer={
        done && (
          <>
            {prize && (
              <div className="memory-gift" aria-hidden="true">
                <Art name={episode.look.gifts[prize.id]} />
                <Art className="puzzle-ribbon" name="presente" />
              </div>
            )}
            <ContinueButton
              hand={handDue(current)}
              onClick={() => {
                stop();
                onDone();
              }}
            />
          </>
        )
      }
    >
      <div className="memory">
        <div className="memory-board" role="group" aria-label="Cartas">
          {state.cards.map((card, index) => {
            const found = state.found.includes(card);
            const up = found || state.open.includes(index);
            return (
              <button
                key={index}
                type="button"
                className="memory-card"
                data-open={up}
                data-found={found}
                data-show={shown === index}
                aria-label={
                  up
                    ? `Carta ${index + 1}: ${byId(card).line.text}`
                    : `Carta ${index + 1}, fechada`
                }
                onClick={() => tap(index)}
              >
                {/* A key troca o conteúdo, e só ele se anima: o botão fica. */}
                <span key={String(up)} className="memory-face">
                  {up ? (
                    <Art name={byId(card).art} />
                  ) : (
                    <span aria-hidden="true">★</span>
                  )}
                </span>
                {pointing && index === 0 && <TapHand />}
                {found && (
                  <span className="puzzle-mark" aria-hidden="true">
                    <CheckIcon />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </ActivityFrame>
  );
}
