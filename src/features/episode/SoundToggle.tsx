import { PauseIcon, PlayIcon, SoundIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import type { Narration } from './useNarration';

export type SoundProps = Pick<
  Narration,
  'playing' | 'paused' | 'enabled' | 'pause' | 'resume'
> & { onRepeat: () => void };

/**
 * Os botões da narração. `pair`: "Ouvir de novo" fica fixo à direita e, com
 * algo em andamento, "Pausar" ou "Tocar" aparece ao lado. Sem ele, um só botão
 * alterna entre os três; `text` o desenha com o nome escrito.
 */
export function SoundToggle({
  playing,
  paused,
  enabled,
  pause,
  resume,
  onRepeat,
  pair,
  text,
}: SoundProps & { pair?: boolean; text?: boolean }) {
  // Com a narração desligada não há o que ouvir.
  if (!enabled) return null;

  const repeat = { label: 'Ouvir de novo', Icon: SoundIcon, act: onRepeat };
  const toggle = !playing
    ? undefined
    : paused
      ? { label: 'Tocar', Icon: PlayIcon, act: resume }
      : { label: 'Pausar', Icon: PauseIcon, act: pause };
  const shown = pair ? [toggle, repeat] : [toggle ?? repeat];

  return shown.map((button, i) => {
    if (!button) return null;
    const { label, Icon, act } = button;
    // A key pela posição: trocar "Pausar" por "Tocar" não tira o foco.
    return text ? (
      <button key={i} type="button" onClick={act}>
        <Icon />
        {label}
      </button>
    ) : (
      <IconButton
        key={i}
        label={label}
        className="icon-button button-sound"
        onClick={act}
      >
        <Icon />
      </IconButton>
    );
  });
}
