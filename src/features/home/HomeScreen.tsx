import { askToInstall, useInstallStore } from '../../stores/installStore';
import { OfflineStatusLine } from '../offline/OfflineStatusLine';

interface HomeScreenProps {
  onPlay: () => void;
  onParents: () => void;
}

export function HomeScreen({ onPlay, onParents }: HomeScreenProps) {
  const prompt = useInstallStore((state) => state.prompt);
  const installed = useInstallStore((state) => state.installed);

  return (
    <main className="home-screen">
      <h1>Aventuras da Bíblia</h1>
      <button type="button" className="play-button" onClick={onPlay}>
        Jogar
      </button>
      <div className="home-links">
        {!installed && (
          <button
            type="button"
            className="small-button"
            onClick={prompt ? () => void askToInstall() : onParents}
          >
            {prompt ? 'Instalar app' : 'Como instalar no celular'}
          </button>
        )}
        <button type="button" className="small-button" onClick={onParents}>
          Área dos responsáveis
        </button>
      </div>
      <OfflineStatusLine />
    </main>
  );
}
