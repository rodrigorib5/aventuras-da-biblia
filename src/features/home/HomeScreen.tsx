import { useOfflineStore, type OfflineStatus } from '../../stores/offlineStore';

const OFFLINE_TEXT: Record<OfflineStatus, string> = {
  preparing: 'Preparando para usar sem internet…',
  ready: 'Pronto para usar sem internet',
  failed: 'Ainda não funciona sem internet. Conecte-se e abra o app de novo.',
  unsupported: 'Este navegador não abre o app sem internet.',
};

export function HomeScreen({ onPlay }: { onPlay: () => void }) {
  const offline = useOfflineStore((state) => state.status);

  return (
    <main className="home-screen">
      <h1>Aventuras da Bíblia</h1>
      <button type="button" className="play-button" onClick={onPlay}>
        Jogar
      </button>
      <p role="status" className="offline-status">
        {OFFLINE_TEXT[offline]}
      </p>
    </main>
  );
}
