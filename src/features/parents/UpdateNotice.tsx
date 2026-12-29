import { useState } from 'react';
import { applyUpdate } from '../../offline/serviceWorker';
import { useOfflineStore } from '../../stores/offlineStore';

/** Aviso de versão nova. Só existe na área dos responsáveis, fora do jogo. */
export function UpdateNotice() {
  const ready = useOfflineStore((state) => state.updateReady);
  const [updating, setUpdating] = useState(false);

  if (!ready) return null;

  return (
    <section className="update-notice" aria-label="Versão nova">
      <p>Há uma versão nova do app.</p>
      <button
        type="button"
        className="button-primary"
        disabled={updating}
        onClick={() => {
          setUpdating(true);
          applyUpdate();
        }}
      >
        Atualizar
      </button>
      <p>Os perfis são mantidos.</p>
    </section>
  );
}
