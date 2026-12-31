/**
 * O que o início, a escolha de história e o aviso de rascunho precisam de cada
 * uma: o nome e o registro da revisão. Sem os textos, para a abertura não
 * crescer.
 */
import { danielReview } from './daniel-review.ts';
import { daviReview } from './davi-review.ts';
import type { StoryId } from './episode.ts';
import { moisesReview } from './moises-review.ts';
import { noeReview, type Review } from './noe-review.ts';

export const STORIES: Record<StoryId, { name: string; review: Review }> = {
  noe: { name: 'Noé e a arca', review: noeReview },
  moises: { name: 'Moisés e o êxodo', review: moisesReview },
  davi: { name: 'Davi, pastor e rei', review: daviReview },
  daniel: { name: 'Daniel, fiel a Deus', review: danielReview },
};

/**
 * As histórias que as telas oferecem, na ordem da Bíblia. Daniel existe, mas só
 * abre pelo endereço até ficar completo: entra aqui no plano 10-03.
 */
export const STORY_IDS: StoryId[] = ['noe', 'moises', 'davi'];
