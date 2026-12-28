import type { ReactNode } from 'react';
import { useProfileStore } from '../../stores/profileStore';

/** Aviso de que os perfis não serão salvos. Nunca aparece durante o jogo. */
export function StorageWarning({ children }: { children?: ReactNode }) {
  const unavailable = useProfileStore(
    (state) => state.storage === 'unavailable',
  );

  if (!unavailable) return null;

  return (
    <div role="alert" className="storage-warning">
      <p>
        Este aparelho não está guardando dados. Dá para jogar, mas os perfis não
        serão salvos.
      </p>
      {children}
    </div>
  );
}
