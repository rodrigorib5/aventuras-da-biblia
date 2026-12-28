# Aventuras da Bíblia

Aventuras bíblicas em 2D para crianças de 4 a 6 anos, usadas com um adulto.

Endereço público: <https://rodrigorib5.github.io/aventuras-da-biblia/>

Hoje o app tem a tela inicial e uma cena de teste: toque na estrela e a contagem
aparece na interface. Ainda não há conteúdo bíblico.

O [PROJECT.md](PROJECT.md) é o documento mestre: produto, requisitos, diretrizes
teológicas, identidade visual e arquitetura.

## Instalação e uso sem internet

- **Android (Chrome):** toque em "Instalar app" na tela do app. Se o botão não
  aparecer, use o menu de três pontos e "Adicionar à tela inicial" ou "Instalar
  app".
- **iPhone ou iPad (Safari):** toque em Compartilhar e depois em "Adicionar à
  Tela de Início".

Depois de instalar, abra o app uma vez com internet e espere aparecer "Pronto
para usar sem internet". O aparelho guarda o app inteiro (páginas, código e
imagens), e nada é buscado na rede para jogar. Uma versão nova é baixada em
segundo plano e entra quando o app é fechado e aberto de novo; nada recarrega
sozinho.

## Requisitos

Node na versão da [.nvmrc](.nvmrc) (com nvm: `nvm use`).

```sh
npm ci
```

## Comandos

| Comando            | O que faz                                                |
| ------------------ | -------------------------------------------------------- |
| `npm run dev`      | Servidor de desenvolvimento                              |
| `npm run check`    | Lint, formatação, tipos, testes, build e orçamento       |
| `npm run test:e2e` | Testes no Chromium, em retrato e paisagem, sobre o build |
| `npm run icons`    | Gera os ícones em `public/icons` a partir do favicon     |

Antes do primeiro teste E2E, instale o navegador:

```sh
npx playwright install --with-deps chromium
```

O `test:e2e` usa o `dist/` já gerado, então rode `npm run check` (ou
`npm run build`) antes. Para testar o site publicado, sem build local (o endereço
precisa terminar em `/`):

```sh
E2E_BASE_URL=https://rodrigorib5.github.io/aventuras-da-biblia/ npm run test:e2e
```

## Publicação

O workflow [deploy.yml](.github/workflows/deploy.yml) roda em cada push na
`main`, em cada pull request e por acionamento manual:

1. `check`: `npm ci`, `npm run check` e `npm run test:e2e`.
2. `deploy`: publica no GitHub Pages o mesmo `dist/` testado. Só roda na `main`
   e só se o `check` passar.

O resumo de cada execução mostra os tamanhos comparados ao orçamento.

## Pastas

```text
public/          arquivos copiados como estão
scripts/         orçamento de tamanho
src/app/         raiz do app React
src/features/    telas (home, game, parents, install, offline)
src/game/        Phaser: adapter, eventos e módulos de jogo
src/offline/     Service Worker e registro
src/stores/      estado compartilhado (Zustand)
src/styles/      CSS global
tests/unit/      Vitest
tests/e2e/       Playwright
tests/e2e/pwa/   instalação e uso sem internet
```

## Contrato entre React e Phaser

O React controla a navegação; o Phaser só cuida do que acontece dentro do canvas.

- `GameModule` (`src/game/adapters/gameAdapter.ts`): `id` e `createScene(emit)`.
  `startGame(parent, module, onEvent)` cria o jogo e devolve um `GameHandle`, com
  `destroy()`.
- `GameEvent` (`src/game/gameEvents.ts`): união tipada do que a cena pode avisar
  ao React. Hoje, `SCENE_READY`, `SCENE_FAILED` (o adapter avisa quando `init`,
  `preload` ou `create` lançam erro) e `STAR_TAPPED`.

A cena não acessa dados nem a interface: ela só emite eventos. O lint garante
isso, barrando em `src/game` os imports de serviços, stores, banco, telas, React,
Dexie e Zustand, além de `indexedDB`, `localStorage` e `sessionStorage`
([eslint.config.js](eslint.config.js)).

## Orçamento de tamanho

Os limites ficam em [size-budget.json](size-budget.json), em KiB:

| Chave          | O que mede                                   |
| -------------- | -------------------------------------------- |
| `initialGzip`  | JS e CSS citados no `index.html`, com gzip   |
| `jsGzip`       | Todo o JS, com gzip                          |
| `cssGzip`      | Todo o CSS, com gzip                         |
| `images`       | Imagens                                      |
| `spritesheets` | Imagens com nome terminado em `-sheet`       |
| `audio`        | Áudio                                        |
| `total`        | Todos os arquivos do `dist/`, sem compressão |

Nomeie spritesheets com o sufixo `-sheet` (por exemplo, `noe-sheet.png`) para
contarem no limite certo. `npm run size` falha quando um limite é excedido ou
está faltando. Para mudar um limite, edite o número no `size-budget.json` e
explique o motivo no commit.

## Versões

As dependências têm versão exata.

- **Phaser 3.90.0**: é a base definida no documento mestre. Passar para o 4.x
  muda todas as cenas.
- **TypeScript 6.0.x**: o typescript-eslint ainda não suporta o TypeScript 7.
