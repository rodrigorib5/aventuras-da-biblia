/**
 * Regras das fases abertas e dos presentes. Nada daqui é gravado: os presentes
 * saem do progresso e das atividades, sempre pela mesma regra.
 */
import { gifts, type Gift } from '../content/noe.ts';

export interface NoeProgress {
  completed: number;
  activities: string[];
}

export const phaseState = (
  index: number,
  completed: number,
): 'locked' | 'current' | 'done' =>
  index > completed ? 'locked' : index < completed ? 'done' : 'current';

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
