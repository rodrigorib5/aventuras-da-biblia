import { useInstallStore } from '../../stores/installStore';
import { InstallHelp } from '../install/InstallHelp';
import { OfflinePanel } from './OfflinePanel';
import { StoragePanel } from './StoragePanel';

/** Área dos responsáveis provisória, sem bloqueio (o bloqueio é da Phase 3). */
export function ParentsScreen({ onExit }: { onExit: () => void }) {
  const installed = useInstallStore((state) => state.installed);

  return (
    <main className="parents-screen">
      <button type="button" className="small-button" onClick={onExit}>
        Voltar
      </button>
      <h1>Área dos responsáveis</h1>
      {!installed && (
        <section>
          <h2>Instalar no aparelho</h2>
          <InstallHelp />
        </section>
      )}
      <OfflinePanel />
      <StoragePanel />
      <section>
        <h2>Versão</h2>
        <p>{import.meta.env.VITE_APP_VERSION}</p>
      </section>
    </main>
  );
}
