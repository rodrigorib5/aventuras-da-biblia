import { create } from 'zustand';
import {
  loadProfiles,
  saveActiveProfile,
  saveProfile,
  type AvatarId,
  type Profile,
} from '../services/profileService';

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

// Qualquer falha, inclusive do import() do banco. O app segue com o que está em
// memória, e a tela avisa que nada será salvo.
function unavailable(error: unknown): void {
  console.error(error);
  useProfileStore.setState({ storage: 'unavailable' });
}

export async function initProfiles(): Promise<void> {
  try {
    const loaded = await loadProfiles();
    // O que foi criado ou escolhido durante a leitura continua valendo.
    useProfileStore.setState((state) => ({
      // Uma gravação pode ter falhado enquanto a leitura não terminava.
      storage: state.storage === 'unavailable' ? 'unavailable' : 'available',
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
  }
}

/** A memória muda primeiro: a tela não espera o armazenamento. */
export async function addProfile(input: {
  nickname: string;
  avatar: AvatarId;
}): Promise<void> {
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
