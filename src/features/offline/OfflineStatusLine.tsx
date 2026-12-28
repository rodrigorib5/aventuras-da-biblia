import { useOfflineStore, type OfflineStatus } from '../../stores/offlineStore';

const TEXT: Record<OfflineStatus, string> = {
  preparing: 'Preparando para usar sem internet…',
  ready: 'Pronto para usar sem internet',
  incomplete: 'Faltam arquivos para usar sem internet.',
  failed: 'Ainda não funciona sem internet. Conecte-se e abra o app de novo.',
  unsupported: 'Este navegador não abre o app sem internet.',
};

export function OfflineStatusLine() {
  const status = useOfflineStore((state) => state.status);

  return (
    <p role="status" className="offline-status">
      {TEXT[status]}
    </p>
  );
}
