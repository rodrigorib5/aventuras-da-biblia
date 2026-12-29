import { AVATAR_IDS, type AvatarId } from '../../services/profileService';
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

/**
 * O perfil guardado pode vir de outra versão, com um avatar que esta não tem.
 * Só a exibição muda: o dado fica como está.
 */
export function avatarOf(id: string): { src: string; name: string } {
  const known = (AVATAR_IDS as readonly string[]).includes(id);
  return AVATARS[known ? (id as AvatarId) : 'sheep'];
}
