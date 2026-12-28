import { useState } from 'react';
import { GameScreen } from '../features/game/GameScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { ParentsScreen } from '../features/parents/ParentsScreen';

export function App() {
  const [screen, setScreen] = useState<'home' | 'game' | 'parents'>('home');
  const goHome = () => setScreen('home');

  if (screen === 'game') return <GameScreen onExit={goHome} />;
  if (screen === 'parents') return <ParentsScreen onExit={goHome} />;
  return (
    <HomeScreen
      onPlay={() => setScreen('game')}
      onParents={() => setScreen('parents')}
    />
  );
}
