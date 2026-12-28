import { askToInstall, useInstallStore } from '../../stores/installStore';

/** Botão de instalação ou, sem a oferta do navegador, os passos por aparelho. */
export function InstallHelp() {
  const prompt = useInstallStore((state) => state.prompt);
  const installed = useInstallStore((state) => state.installed);

  if (installed) return null;

  return (
    <>
      {prompt ? (
        <button type="button" onClick={() => void askToInstall()}>
          Instalar app
        </button>
      ) : (
        // Sem adivinhar o aparelho pelo user agent: os passos cobrem os casos.
        <ul>
          <li>
            iPhone ou iPad: abra este endereço no Safari, toque em Compartilhar
            e depois em Adicionar à Tela de Início. Crie os perfis já no app
            instalado: ele não enxerga os que foram criados no Safari.
          </li>
          <li>
            Android: abra no Chrome, toque no menu de três pontos e depois em
            Adicionar à tela inicial ou Instalar app.
          </li>
          <li>
            Abriu o endereço dentro do WhatsApp ou de outro app? Abra no
            navegador primeiro.
          </li>
          <li>Já instalou? Abra pelo ícone na tela inicial.</li>
        </ul>
      )}
      <p>
        Depois de instalar, abra o app uma vez com internet e espere aparecer
        Pronto para usar sem internet.
      </p>
    </>
  );
}
