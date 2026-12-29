import { SoundIcon, StopIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';

export interface SoundProps {
  playing: boolean;
  onRepeat: () => void;
  onStop: () => void;
}

/** Um só botão: toca a fala de novo ou para a que está tocando. */
export function SoundToggle({ playing, onRepeat, onStop }: SoundProps) {
  return (
    <IconButton
      label={playing ? 'Parar' : 'Ouvir de novo'}
      className="icon-button button-sound"
      onClick={playing ? onStop : onRepeat}
    >
      {playing ? <StopIcon /> : <SoundIcon />}
    </IconButton>
  );
}
