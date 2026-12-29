import { useEffect, useState } from 'react';
import { GameScreen } from '../features/game/GameScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { unlockAudio } from '../features/noe/narrationPlayer';
import { NoeScreen } from '../features/noe/NoeScreen';
import { ParentsScreen } from '../features/parents/ParentsScreen';
import { ProfilesScreen } from '../features/profiles/ProfilesScreen';

// A cena de teste do motor saiu do menu: só abre pelo endereço.
const ENGINE_TEST = '#teste-motor';

export function App() {
  const [screen, setScreen] = useState<
    'home' | 'game' | 'noe' | 'profiles' | 'parents'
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
  if (screen === 'noe') return <NoeScreen onExit={goHome} />;
  if (screen === 'profiles') return <ProfilesScreen onDone={goHome} />;
  if (screen === 'parents') return <ParentsScreen onExit={goHome} />;
  return (
    <HomeScreen
      onPlay={() => {
        unlockAudio();
        setScreen('noe');
      }}
      onProfiles={() => setScreen('profiles')}
      onParents={() => setScreen('parents')}
    />
  );
}
