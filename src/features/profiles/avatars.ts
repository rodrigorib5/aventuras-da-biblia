import type { AvatarId } from '../../services/profileService';
import dove from './avatars/dove.svg';
import elephant from './avatars/elephant.svg';
import fish from './avatars/fish.svg';
import lion from './avatars/lion.svg';
import sheep from './avatars/sheep.svg';
import turtle from './avatars/turtle.svg';

/** Desenhos provisórios, feitos para o projeto. */
export const AVATARS: Record<AvatarId, { src: string; name: string }> = {
  sheep: { src: sheep, name: 'Ovelha' },
  lion: { src: lion, name: 'Leão' },
  dove: { src: dove, name: 'Pomba' },
  elephant: { src: elephant, name: 'Elefante' },
  fish: { src: fish, name: 'Peixe' },
  turtle: { src: turtle, name: 'Tartaruga' },
};
