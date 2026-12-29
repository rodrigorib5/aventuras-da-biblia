import { useEffect, useState } from 'react';
import { cueLine } from '../../content/noe';
import {
  almostLine,
  optionLine,
  promptLine,
  rightLine,
  showLine,
  type QuizQuestion,
} from '../../content/noe-quiz';
import { Art } from '../../ui/Art';
import { BackIcon, CheckIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { ContinueButton, EpisodeBar, SilentHint } from './parts';
import { handDue } from './handDue';
import { answer, revealed, solved, START } from './quizLogic';
import { SoundToggle } from './SoundToggle';
import { useNarration } from './useNarration';

const said = (q: QuizQuestion) => [promptLine(q), ...q.options.map(optionLine)];

export function QuizView({
  questions,
  sober,
  onDone,
}: {
  questions: QuizQuestion[];
  /** Nas partes sobre o juízo, o acerto não faz festa. */
  sober: boolean;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [state, setState] = useState(START);
  const [feedback, setFeedback] = useState<'again' | 'reveal' | 'right'>();
  const [wrong, setWrong] = useState<{ id: string; time: number }>();
  const narration = useNarration();
  const { play, stop, current, unavailable } = narration;
  const q = questions[index];
  const done = solved(q, state);
  const show = revealed(q, state);

  useEffect(() => {
    play(said(q));
  }, [q, play]);

  const replay = () =>
    play(done ? [rightLine(q), cueLine] : show ? [showLine] : said(q));

  function tap(id: string) {
    const outcome = answer(q, state, id);
    if (outcome.result === 'ignored') return;
    setState(outcome.state);
    const option = q.options.find((item) => item.id === id)!;
    if (outcome.result === 'right') {
      setFeedback('right');
      play([rightLine(q), cueLine]);
    } else if (outcome.result === 'next') {
      setFeedback(undefined);
      play([optionLine(option)]);
    } else {
      setFeedback(outcome.result);
      setWrong({ id, time: (wrong?.time ?? 0) + 1 });
      play([outcome.result === 'reveal' ? showLine : almostLine]);
    }
  }

  function proceed() {
    stop();
    if (index + 1 >= questions.length) return onDone();
    setIndex(index + 1);
    setState(START);
    setFeedback(undefined);
    setWrong(undefined);
  }

  const message = {
    right: q.right,
    again: almostLine.text,
    reveal: showLine.text,
  };

  return (
    <>
      <EpisodeBar
        title="Desafio"
        start={
          <IconButton label="Mapa" onClick={onDone}>
            <BackIcon />
          </IconButton>
        }
        end={<SoundToggle pair {...narration} onRepeat={replay} />}
      />
      <div className="quiz">
        <div
          className="quiz-steps"
          role="img"
          aria-label={`Pergunta ${index + 1} de ${questions.length}`}
        >
          {questions.map((item, i) => (
            <span key={item.id} data-on={i <= index} />
          ))}
        </div>
        <section className="quiz-card">
          <h2>{q.prompt}</h2>
          <div
            className={`quiz-options quiz-${q.backdrop}`}
            role="group"
            aria-label="Figuras para tocar"
          >
            {q.options.map((option) => {
              const order = q.answer.indexOf(option.id);
              const picked = order >= 0 && order < state.step;
              const shake = wrong?.id === option.id;
              return (
                <button
                  // A key nova recomeça a tremida a cada erro.
                  key={`${q.id}-${option.id}-${shake ? wrong.time : 0}`}
                  type="button"
                  className="quiz-option"
                  data-picked={picked}
                  data-show={show === option.id}
                  data-miss={shake && !done}
                  data-reading={current === optionLine(option).id}
                  aria-label={option.say}
                  aria-pressed={picked}
                  onClick={() => tap(option.id)}
                >
                  <Art name={option.art} />
                  {picked && (
                    <span className="quiz-mark" aria-hidden="true">
                      {q.answer.length > 1 ? order + 1 : <CheckIcon />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="quiz-feedback" role="status" data-kind={feedback}>
            {feedback && message[feedback]}
          </p>
          <p className="noe-reference">{q.reference}</p>
          <SilentHint show={unavailable} />
        </section>
        {/* Com a resposta à mostra, dá para seguir sem acertar. */}
        <div className="quiz-footer">
          {(done || show) && (
            <ContinueButton hand={done && handDue(current)} onClick={proceed} />
          )}
        </div>
        {done && !sober && (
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
