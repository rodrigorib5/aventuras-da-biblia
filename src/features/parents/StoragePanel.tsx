import { useEffect, useState } from 'react';
import { useProfileStore } from '../../stores/profileStore';

const UNKNOWN = 'Este navegador não informa.';

const PROFILES = {
  loading: 'ainda não foi possível conferir',
  available: 'sendo guardados',
  unavailable: 'não estão sendo guardados',
};

async function readStorage() {
  // Sem a API, o encadeamento opcional resulta em undefined.
  const usage = await navigator.storage
    ?.estimate?.()
    .then((estimate) => estimate.usage)
    .catch(() => undefined);
  const persisted = await navigator.storage
    ?.persisted?.()
    .catch(() => undefined);

  return {
    used:
      usage === undefined
        ? UNKNOWN
        : `${(usage / 1024 / 1024).toLocaleString('pt-BR', {
            maximumFractionDigits: 1,
          })} MB`,
    persisted: persisted === undefined ? UNKNOWN : persisted ? 'sim' : 'não',
  };
}

/** Se os perfis estão sendo guardados e quanto espaço o app usa. */
export function StoragePanel() {
  const storage = useProfileStore((state) => state.storage);
  const [info, setInfo] = useState<Awaited<ReturnType<typeof readStorage>>>();

  useEffect(() => {
    let cancelled = false;
    void readStorage().then((read) => {
      if (!cancelled) setInfo(read);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      <h2>Dados neste aparelho</h2>
      <p>Perfis: {PROFILES[storage]}</p>
      {info && (
        <>
          <p>Espaço usado: {info.used}</p>
          <p>Protegido contra limpeza automática: {info.persisted}</p>
        </>
      )}
      <p>Limpar os dados do navegador ou desinstalar o app apaga os perfis.</p>
    </section>
  );
}
