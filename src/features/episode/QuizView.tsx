import { useEffect, useState } from 'react';
import {
  almostLine,
  cueLine,
  showLine,
  type Episode,
  type QuizQuestion,
} from '../../content/episode';
import { Art } from '../../ui/Art';
import { CheckIcon } from '../../ui/icons';
import { ActivityFrame } from './ActivityFrame';
import { ContinueButton } from './parts';
import { handDue } from './handDue';
import { answer, revealed, solved, START } from './quizLogic';
import { useNarration } from './useNarration';

const said = (episode: Episode, q: QuizQuestion) => [
  episode.promptLine(q),
  ...q.options.map(episode.optionLine),
];

export function QuizView({
  episode,
  questions,
  sober,
  onDone,
}: {
  episode: Episode;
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
  const { play, stop, current } = narration;
  const { rightLine, optionLine } = episode;
  const q = questions[index];
  const done = solved(q, state);
  const show = revealed(q, state);

  useEffect(() => {
    play(said(episode, q));
  }, [episode, q, play]);

  const replay = () =>
    play(done ? [rightLine(q), cueLine] : show ? [showLine] : said(episode, q));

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
    <ActivityFrame
      story={episode.id}
      title="Desafio"
      onMap={onDone}
      narration={narration}
      onRepeat={replay}
      steps={
        <div
          className="quiz-steps"
          role="img"
          aria-label={`Pergunta ${index + 1} de ${questions.length}`}
        >
          {questions.map((item, i) => (
            <span key={item.id} data-on={i <= index} />
          ))}
        </div>
      }
      heading={q.prompt}
      feedback={feedback && message[feedback]}
      kind={feedback}
      reference={q.reference}
      // Com a resposta à mostra, dá para seguir sem acertar.
      footer={
        (done || show) && (
          <ContinueButton hand={done && handDue(current)} onClick={proceed} />
        )
      }
      party={done && !sober}
    >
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
    </ActivityFrame>
  );
}
