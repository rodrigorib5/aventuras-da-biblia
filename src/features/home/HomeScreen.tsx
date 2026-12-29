import {
  AdultIcon,
  DownloadIcon,
  PlayIcon,
  PlusIcon,
  SwapIcon,
} from '../../ui/icons';
import { TitleArt, TitleSky } from './TitleArt';
import { isApproved, noeReview } from '../../content/noe-review';
import { askToInstall, useInstallStore } from '../../stores/installStore';
import { useProfileStore } from '../../stores/profileStore';
import { OfflineStatusLine } from '../offline/OfflineStatusLine';
import { Art } from '../../ui/Art';
import { avatarOf } from '../profiles/avatars';
import { StorageWarning } from '../profiles/StorageWarning';

interface HomeScreenProps {
  onPlay: () => void;
  onStories: () => void;
  onCharacters: () => void;
  onCollection: () => void;
  onProfiles: () => void;
  onParents: () => void;
}

export function HomeScreen({
  onPlay,
  onStories,
  onCharacters,
  onCollection,
  onProfiles,
  onParents,
}: HomeScreenProps) {
  const loading = useProfileStore((state) => state.storage === 'loading');
  const active = useProfileStore((state) =>
    state.profiles.find((profile) => profile.id === state.activeProfileId),
  );
  // Depois de remover o perfil ativo, há perfis e nenhum escolhido.
  const hasProfiles = useProfileStore((state) => state.profiles.length > 0);
  const prompt = useInstallStore((state) => state.prompt);
  const installed = useInstallStore((state) => state.installed);

  return (
    <main className="home-screen">
      <TitleSky />
      <header className="home-top">
        {/* O span vazio mantém a ficha do perfil à direita. */}
        {isApproved(noeReview) ? (
          <span />
        ) : (
          <span className="badge">Rascunho</span>
        )}
        {active ? (
          <div
            className="profile-chip"
            role="group"
            aria-label="Perfil escolhido"
          >
            <img
              className="avatar"
              src={avatarOf(active.avatar).src}
              alt={avatarOf(active.avatar).name}
            />
            <span className="nickname">{active.nickname}</span>
            {/* O botão cobre a ficha inteira (CSS). */}
            <button
              type="button"
              className="chip-action"
              aria-label="Trocar perfil"
              onClick={onProfiles}
            >
              <SwapIcon />
            </button>
          </div>
        ) : (
          !loading && (
            <button type="button" className="profile-chip" onClick={onProfiles}>
              {hasProfiles ? <SwapIcon /> : <PlusIcon />}
              {hasProfiles ? 'Escolher perfil' : 'Criar perfil'}
            </button>
          )
        )}
      </header>

      <h1 className="logo">
        <span>Aventuras</span> <span>da Bíblia</span>
      </h1>
      <StorageWarning />
      <TitleArt />
      <button type="button" className="play-button" onClick={onPlay}>
        <PlayIcon />
        Jogar
      </button>
      <nav className="home-shortcuts" aria-label="Conhecer e lembrar">
        {/* Deitado e baixo, só o desenho: o nome continua no aria-label. */}
        {(
          [
            ['Histórias', 'arca', onStories],
            ['Pessoas', 'pessoas3', onCharacters],
            ['Presentes', 'presente', onCollection],
          ] as const
        ).map(([name, art, open]) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            data-art={art}
            onClick={open}
          >
            <Art name={art} />
            <span>{name}</span>
          </button>
        ))}
      </nav>

      {/* Coisas de adulto: pequenas e no rodapé. */}
      <footer className="home-adults">
        <div>
          {!installed && (
            <button
              type="button"
              className="button-quiet"
              onClick={prompt ? () => void askToInstall() : onParents}
            >
              <DownloadIcon />
              {prompt ? 'Instalar app' : 'Como instalar no celular'}
            </button>
          )}
          <button type="button" className="button-quiet" onClick={onParents}>
            <AdultIcon />
            Área dos responsáveis
          </button>
        </div>
        <OfflineStatusLine />
      </footer>
    </main>
  );
}
