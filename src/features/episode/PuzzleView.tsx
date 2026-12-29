/** Montar o desenho da arca: tocar no lugar de cada peça. */
import { useEffect, useState } from 'react';
import {
  cueLine,
  gameDone,
  gameIntro,
  gameRight,
  type Gift,
  type NoeGame,
} from '../../content/noe';
import { almostLine, showLine } from '../../content/noe-quiz';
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
function Part({ slot }: { slot: number }) {
  const x = (slot % 3) * CELL;
  const y = Math.floor(slot / 3) * CELL;
  return (
    <svg viewBox={`${x} ${y} ${CELL} ${CELL}`} aria-hidden="true">
      <rect width="300" height="200" fill="#b9e8ff" />
      <rect y="150" width="300" height="50" fill="#7ed15a" />
      <Sprite name="sol" x={45} y={48} size={72} />
      <Sprite name="pinheiro" x={258} y={60} size={92} />
      <Sprite name="arca" x={150} y={100} size={166} />
      <Sprite name="noe" x={44} y={150} size={88} />
      <Sprite name="flor" x={262} y={156} size={64} />
    </svg>
  );
}

export function PuzzleView({
  game,
  gift,
  onComplete,
  onDone,
  onMap,
}: {
  game: NoeGame;
  /** O presente que a montagem abriria agora, se ainda não foi ganho. */
  gift?: Gift;
  /** A sexta peça entrou: é a hora de registrar. */
  onComplete: () => void;
  /** Segue para o desafio. */
  onDone: () => void;
  onMap: () => void;
}) {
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
  }, [game, play]);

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
      title="Montar a arca"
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
                  <Part slot={slot} />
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
              <Part slot={PIECES[state.placed]} />
            </div>
          )}
          {done && prize && (
            <div className="puzzle-side puzzle-gift" aria-hidden="true">
              <Art name="arca" />
              <Art className="puzzle-ribbon" name="presente" />
            </div>
          )}
        </div>
      </div>
    </ActivityFrame>
  );
}
