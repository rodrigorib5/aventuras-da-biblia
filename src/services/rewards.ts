/**
 * Regras das fases abertas e dos presentes. Nada daqui é gravado: os presentes
 * saem do progresso e das atividades, sempre pela mesma regra.
 */
import type { Gift } from '../content/episode.ts';
import type { StoryState } from './progressService.ts';

export interface Progress {
  completed: number;
  activities: string[];
}

export const phaseState = (
  index: number,
  completed: number,
): 'locked' | 'current' | 'done' =>
  index > completed ? 'locked' : index < completed ? 'done' : 'current';

/** `total`: quantas fases a história tem. */
export const storyState = (
  { started, completed }: StoryState,
  total: number,
): 'new' | 'started' | 'done' =>
  completed >= total ? 'done' : started || completed > 0 ? 'started' : 'new';

/** O estado em palavras, igual para a criança e para o adulto. */
export const storyWords = (state: StoryState, total: number): string =>
  ({
    new: 'Ainda não começou',
    started: `Começou: ${state.completed} de ${total} fases`,
    done: 'Concluiu a história',
  })[storyState(state, total)];

export const openGifts = <G extends Gift>(
  gifts: readonly G[],
  { completed, activities }: Progress,
): G[] =>
  gifts.filter((gift) =>
    gift.afterGame === undefined
      ? completed >= gift.afterPhase!
      : activities.includes(gift.afterGame),
  );

/** O que passa a existir com o que foi feito agora. */
export function newGifts<G extends Gift>(
  gifts: readonly G[],
  before: Progress,
  after: Progress,
): G[] {
  const had = new Set(openGifts(gifts, before).map((gift) => gift.id));
  return openGifts(gifts, after).filter((gift) => !had.has(gift.id));
}
