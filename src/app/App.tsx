import { lazy, useEffect, useState } from 'react';
import type { StoryId } from '../content/episode';
import { STORY_IDS } from '../content/storyIndex';
import { GameScreen } from '../features/game/GameScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { unlockAudio } from '../features/episode/narrationPlayer';
import { ProfilesScreen } from '../features/profiles/ProfilesScreen';
import { useBackLevel } from '../ui/useBackLevel';
import { LazyScreen } from './LazyScreen';

// Baixadas quando abertas, para a tela inicial abrir leve. O precache guarda os
// arquivos delas: sem internet nada muda.
const EpisodeScreen = lazy(async () => ({
  default: (await import('../features/episode/EpisodeScreen')).EpisodeScreen,
}));
const CollectionScreen = lazy(async () => ({
  default: (await import('../features/collection/CollectionScreen'))
    .CollectionScreen,
}));
const StoriesScreen = lazy(async () => ({
  default: (await import('../features/stories/StoriesScreen')).StoriesScreen,
}));
const CharactersScreen = lazy(async () => ({
  default: (await import('../features/characters/CharactersScreen'))
    .CharactersScreen,
}));
const ParentsScreen = lazy(async () => ({
  default: (await import('../features/parents/ParentsScreen')).ParentsScreen,
}));

// A cena de teste do motor saiu do menu: só abre pelo endereço.
const ENGINE_TEST = '#teste-motor';
// A história em construção: nenhuma tela a oferece, só o endereço.
const DANIEL = '#daniel';

const hashScreen = () =>
  location.hash === ENGINE_TEST
    ? ('game' as const)
    : location.hash === DANIEL
      ? ('episode' as const)
      : undefined;

/**
 * Só o "#" da cena de teste fica no endereço. O de Daniel sai assim que a
 * história abre, e um que não abre nada também: com um "#" ali, o voltar do
 * aparelho não desfaria os passos dentro de uma história (useBackLevel).
 */
function dropHash() {
  if (location.hash && location.hash !== ENGINE_TEST) {
    history.replaceState(history.state, '', location.pathname);
  }
}

export function App() {
  const [screen, setScreen] = useState<
    | 'home'
    | 'game'
    | 'episode'
    | 'stories'
    | 'characters'
    | 'collection'
    | 'profiles'
    | 'parents'
  >(() => hashScreen() ?? 'home');
  // A última história jogada nesta sessão, em que as telas abrem. Não é gravada.
  const [story, setStory] = useState<StoryId>(() =>
    location.hash === DANIEL ? 'daniel' : 'noe',
  );
  // As telas de escolha só mostram as histórias oferecidas.
  const choice = STORY_IDS.includes(story) ? story : 'noe';
  const goHome = () => {
    // O estado fica: é nele que está a profundidade do voltar.
    if (location.hash) {
      history.replaceState(history.state, '', location.pathname);
    }
    setScreen('home');
  };
  // A cena de teste fica fora: o endereço dela já tem a própria entrada.
  useBackLevel(1, screen === 'home' || screen === 'game' ? undefined : goHome);

  useEffect(() => {
    const follow = () => {
      if (location.hash === DANIEL) setStory('daniel');
      const next = hashScreen();
      if (next) setScreen(next);
      dropHash();
    };
    dropHash();
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);

  // O áudio precisa ser liberado dentro do toque, antes de a tela carregar.
  const openWithSound =
    (next: 'stories' | 'characters' | 'collection') => () => {
      unlockAudio();
      setScreen(next);
    };
  const play = (next: StoryId) => {
    unlockAudio();
    setStory(next);
    setScreen('episode');
  };

  if (screen === 'game') return <GameScreen onExit={goHome} />;
  if (screen === 'profiles') return <ProfilesScreen onDone={goHome} />;
  if (screen !== 'home') {
    const content = {
      // A key recomeça a tela se o endereço trocar a história aberta.
      episode: <EpisodeScreen key={story} story={story} onExit={goHome} />,
      stories: <StoriesScreen initial={choice} onExit={goHome} onPlay={play} />,
      characters: <CharactersScreen initial={choice} onExit={goHome} />,
      collection: <CollectionScreen initial={choice} onExit={goHome} />,
      parents: <ParentsScreen onExit={goHome} />,
    }[screen];
    return (
      // A key recomeça a proteção contra falha a cada tela.
      <LazyScreen key={screen} onExit={goHome}>
        {content}
      </LazyScreen>
    );
  }
  return (
    <HomeScreen
      onPlay={play}
      onStories={openWithSound('stories')}
      onCharacters={openWithSound('characters')}
      onCollection={openWithSound('collection')}
      onProfiles={() => setScreen('profiles')}
      onParents={() => setScreen('parents')}
    />
  );
}
