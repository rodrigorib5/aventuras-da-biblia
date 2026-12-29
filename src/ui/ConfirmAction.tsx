import { useEffect, useRef, useState } from 'react';

interface ConfirmActionProps {
  label: string;
  /** Nome acessível do primeiro botão, como "Remover Ana". */
  name?: string;
  question: string;
  confirmLabel: string;
  /** false: o aparelho não confirmou. */
  onConfirm: () => void | Promise<boolean>;
}

/** Um botão que apaga alguma coisa: o primeiro toque só pergunta. */
export function ConfirmAction({
  label,
  name,
  question,
  confirmLabel,
  onConfirm,
}: ConfirmActionProps) {
  const [step, setStep] = useState<'idle' | 'asking' | 'working' | 'failed'>(
    'idle',
  );
  const cancel = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  // O foco começa na escolha segura; o botão desabilitado o perde.
  useEffect(() => {
    if (step === 'asking' || step === 'failed') cancel.current?.focus();
  }, [step]);

  async function confirm() {
    setStep('working');
    setStep((await onConfirm()) === false ? 'failed' : 'idle');
  }

  if (step === 'idle') {
    return (
      <button
        type="button"
        className="button-danger"
        aria-label={name}
        ref={(element) => {
          if (element && returnFocus.current) {
            returnFocus.current = false;
            element.focus();
          }
        }}
        onClick={() => setStep('asking')}
      >
        {label}
      </button>
    );
  }

  const working = step === 'working';

  return (
    <div className="confirm">
      <p>{question}</p>
      {step === 'failed' && (
        <p role="alert" className="field-error">
          O aparelho não confirmou. Feche o app, abra de novo e confira.
        </p>
      )}
      <button
        type="button"
        className="button-danger"
        disabled={working}
        onClick={() => void confirm()}
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        ref={cancel}
        disabled={working}
        onClick={() => {
          returnFocus.current = true;
          setStep('idle');
        }}
      >
        Cancelar
      </button>
    </div>
  );
}
