import { create } from 'zustand';

export type OfflineStatus =
  'preparing' | 'ready' | 'incomplete' | 'failed' | 'unsupported';

/** Se o app já está guardado no aparelho. Escrito fora do React. */
export const useOfflineStore = create<{ status: OfflineStatus }>(() => ({
  status: 'preparing',
}));
