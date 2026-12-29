/**
 * Regras das fases abertas e dos presentes. Nada daqui é gravado: os presentes
 * saem do progresso e das atividades, sempre pela mesma regra.
 */
import { gifts, type Gift } from '../content/noe.ts';
import { NOE_PHASES, type NoeState } from './progressService.ts';

export interface NoeProgress {
  completed: number;
  activities: string[];
}

export const phaseState = (
  index: number,
  completed: number,
): 'locked' | 'current' | 'done' =>
  index > completed ? 'locked' : index < completed ? 'done' : 'current';

export const storyState = ({
  started,
  completed,
}: NoeState): 'new' | 'started' | 'done' =>
  completed >= NOE_PHASES
    ? 'done'
    : started || completed > 0
      ? 'started'
      : 'new';

/** O estado em palavras, igual para a criança e para o adulto. */
export const storyWords = (state: NoeState): string =>
  ({
    new: 'Ainda não começou',
    started: `Começou: ${state.completed} de ${NOE_PHASES} fases`,
    done: 'Concluiu a história',
  })[storyState(state)];

export const openGifts = ({ completed, activities }: NoeProgress): Gift[] =>
  gifts.filter((gift) =>
    gift.afterGame === undefined
      ? completed >= gift.afterPhase
      : activities.includes(gift.afterGame),
  );

/** O que passa a existir com o que foi feito agora. */
export function newGifts(before: NoeProgress, after: NoeProgress): Gift[] {
  const had = new Set(openGifts(before).map((gift) => gift.id));
  return openGifts(after).filter((gift) => !had.has(gift.id));
}
