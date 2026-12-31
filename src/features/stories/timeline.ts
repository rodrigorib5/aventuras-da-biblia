/** A cronologia do mapa de "Histórias": as paradas e o cenário. */
import type { ArtName } from '../../art/art.ts';
import type { StoryId } from '../../content/episode.ts';

export interface Stop {
  name: string;
  /** Sem história, a parada ainda não se joga ("Em breve"). */
  story?: StoryId;
  /** O centro da parada, em % da largura e da altura do mapa. */
  x: number;
  y: number;
}

/**
 * Na ordem da Bíblia. O caminho vai pela fileira de cima, desce pela direita e
 * volta pela de baixo. Só quem se joga tem figura; Jesus não é desenhado.
 */
export const TIMELINE: Stop[] = [
  { name: 'Noé', story: 'noe', x: 17, y: 27 },
  { name: 'Moisés', story: 'moises', x: 50, y: 23 },
  { name: 'Davi', story: 'davi', x: 83, y: 27 },
  { name: 'Daniel', story: 'daniel', x: 83, y: 75 },
  { name: 'Ester', x: 50, y: 71 },
  { name: 'Jesus', x: 17, y: 75 },
];

/** Os enfeites, entre as paradas: desenho, x e y. */
export const SCENERY: [ArtName, number, number][] = [
  ['arcoirisSemNuvens', 9, 6],
  ['piramide', 34, 8],
  ['palmeira', 66, 7],
  ['monte', 91, 6],
  ['arbusto', 5, 51],
  ['pinheiro', 33, 62],
  ['arvore', 66, 36],
  ['pedra', 34, 93],
  ['arvore', 66, 92],
  ['flor', 95, 95],
  ['flor', 5, 95],
];
