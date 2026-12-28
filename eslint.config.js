import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// NFR-008: a cena não acessa dados nem a interface; ela só emite GameEvent.
const BOUNDARY_MESSAGE =
  'src/game não acessa dados nem a interface: emita um GameEvent e trate-o no app React (NFR-008).';

// Pega o pacote ou a pasta em qualquer posição do caminho, inclusive em imports
// relativos como ../../services/x, e a raiz do React (main).
const BOUNDARY_IMPORTS =
  '(^|/)(app|services|stores|database|features|offline)(/|$)|(^|/)main(\\.tsx)?$|^(dexie|zustand|react|react-dom)(/|$)';

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },
  {
    files: ['src/**/*.tsx'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/game/**/*.{ts,tsx}'],
    // Sem declarar window e self, o ESLint não vê window.localStorage.
    languageOptions: { globals: globals.browser },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ regex: BOUNDARY_IMPORTS, message: BOUNDARY_MESSAGE }],
        },
      ],
      // A regra acima não olha import() dinâmico. O seletor não aceita "/" literal.
      'no-restricted-syntax': [
        'error',
        {
          selector: `ImportExpression[source.value=/${BOUNDARY_IMPORTS.replaceAll('/', '\\u002F')}/]`,
          message: BOUNDARY_MESSAGE,
        },
        // Com o caminho montado na hora, não há como conferir o destino.
        {
          selector: "ImportExpression[source.type!='Literal']",
          message: BOUNDARY_MESSAGE,
        },
        // O JSX importa o React sem nenhum import no arquivo.
        { selector: 'JSXElement, JSXFragment', message: BOUNDARY_MESSAGE },
      ],
      'no-restricted-globals': [
        'error',
        {
          // O carregador do Phaser continua valendo para os assets.
          globals: [
            'indexedDB',
            'localStorage',
            'sessionStorage',
            'caches',
            'fetch',
          ].map((name) => ({ name, message: BOUNDARY_MESSAGE })),
          // Também barra window.localStorage e globalThis.indexedDB.
          checkGlobalObject: true,
        },
      ],
    },
  },
);
