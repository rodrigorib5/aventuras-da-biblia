import { cueLine } from '../../content/noe';

/** A mão espera a narração acabar, e vem junto com a fala que fala dela. */
export const handDue = (current: string | null): boolean =>
  current === null || current === cueLine.id;
