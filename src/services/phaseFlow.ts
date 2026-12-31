/** O que acontece depois da cena de uma fase. */
import type { Episode } from '../content/episode';

/** A brincadeira, o desafio ou, sem os dois, direto o cartão da fase. */
export function afterScene(
  episode: Episode,
  phase: number,
): 'game' | 'quiz' | 'card' {
  if (episode.story.scenes[phase].game) return 'game';
  return episode.questionsOf(phase).length ? 'quiz' : 'card';
}

/**
 * Parte séria que só se ouve: cada passo espera a voz terminar, para um toque
 * apressado não cortar a narração.
 */
export const listenOnly = (episode: Episode, phase: number): boolean =>
  episode.celebrations[phase].sober && afterScene(episode, phase) === 'card';
