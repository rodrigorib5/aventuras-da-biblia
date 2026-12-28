import { create } from 'zustand';

/** Oferta de instalação do Chromium; não existe na lib DOM. */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

interface InstallState {
  prompt: BeforeInstallPromptEvent | null;
  installed: boolean;
}

export const useInstallStore = create<InstallState>(() => ({
  prompt: null,
  installed: false,
}));

/** Chamar antes do primeiro render: o navegador oferece a instalação uma vez. */
export function listenForInstall(): void {
  const standalone = window.matchMedia('(display-mode: standalone)');
  // Safari no iOS antigo não informa o display-mode.
  const ios = (navigator as Navigator & { standalone?: boolean }).standalone;
  const update = () =>
    useInstallStore.setState({
      installed: standalone.matches || ios === true,
    });

  update();
  standalone.addEventListener('change', update);
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    useInstallStore.setState({ prompt: event as BeforeInstallPromptEvent });
  });
  window.addEventListener('appinstalled', () => {
    useInstallStore.setState({ installed: true, prompt: null });
  });
}

export async function askToInstall(): Promise<void> {
  const { prompt } = useInstallStore.getState();
  if (!prompt) return;
  // O evento só pode ser usado uma vez.
  useInstallStore.setState({ prompt: null });
  try {
    await prompt.prompt();
  } catch (error) {
    console.error(error);
  }
}
