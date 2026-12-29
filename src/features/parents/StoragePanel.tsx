import { useEffect, useRef, useState } from 'react';
import { eraseAllData, useProfileStore } from '../../stores/profileStore';
import { ConfirmAction } from '../../ui/ConfirmAction';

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
  // Depois de restaurar uma cópia, o aviso de apagado já não vale.
  const empty = useProfileStore((state) => state.profiles.length === 0);
  const [info, setInfo] = useState<Awaited<ReturnType<typeof readStorage>>>();
  const [erased, setErased] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);

  async function erase() {
    setErased(false);
    const done = await eraseAllData();
    if (done) {
      setErased(true);
      title.current?.focus();
    }
    return done;
  }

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
      <h2 ref={title} tabIndex={-1}>
        Dados neste aparelho
      </h2>
      <p>Perfis: {PROFILES[storage]}</p>
      {info && (
        <>
          <p>Espaço usado: {info.used}</p>
          <p>Protegido contra limpeza automática: {info.persisted}</p>
        </>
      )}
      <p>
        Limpar os dados do navegador ou desinstalar o app apaga os perfis.
        Guarde uma cópia antes.
      </p>
      <p>
        Nada do que a criança faz sai deste aparelho. O app não tem conta,
        anúncio, compra, ranking nem conversa.
      </p>
      {erased && empty && <p role="status">Dados apagados.</p>}
      <ConfirmAction
        label="Apagar todos os dados"
        question="Apagar todos os perfis e todo o progresso deste aparelho? Não dá para desfazer. O app continua instalado."
        confirmLabel="Sim, apagar tudo"
        onConfirm={erase}
      />
    </section>
  );
}
