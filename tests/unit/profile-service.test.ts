import { describe, expect, it } from 'vitest';
import {
  NICKNAME_MAX,
  normalizeNickname,
} from '../../src/services/profileService.ts';

describe('normalizeNickname', () => {
  it('apara as pontas e junta espaços repetidos', () => {
    expect(normalizeNickname('  Ana   Lu ')).toBe('Ana Lu');
  });

  it.each(['', '   ', '\t\n'])('recusa apelido vazio (%j)', (input) => {
    expect(normalizeNickname(input)).toBeNull();
  });

  it('aceita 20 caracteres e recusa 21', () => {
    expect(NICKNAME_MAX).toBe(20);
    expect(normalizeNickname('a'.repeat(20))).toBe('a'.repeat(20));
    expect(normalizeNickname('a'.repeat(21))).toBeNull();
  });

  it('conta o tamanho depois de juntar os espaços', () => {
    expect(normalizeNickname(`  ${'a'.repeat(20)}  `)).toBe('a'.repeat(20));
  });
});
