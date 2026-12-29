import { create } from 'zustand';
import {
  deleteAllData,
  deleteProfile,
  loadProfiles,
  saveActiveProfile,
  saveProfile,
  updateProfile,
  type Profile,
  type ProfileInput,
} from '../services/profileService';
import type { Backup } from '../services/backupService';
import { forgetProgress } from '../services/progressService';
import { STORAGE_TIMEOUT, withTimeout } from '../services/storageTimeout';
import { adoptSound, forgetSound } from './soundStore';

interface ProfileState {
  storage: 'loading' | 'available' | 'unavailable';
  profiles: Profile[];
  activeProfileId: string | null;
}

export const useProfileStore = create<ProfileState>(() => ({
  storage: 'loading',
  profiles: [],
  activeProfileId: null,
}));

// Uma falha de verdade, diferente da demora: o aviso não sai mais.
let failed = false;

// Qualquer falha, inclusive do import() do banco. O app segue com o que está em
// memória, e a tela avisa que nada será salvo.
function unavailable(error: unknown): void {
  failed = true;
  console.error(error);
  useProfileStore.setState({ storage: 'unavailable' });
}

export async function initProfiles(): Promise<void> {
  // Sem resposta no prazo, avisa e libera as telas. A leitura continua: um
  // aparelho lento não pode parecer que perdeu os perfis.
  const late = setTimeout(
    () => useProfileStore.setState({ storage: 'unavailable' }),
    STORAGE_TIMEOUT,
  );
  try {
    const loaded = await loadProfiles();
    // O que foi criado ou escolhido durante a leitura continua valendo.
    useProfileStore.setState((state) => ({
      // Uma gravação pode ter falhado enquanto a leitura não terminava.
      storage: failed ? 'unavailable' : 'available',
      profiles: [
        ...loaded.profiles,
        ...state.profiles.filter(
          (added) => !loaded.profiles.some((saved) => saved.id === added.id),
        ),
      ],
      activeProfileId: state.activeProfileId ?? loaded.activeProfileId,
    }));
  } catch (error) {
    unavailable(error);
  } finally {
    clearTimeout(late);
  }
}

/** A memória muda primeiro: a tela não espera o armazenamento. */
export async function addProfile(input: ProfileInput): Promise<void> {
  const profile: Profile = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  useProfileStore.setState((state) => ({
    profiles: [...state.profiles, profile],
    activeProfileId: profile.id,
  }));
  await saveProfile(profile).catch(unavailable);
}

export async function chooseProfile(id: string): Promise<void> {
  useProfileStore.setState({ activeProfileId: id });
  await saveActiveProfile(id).catch(unavailable);
}

export async function editProfile(
  id: string,
  changes: ProfileInput,
): Promise<void> {
  useProfileStore.setState((state) => ({
    profiles: state.profiles.map((profile) =>
      profile.id === id ? { ...profile, ...changes } : profile,
    ),
  }));
  await updateProfile(id, changes).catch(unavailable);
}

// Para apagar, a ordem se inverte: primeiro o aparelho, depois a tela. Um perfil
// que some e volta na próxima abertura é pior do que um aviso.
async function confirmed(work: Promise<void>): Promise<boolean> {
  try {
    await withTimeout(work);
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

/** false: o aparelho não confirmou, e nada muda na tela. */
export async function removeProfile(id: string): Promise<boolean> {
  if (!(await confirmed(deleteProfile(id)))) return false;
  forgetProgress(id);
  useProfileStore.setState((state) => ({
    profiles: state.profiles.filter((profile) => profile.id !== id),
    activeProfileId:
      state.activeProfileId === id ? null : state.activeProfileId,
  }));
  return true;
}

/** false: o aparelho não confirmou a troca, e a tela não muda. */
export async function restoreBackup(backup: Backup): Promise<boolean> {
  // import() dinâmico: a cópia usa os textos do episódio, que não pesam na
  // abertura.
  const work = import('../services/backupService').then(({ replaceAllData }) =>
    replaceAllData(backup),
  );
  if (!(await confirmed(work))) return false;
  forgetProgress();
  adoptSound(backup.settings.sound);
  useProfileStore.setState({
    // Na ordem em que a próxima abertura vai ler.
    profiles: backup.profiles
      .map(({ id, nickname, avatar, createdAt }) => ({
        id,
        nickname,
        avatar,
        createdAt,
      }))
      .sort((a, b) => a.createdAt - b.createdAt),
    activeProfileId: backup.activeProfileId,
  });
  // Como ao criar um perfil: pede para o navegador não apagar sozinho.
  navigator.storage?.persist?.().catch(console.warn);
  return true;
}

export async function eraseAllData(): Promise<boolean> {
  if (!(await confirmed(deleteAllData()))) return false;
  forgetProgress();
  forgetSound();
  useProfileStore.setState({ profiles: [], activeProfileId: null });
  return true;
}
