import { create } from 'zustand';
import {
  ALL_ON,
  loadSound,
  saveSound,
  type SoundSettings,
} from '../services/soundService';
import { withTimeout } from '../services/storageTimeout';

export const useSoundStore = create<SoundSettings>(() => ALL_ON);

let reading: Promise<void> | undefined;
// O que já foi escolhido nesta abertura: a leitura não passa por cima.
const chosen = new Set<string>();

function apply(stored: SoundSettings): void {
  useSoundStore.setState(
    Object.fromEntries(
      Object.entries(stored).filter(([key]) => !chosen.has(key)),
    ),
  );
}

/**
 * Uma leitura por abertura. Resolve no prazo mesmo sem resposta do aparelho, e
 * o que chegar depois ainda vale.
 */
export function initSound(): Promise<void> {
  reading ??= withTimeout(loadSound().then(apply)).catch((error: unknown) => {
    console.warn(error);
  });
  return reading;
}

/** A memória muda primeiro. false: o aparelho não gravou. */
export async function setSound(
  change: Partial<SoundSettings>,
): Promise<boolean> {
  Object.keys(change).forEach((key) => chosen.add(key));
  useSoundStore.setState(change);
  try {
    // As outras chaves gravadas entram antes de gravar por cima.
    await initSound();
    await withTimeout(saveSound(useSoundStore.getState()));
    return true;
  } catch (error) {
    console.warn(error);
    return false;
  }
}

/** O aparelho passou a ter estes sons: nenhuma leitura antiga passa por cima. */
export function adoptSound(sound: SoundSettings): void {
  Object.keys(ALL_ON).forEach((key) => chosen.add(key));
  useSoundStore.setState(sound);
}

/** Os dados do aparelho foram apagados: tudo volta a ligado. */
export function forgetSound(): void {
  adoptSound(ALL_ON);
}
