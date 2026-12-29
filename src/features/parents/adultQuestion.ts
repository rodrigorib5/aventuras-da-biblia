/**
 * A conta que separa o adulto da criança (FR-050): escrita por extenso, para
 * pedir leitura além da soma. Não é segurança (FR-051).
 */
export const NUMBER_WORDS: readonly string[] = [
  'zero',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
];

export interface AdultQuestion {
  text: string;
  answer: number;
}

export function makeQuestion(
  random: () => number = Math.random,
): AdultQuestion {
  // De 3 a 9: somas pequenas demais se contam nos dedos.
  const parcel = () => 3 + Math.floor(random() * 7);
  const first = parcel();
  const second = parcel();
  return {
    text: `Quanto é ${NUMBER_WORDS[first]} mais ${NUMBER_WORDS[second]}?`,
    answer: first + second,
  };
}

export function isRight(question: AdultQuestion, typed: string): boolean {
  return typed.trim() === String(question.answer);
}
