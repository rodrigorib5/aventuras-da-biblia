import { lazy, useEffect, useState } from 'react';
import { GameScreen } from '../features/game/GameScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { unlockAudio } from '../features/noe/narrationPlayer';
import { ProfilesScreen } from '../features/profiles/ProfilesScreen';
import { LazyScreen } from './LazyScreen';

// Baixadas quando abertas, para a tela inicial abrir leve. O precache guarda os
// arquivos delas: sem internet nada muda.
const NoeScreen = lazy(async () => ({
  default: (await import('../features/noe/NoeScreen')).NoeScreen,
}));
const CollectionScreen = lazy(async () => ({
  default: (await import('../features/collection/CollectionScreen'))
    .CollectionScreen,
}));
const ParentsScreen = lazy(async () => ({
  default: (await import('../features/parents/ParentsScreen')).ParentsScreen,
}));

// A cena de teste do motor saiu do menu: só abre pelo endereço.
const ENGINE_TEST = '#teste-motor';

export function App() {
  const [screen, setScreen] = useState<
    'home' | 'game' | 'noe' | 'collection' | 'profiles' | 'parents'
  >(() => (location.hash === ENGINE_TEST ? 'game' : 'home'));
  const goHome = () => {
    if (location.hash) history.replaceState(null, '', location.pathname);
    setScreen('home');
  };

  useEffect(() => {
    const follow = () => {
      if (location.hash === ENGINE_TEST) setScreen('game');
    };
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);

  if (screen === 'game') return <GameScreen onExit={goHome} />;
  if (screen === 'profiles') return <ProfilesScreen onDone={goHome} />;
  if (screen !== 'home') {
    const Screen = {
      noe: NoeScreen,
      collection: CollectionScreen,
      parents: ParentsScreen,
    }[screen];
    return (
      // A key recomeça a proteção contra falha a cada tela.
      <LazyScreen key={screen} onExit={goHome}>
        <Screen onExit={goHome} />
      </LazyScreen>
    );
  }
  // O áudio precisa ser liberado dentro do toque, antes de a tela carregar.
  const openWithSound = (next: 'noe' | 'collection') => () => {
    unlockAudio();
    setScreen(next);
  };
  return (
    <HomeScreen
      onPlay={openWithSound('noe')}
      onCollection={openWithSound('collection')}
      onProfiles={() => setScreen('profiles')}
      onParents={() => setScreen('parents')}
    />
  );
}
