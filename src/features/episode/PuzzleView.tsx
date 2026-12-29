/** Montar o desenho da história: tocar no lugar de cada peça. */
import { useEffect, useState } from 'react';
import {
  almostLine,
  cueLine,
  showLine,
  type Episode,
  type Game,
  type Gift,
  type PuzzlePicture,
} from '../../content/episode';
import { Art } from '../../ui/Art';
import { CheckIcon } from '../../ui/icons';
import { ActivityFrame } from './ActivityFrame';
import { handDue } from './handDue';
import { Sprite } from './mapArt';
import { ContinueButton, TapHand } from './parts';
import {
  filled,
  PIECES,
  place,
  revealedSlot,
  START,
  type PuzzleResult,
} from './puzzleLogic';
import { useNarration } from './useNarration';

const CELL = 100;
const SLOTS = [0, 1, 2, 3, 4, 5];

/**
 * A parte de um lugar no desenho de 3 x 2. Cada parte tem um elemento próprio:
 * ninguém depende de cor.
 */
function Part({ slot, picture }: { slot: number; picture: PuzzlePicture }) {
  const x = (slot % 3) * CELL;
  const y = Math.floor(slot / 3) * CELL;
  return (
    <svg viewBox={`${x} ${y} ${CELL} ${CELL}`} aria-hidden="true">
      <rect width="300" height="200" fill="#b9e8ff" />
      <rect
        y={picture.horizon}
        width="300"
        height={200 - picture.horizon}
        fill={picture.ground}
      />
      {picture.sprites.map(([name, px, py, size]) => (
        <Sprite key={name} name={name} x={px} y={py} size={size} />
      ))}
    </svg>
  );
}

export function PuzzleView({
  episode,
  game,
  gift,
  onComplete,
  onDone,
  onMap,
}: {
  episode: Episode;
  game: Game;
  /** O presente que a montagem abriria agora, se ainda não foi ganho. */
  gift?: Gift;
  /** A sexta peça entrou: é a hora de registrar. */
  onComplete: () => void;
  /** Segue para o desafio. */
  onDone: () => void;
  onMap: () => void;
}) {
  const { gameIntro, gameRight, gameDone } = episode;
  const picture = episode.look.puzzle!;
  const [state, setState] = useState(START);
  const [feedback, setFeedback] = useState<PuzzleResult>();
  // Registrar muda o que seria novo: vale o presente de quando a tela abriu.
  const [prize] = useState(gift);
  const narration = useNarration();
  const { play, stop, current } = narration;
  const done = state.placed === PIECES.length;
  const shown = revealedSlot(state);
  // Antes do primeiro toque, a mão mostra o lugar da primeira peça.
  const pointing = feedback === undefined && handDue(current);

  useEffect(() => {
    play([gameIntro(game)]);
  }, [game, gameIntro, play]);

  const ending = [gameDone(game), ...(prize ? [prize.line] : []), cueLine];
  const replay = () =>
    play(done ? ending : shown === undefined ? [gameIntro(game)] : [showLine]);

  function tap(slot: number) {
    const outcome = place(state, slot);
    if (outcome.result === 'ignored') return;
    setState(outcome.state);
    setFeedback(outcome.result);
    if (outcome.result === 'done') {
      onComplete();
      play(ending);
    } else if (outcome.result === 'right') play([gameRight(game)]);
    else play([outcome.result === 'reveal' ? showLine : almostLine]);
  }

  const message = {
    right: game.right,
    again: almostLine.text,
    reveal: showLine.text,
    done: prize?.line.text,
    ignored: undefined,
  };

  return (
    <ActivityFrame
      story={episode.id}
      title={picture.title}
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
          <ContinueButton
            hand={handDue(current)}
            onClick={() => {
              stop();
              onDone();
            }}
          />
        )
      }
    >
      <div className="puzzle">
        <div className="puzzle-play">
          <div className="puzzle-board" role="group" aria-label="Quadro">
            {SLOTS.map((slot) => {
              const full = filled(state, slot);
              return (
                <button
                  key={slot}
                  type="button"
                  className="puzzle-slot"
                  data-filled={full}
                  data-show={shown === slot}
                  aria-label={`Linha ${Math.floor(slot / 3) + 1}, coluna ${(slot % 3) + 1}${full ? ', preenchido' : ''}`}
                  onClick={() => tap(slot)}
                >
                  <Part slot={slot} picture={picture} />
                  {pointing && slot === PIECES[0] && <TapHand />}
                  {full && !done && (
                    <span className="puzzle-mark" aria-hidden="true">
                      <CheckIcon />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {!done && (
            <div
              className="puzzle-side puzzle-piece"
              role="img"
              aria-label="Peça da vez"
            >
              <Part slot={PIECES[state.placed]} picture={picture} />
            </div>
          )}
          {done && prize && (
            <div className="puzzle-side puzzle-gift" aria-hidden="true">
              <Art name={episode.look.gifts[prize.id]} />
              <Art className="puzzle-ribbon" name="presente" />
            </div>
          )}
        </div>
      </div>
    </ActivityFrame>
  );
}
