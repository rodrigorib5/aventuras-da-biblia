import { create } from 'zustand';

export type OfflineStatus =
  'preparing' | 'ready' | 'incomplete' | 'failed' | 'unsupported';

interface OfflineState {
  status: OfflineStatus;
  /** Há uma versão nova baixada, esperando para entrar. */
  updateReady: boolean;
}

/**
 * Se o app já está guardado no aparelho e se há versão nova. Escrito fora do
 * React.
 */
export const useOfflineStore = create<OfflineState>(() => ({
  status: 'preparing',
  updateReady: false,
}));
