import { lazy, useEffect, useState } from 'react';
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
const MOSES = '#moises';

const hashScreen = () =>
  location.hash === ENGINE_TEST
    ? 'game'
    : location.hash === MOSES
      ? 'moises'
      : undefined;

export function App() {
  const [screen, setScreen] = useState<
    | 'home'
    | 'game'
    | 'noe'
    | 'moises'
    | 'stories'
    | 'characters'
    | 'collection'
    | 'profiles'
    | 'parents'
  >(() => hashScreen() ?? 'home');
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
      const next = hashScreen();
      if (next) setScreen(next);
    };
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);

  // O "#" sai assim que a história abre: com ele no endereço, o voltar do
  // aparelho não desfaria os passos dentro dela (useBackLevel).
  useEffect(() => {
    if (screen === 'moises' && location.hash) {
      history.replaceState(history.state, '', location.pathname);
    }
  }, [screen]);

  // O áudio precisa ser liberado dentro do toque, antes de a tela carregar.
  const openWithSound =
    (next: 'noe' | 'stories' | 'characters' | 'collection') => () => {
      unlockAudio();
      setScreen(next);
    };

  if (screen === 'game') return <GameScreen onExit={goHome} />;
  if (screen === 'profiles') return <ProfilesScreen onDone={goHome} />;
  if (screen !== 'home') {
    const content = {
      noe: <EpisodeScreen story="noe" onExit={goHome} />,
      moises: <EpisodeScreen story="moises" onExit={goHome} />,
      stories: <StoriesScreen onExit={goHome} onPlay={openWithSound('noe')} />,
      characters: <CharactersScreen onExit={goHome} />,
      collection: <CollectionScreen onExit={goHome} />,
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
      onPlay={openWithSound('noe')}
      onStories={openWithSound('stories')}
      onCharacters={openWithSound('characters')}
      onCollection={openWithSound('collection')}
      onProfiles={() => setScreen('profiles')}
      onParents={() => setScreen('parents')}
    />
  );
}
