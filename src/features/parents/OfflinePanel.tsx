import { useEffect, useState } from 'react';
import {
  checkCache,
  rebuildOffline,
  type CacheReport,
  type RebuildResult,
} from '../../offline/serviceWorker';
import { useOfflineStore } from '../../stores/offlineStore';
import { OfflineStatusLine } from '../offline/OfflineStatusLine';

const BLOCKED = {
  unreachable: 'Sem conexão com o site. Conecte-se à internet e tente de novo.',
  'other-windows': 'Feche as outras abas e janelas do app e tente de novo.',
};

/** Se o app abre sem internet e, se não, o que falta. */
export function OfflinePanel() {
  const status = useOfflineStore((state) => state.status);
  // undefined: conferindo. null: o worker não respondeu.
  const [report, setReport] = useState<CacheReport | null>();
  const [rebuild, setRebuild] = useState<'idle' | 'working' | RebuildResult>(
    'idle',
  );

  useEffect(() => {
    let cancelled = false;
    void checkCache().then((answer) => {
      if (!cancelled) setReport(answer);
    });
    return () => {
      cancelled = true;
    };
  }, [status]);

  async function prepareAgain() {
    setRebuild('working');
    try {
      setRebuild(await rebuildOffline());
    } catch (error) {
      console.error(error);
      setRebuild('idle');
    }
  }

  // Na primeira preparação e sem Service Worker não há o que conferir.
  const checkable = status !== 'preparing' && status !== 'unsupported';

  return (
    <section>
      <h2>Uso sem internet</h2>
      <OfflineStatusLine />
      {checkable && report === undefined && <p>Conferindo os arquivos…</p>}
      {checkable && report === null && (
        <p>Não foi possível conferir os arquivos.</p>
      )}
      {checkable && report && (
        <>
          <p>
            Arquivos guardados: {report.total - report.missing.length} de{' '}
            {report.total}
          </p>
          {report.missing.length > 0 && (
            <ul className="missing-files">
              {report.missing.map((file) => (
                <li key={file}>{file}</li>
              ))}
            </ul>
          )}
        </>
      )}
      {(status === 'incomplete' || status === 'failed') && (
        <>
          <button
            type="button"
            disabled={rebuild === 'working' || rebuild === 'reloading'}
            onClick={() => void prepareAgain()}
          >
            Preparar de novo
          </button>
          <p>Baixa o app outra vez. Os perfis são mantidos.</p>
          {(rebuild === 'unreachable' || rebuild === 'other-windows') && (
            <p role="alert">{BLOCKED[rebuild]}</p>
          )}
        </>
      )}
    </section>
  );
}
