import { useState } from 'react';
import { GameScreen } from '../features/game/GameScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { unlockAudio } from '../features/noe/narrationPlayer';
import { NoeScreen } from '../features/noe/NoeScreen';
import { ParentsScreen } from '../features/parents/ParentsScreen';
import { ProfilesScreen } from '../features/profiles/ProfilesScreen';

export function App() {
  const [screen, setScreen] = useState<
    'home' | 'game' | 'noe' | 'profiles' | 'parents'
  >('home');
  const goHome = () => setScreen('home');

  if (screen === 'game') return <GameScreen onExit={goHome} />;
  if (screen === 'noe') return <NoeScreen onExit={goHome} />;
  if (screen === 'profiles') return <ProfilesScreen onDone={goHome} />;
  if (screen === 'parents') return <ParentsScreen onExit={goHome} />;
  return (
    <HomeScreen
      onPlay={() => setScreen('game')}
      onNoe={() => {
        unlockAudio();
        setScreen('noe');
      }}
      onProfiles={() => setScreen('profiles')}
      onParents={() => setScreen('parents')}
    />
  );
}
