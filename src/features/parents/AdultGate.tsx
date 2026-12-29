import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { isRight, makeQuestion } from './adultQuestion';

const HOLD_MS = 3_000;

const HOLD_KEYS = ['Enter', ' '];

const focusOnMount = (element: HTMLElement | null) => element?.focus();

/**
 * Só monta os filhos depois de segurar o botão e responder à conta. Nada é
 * lembrado nem gravado: desmontou, fechou.
 */
export function AdultGate({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<'hold' | 'question' | 'open'>('hold');

  if (step === 'open') {
    // O foco continua daqui para o teclado e o leitor de tela.
    return (
      <div className="adult-content" tabIndex={-1} ref={focusOnMount}>
        {children}
      </div>
    );
  }

  return (
    <section className="adult-gate">
      <h2>Só para adultos</h2>
      {step === 'hold' ? (
        <HoldStep onHeld={() => setStep('question')} />
      ) : (
        <QuestionStep onRight={() => setStep('open')} />
      )}
      <p className="adult-note">
        É uma proteção simples, para a criança não entrar sem querer. Não é uma
        senha.
      </p>
    </section>
  );
}

function HoldStep({ onHeld }: { onHeld: () => void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  // O temporizador decide; a barra é só o retorno visual.
  function start() {
    clearTimeout(timer.current);
    setHolding(true);
    timer.current = setTimeout(onHeld, HOLD_MS);
  }

  function cancel() {
    clearTimeout(timer.current);
    setHolding(false);
  }

  function keyDown(event: KeyboardEvent) {
    if (!HOLD_KEYS.includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) start();
  }

  return (
    <>
      <p>Segure o botão até a barra encher e responda à conta.</p>
      <button
        type="button"
        className="adult-hold button-primary"
        data-holding={holding}
        onPointerDown={(event) => {
          if (event.button === 0) start();
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        // Com o mouse, soltar fora do botão não chega aqui.
        onPointerLeave={cancel}
        onBlur={cancel}
        onKeyDown={keyDown}
        onKeyUp={(event) => {
          if (HOLD_KEYS.includes(event.key)) cancel();
        }}
        // Sem isto, o toque longo no Android abre o menu.
        onContextMenu={(event) => event.preventDefault()}
      >
        Segure por 3 segundos
        <span className="adult-bar" aria-hidden="true" />
      </button>
    </>
  );
}

function QuestionStep({ onRight }: { onRight: () => void }) {
  const [question, setQuestion] = useState(() => makeQuestion());
  const [typed, setTyped] = useState('');
  const [misses, setMisses] = useState(0);
  const field = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    // Vazio não conta: a tecla que abriu a conta pode ainda estar segurada.
    if (!typed) return;
    if (isRight(question, typed)) return onRight();

    let next = makeQuestion();
    while (next.text === question.text) next = makeQuestion();
    setQuestion(next);
    setTyped('');
    setMisses(misses + 1);
    field.current?.focus();
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="adult-answer">{question.text}</label>
      <input
        id="adult-answer"
        ref={field}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        autoFocus
        value={typed}
        onChange={(event) => setTyped(event.target.value.replace(/\D/g, ''))}
      />
      {misses > 0 && (
        // A key faz o leitor de tela repetir o aviso a cada erro.
        <p key={misses} role="alert" className="field-error">
          Resposta errada. Tente esta outra conta.
        </p>
      )}
      <button type="submit" className="button-primary">
        Entrar
      </button>
    </form>
  );
}
