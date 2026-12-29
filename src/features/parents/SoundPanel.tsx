import { useState } from 'react';
import type { SoundSettings } from '../../services/soundService';
import { setSound, useSoundStore } from '../../stores/soundStore';

const SWITCHES: {
  key: keyof SoundSettings;
  label: string;
  states: [on: string, off: string];
  note?: string;
}[] = [
  { key: 'narration', label: 'Narração', states: ['Ligada', 'Desligada'] },
  { key: 'music', label: 'Música', states: ['Ligada', 'Desligada'] },
  {
    key: 'effects',
    label: 'Efeitos',
    states: ['Ligados', 'Desligados'],
    note: 'sons dos bichos',
  },
];

/** O que pode tocar neste aparelho. */
export function SoundPanel() {
  const settings = useSoundStore();
  const [failed, setFailed] = useState(false);

  return (
    <section>
      <h2>Sons</h2>
      {SWITCHES.map(({ key, label, states, note }) => {
        const on = settings[key];
        return (
          <button
            key={key}
            type="button"
            role="switch"
            aria-checked={on}
            className="sound-switch"
            onClick={async () => setFailed(!(await setSound({ [key]: !on })))}
          >
            <span>
              {label}
              {note && <small>{note}</small>}
            </span>
            {/* Para o leitor de tela, aria-checked já diz o estado. */}
            <span className="sound-state" aria-hidden="true">
              {states[on ? 0 : 1]}
            </span>
          </button>
        );
      })}
      {failed && (
        <p role="alert" className="field-error">
          Não foi possível guardar. Vale até fechar o app.
        </p>
      )}
    </section>
  );
}
