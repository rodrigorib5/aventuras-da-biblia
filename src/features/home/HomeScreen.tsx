import {
  AdultIcon,
  DownloadIcon,
  PlayIcon,
  PlusIcon,
  SwapIcon,
} from '../../ui/icons';
import { STORY_ART, TitleSky } from './TitleArt';
import { pictureUrl } from '../../art/art';
import type { StoryId } from '../../content/episode';
import { isApproved } from '../../content/noe-review';
import { STORIES, STORY_IDS } from '../../content/storyIndex';
import { askToInstall, useInstallStore } from '../../stores/installStore';
import { useProfileStore } from '../../stores/profileStore';
import { OfflineStatusLine } from '../offline/OfflineStatusLine';
import { Art } from '../../ui/Art';
import { avatarOf } from '../profiles/avatars';
import { StorageWarning } from '../profiles/StorageWarning';

interface HomeScreenProps {
  onPlay: (story: StoryId) => void;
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
        {STORY_IDS.every((id) => isApproved(STORIES[id].review)) ? (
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
        <img
          src={pictureUrl('logo')}
          alt="Aventuras da Bíblia"
          width="373"
          height="302"
          draggable={false}
        />
      </h1>
      <StorageWarning />
      {/* Cada desenho é o botão da história: quem não lê escolhe por ele. */}
      <div
        className="home-stories"
        role="group"
        aria-label="Escolher uma história"
      >
        {STORY_IDS.map((id) => {
          const Scene = STORY_ART[id];
          return (
            <button
              key={id}
              type="button"
              className="story-button"
              aria-label={`Jogar: ${STORIES[id].name}`}
              onClick={() => onPlay(id)}
            >
              <span className="story-scene">
                <Scene />
                <span className="story-play">
                  <PlayIcon />
                </span>
              </span>
              <span className="story-name">{STORIES[id].name}</span>
            </button>
          );
        })}
      </div>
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
