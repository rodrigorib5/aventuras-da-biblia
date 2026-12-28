import Dexie, { type EntityTable } from 'dexie';
import type { Profile } from '../services/profileService';

export interface Setting {
  key: string;
  value: string;
}

// O nome do banco, as chaves e o formato de Profile ficam nos aparelhos: mudar
// exige uma nova version() com migração, nunca editar a 1.
export const db = new Dexie('aventuras-da-biblia') as Dexie & {
  profiles: EntityTable<Profile, 'id'>;
  settings: EntityTable<Setting, 'key'>;
};

db.version(1).stores({ profiles: 'id, createdAt', settings: 'key' });
