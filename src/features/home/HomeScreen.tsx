import { askToInstall, useInstallStore } from '../../stores/installStore';
import { useProfileStore } from '../../stores/profileStore';
import { OfflineStatusLine } from '../offline/OfflineStatusLine';
import { AVATARS } from '../profiles/avatars';
import { StorageWarning } from '../profiles/StorageWarning';

interface HomeScreenProps {
  onPlay: () => void;
  onNoe: () => void;
  onProfiles: () => void;
  onParents: () => void;
}

export function HomeScreen({
  onPlay,
  onNoe,
  onProfiles,
  onParents,
}: HomeScreenProps) {
  const loading = useProfileStore((state) => state.storage === 'loading');
  const active = useProfileStore((state) =>
    state.profiles.find((profile) => profile.id === state.activeProfileId),
  );
  const prompt = useInstallStore((state) => state.prompt);
  const installed = useInstallStore((state) => state.installed);

  return (
    <main className="home-screen">
      <h1>Aventuras da Bíblia</h1>
      <StorageWarning />
      <button type="button" className="play-button" onClick={onPlay}>
        Jogar
      </button>
      <button type="button" className="story-button" onClick={onNoe}>
        Noé e a arca (RASCUNHO)
      </button>
      {/* A altura fica reservada: nada pula quando os perfis chegam. */}
      <div className="home-profile">
        {active ? (
          <div role="group" aria-label="Perfil escolhido">
            <img
              className="avatar"
              src={AVATARS[active.avatar].src}
              alt={AVATARS[active.avatar].name}
            />
            <span className="nickname">{active.nickname}</span>
            <button type="button" className="small-button" onClick={onProfiles}>
              Trocar perfil
            </button>
          </div>
        ) : (
          !loading && (
            <button type="button" className="small-button" onClick={onProfiles}>
              Criar perfil
            </button>
          )
        )}
      </div>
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
