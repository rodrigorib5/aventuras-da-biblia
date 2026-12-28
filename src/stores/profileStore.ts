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

export async function initProfiles(): Promise<void> {
  const loaded = await loadProfiles();
  // O que foi criado ou escolhido durante a leitura continua valendo.
  useProfileStore.setState((state) => ({
    storage: 'available',
    profiles: [
      ...loaded.profiles,
      ...state.profiles.filter(
        (added) => !loaded.profiles.some((saved) => saved.id === added.id),
      ),
    ],
    activeProfileId: state.activeProfileId ?? loaded.activeProfileId,
  }));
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
  await saveProfile(profile);
}

export async function chooseProfile(id: string): Promise<void> {
  useProfileStore.setState({ activeProfileId: id });
  await saveActiveProfile(id);
}
