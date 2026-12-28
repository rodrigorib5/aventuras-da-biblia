import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

/** Regras da fronteira (NFR-008) que reprovam o código num arquivo de src/game. */
async function violations(code: string, file = 'Probe.ts'): Promise<string[]> {
  const [result] = await eslint.lintText(code, {
    filePath: `src/game/modules/test/${file}`,
  });
  return result.messages
    .map((message) => message.ruleId ?? message.message)
    .filter((rule) => rule.startsWith('no-restricted-'));
}

describe('fronteira de src/game', () => {
  it.each([
    "import 'dexie';",
    "import 'zustand';",
    "import 'react';",
    "import 'react-dom/client';",
    "import '../../services/x';",
    "import '../../stores';",
    "import '../../database/db';",
    "import '../../features/home/HomeScreen';",
    "export * from '../../services/x';",
    "void import('dexie');",
    "void import('../../services/x');",
    "localStorage.getItem('a');",
    "window.localStorage.getItem('a');",
    'sessionStorage.clear();',
    "indexedDB.open('a');",
    "globalThis.indexedDB.open('a');",
    "import '../../../app/App';",
    "import '../../../offline/serviceWorker';",
    "import '../../../main';",
    "import '../../../main.tsx';",
    "void import('../../../app/App');",
    'void import(`dexie`);',
    "const path = 'dexie'; void import(path);",
    "fetch('/a');",
    "window.fetch('/a');",
    "caches.open('a');",
    "self.caches.open('a');",
  ])('barra %s', async (code) => {
    expect(await violations(code)).toHaveLength(1);
  });

  it('vale também para arquivos .tsx', async () => {
    expect(await violations("import 'react';", 'Probe.tsx')).toHaveLength(1);
  });

  // O JSX importa o React sozinho, sem nenhum import no arquivo.
  it.each(['export const a = <div />;', 'export const a = <></>;'])(
    'barra JSX: %s',
    async (code) => {
      expect(await violations(code, 'Probe.tsx')).toHaveLength(1);
    },
  );

  it.each([
    "import 'phaser';",
    "import '../../gameEvents';",
    "void import('./TestScene');",
    "import './mainScene';",
  ])('permite %s', async (code) => {
    expect(await violations(code)).toEqual([]);
  });
});
