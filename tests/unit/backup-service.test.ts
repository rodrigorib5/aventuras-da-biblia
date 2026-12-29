import { describe, expect, it } from 'vitest';
import { parseBackup, type Backup } from '../../src/services/backupService.ts';

const sample = (): Backup => ({
  app: 'aventuras-da-biblia',
  formatVersion: 1,
  exportedAt: '2026-12-29T12:34:56.789Z',
  activeProfileId: 'a1',
  profiles: [
    {
      id: 'a1',
      nickname: 'Ana',
      avatar: 'sheep',
      createdAt: 1_000,
      noe: { progress: null, activities: [] },
    },
    {
      id: 'b2',
      nickname: 'Bia da Silva',
      avatar: 'lion',
      createdAt: 2_000,
      noe: { progress: 6, activities: ['monte-arca', 'pares'] },
    },
  ],
  withoutProfile: { progress: 0, activities: ['pares'] },
  settings: { sound: { narration: true, music: false, effects: true } },
});

describe('parseBackup', () => {
  it('aceita o texto de uma cópia e devolve tudo igual', () => {
    const backup = sample();
    expect(parseBackup(JSON.stringify(backup, null, 2))).toEqual({ backup });
  });
});
