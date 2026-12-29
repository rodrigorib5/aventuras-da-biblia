import { BackIcon } from '../../ui/icons';
import { IconButton, TopBar } from '../../ui/TopBar';
import { useEffect } from 'react';
import { checkForUpdate } from '../../offline/serviceWorker';
import { useInstallStore } from '../../stores/installStore';
import { InstallHelp } from '../install/InstallHelp';
import { AdultGate } from './AdultGate';
import { BackupPanel } from './BackupPanel';
import { OfflinePanel } from './OfflinePanel';
import { ProfilesPanel } from './ProfilesPanel';
import { ProgressPanel } from './ProgressPanel';
import { SoundPanel } from './SoundPanel';
import { StoragePanel } from './StoragePanel';
import { StoryPanel } from './StoryPanel';
import { UpdateNotice } from './UpdateNotice';

/** Área dos responsáveis. Os painéis só montam depois da proteção de adulto. */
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
        <AdultGate>
          <UpdateNotice />
          {!installed && (
            <section>
              <h2>Instalar no aparelho</h2>
              <InstallHelp />
            </section>
          )}
          <ProfilesPanel />
          <ProgressPanel />
          <StoryPanel />
          <SoundPanel />
          <OfflinePanel />
          <BackupPanel />
          <StoragePanel />
          <section>
            <h2>Versão</h2>
            <p>{import.meta.env.VITE_APP_VERSION}</p>
          </section>
        </AdultGate>
      </div>
    </main>
  );
}
