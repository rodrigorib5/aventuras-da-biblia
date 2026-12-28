import { useState } from 'react';
import { GameScreen } from '../features/game/GameScreen';
import { HomeScreen } from '../features/home/HomeScreen';

export function App() {
  const [screen, setScreen] = useState<'home' | 'game'>('home');

  if (screen === 'game') return <GameScreen onExit={() => setScreen('home')} />;
  return <HomeScreen onPlay={() => setScreen('game')} />;
}
