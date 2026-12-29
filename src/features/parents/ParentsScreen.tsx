import { BackIcon } from '../../ui/icons';
import { IconButton, TopBar } from '../../ui/TopBar';
import { useEffect } from 'react';
import { checkForUpdate } from '../../offline/serviceWorker';
import { useInstallStore } from '../../stores/installStore';
import { InstallHelp } from '../install/InstallHelp';
import { OfflinePanel } from './OfflinePanel';
import { StoragePanel } from './StoragePanel';
import { UpdateNotice } from './UpdateNotice';

/** Área dos responsáveis provisória, sem bloqueio (o bloqueio é da Phase 3). */
export function ParentsScreen({ onExit }: { onExit: () => void }) {
  const installed = useInstallStore((state) => state.installed);

  useEffect(() => {
    void checkForUpdate();
  }, []);

  return (
    <main className="parents-screen">
      <TopBar
        title="Área dos responsáveis"
        start={
          <IconButton label="Voltar" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
      />
      <div className="page">
        <UpdateNotice />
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
      </div>
    </main>
  );
}
