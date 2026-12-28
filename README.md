# Aventuras da Bíblia

Aventuras bíblicas em 2D para crianças de 4 a 6 anos, usadas com um adulto.

Endereço público: <https://rodrigorib5.github.io/aventuras-da-biblia/>

Hoje o app pode ser instalado e abre sem internet, tem perfis locais (apelido e
avatar), uma área dos responsáveis provisória e uma cena de teste: toque na
estrela e a contagem aparece na interface. Ainda não há conteúdo bíblico nem
progresso salvo.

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

## Perfis

Cada criança pode ter um perfil, criado na própria tela inicial: um apelido de
até 20 caracteres e um entre seis avatares. O app não pede nome completo, idade,
foto, e-mail nem cadastro, e o último perfil escolhido é lembrado.

Os perfis ficam só no aparelho, no IndexedDB do navegador (banco
`aventuras-da-biblia`); nada é enviado a lugar nenhum. **Limpar os dados do
navegador ou do app apaga os perfis**, e não há cópia em outro lugar. No iPhone
e no iPad, o app instalado não enxerga os perfis criados no Safari.

Se o aparelho não guardar dados (armazenamento bloqueado ou cheio), o app abre e
o jogo funciona, com um aviso de que os perfis não serão salvos.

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
3. `smoke`: espera o endereço público mostrar a versão do commit (até 10
   minutos) e roda o `npm run test:e2e` contra ele.

O resumo de cada execução mostra os tamanhos comparados ao orçamento.

Se o `smoke` falhar, a versão nova **já está no ar**. Veja no log o que falhou.
Se for falha de rede, rode o job de novo; se for defeito do app, volte atrás
revertendo o commit e publicando de novo:

```sh
git revert <commit>
git push origin main
```

## Pastas

```text
public/          arquivos copiados como estão
scripts/         orçamento de tamanho e ícones
src/app/         raiz do app React
src/database/    banco Dexie (só os serviços o usam)
src/features/    telas (home, game, profiles, parents, install, offline)
src/game/        Phaser: adapter, eventos e módulos de jogo
src/offline/     Service Worker e registro
src/services/    regras e persistência de perfis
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
isso ([eslint.config.js](eslint.config.js)), barrando em `src/game`:

- imports de `app`, `main`, telas, serviços, stores, banco, `offline`, React,
  Dexie e Zustand;
- `import()` com caminho que não seja um texto fixo;
- JSX;
- `indexedDB`, `localStorage`, `sessionStorage`, `caches` e `fetch` (os assets
  são carregados pelo carregador do Phaser).

## Orçamento de tamanho

Os limites ficam em [size-budget.json](size-budget.json), em KiB:

| Chave          | O que mede                                                        |
| -------------- | ----------------------------------------------------------------- |
| `initialGzip`  | JS e CSS citados no `index.html`, com gzip                        |
| `jsGzip`       | Todo o JS (`.js` e `.mjs`), com gzip                              |
| `cssGzip`      | Todo o CSS, com gzip                                              |
| `images`       | `.svg`, `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.avif`         |
| `spritesheets` | Imagens com nome terminado em `-sheet`                            |
| `audio`        | `.mp3`, `.ogg`, `.opus`, `.m4a`, `.aac`, `.wav`, `.webm`, `.flac` |
| `other`        | O que não cai acima (HTML, manifest, extensão nova)               |
| `total`        | Todos os arquivos do `dist/`, sem compressão                      |

Nomeie spritesheets com o sufixo `-sheet` (por exemplo, `noe-sheet.png`) para
contarem no limite certo; o hash que o Vite acrescenta aos arquivos importados
é reconhecido. `npm run size` falha quando um limite é excedido ou
está faltando. Para mudar um limite, edite o número no `size-budget.json` e
explique o motivo no commit.

## Versões

As dependências têm versão exata.

- **Phaser 3.90.0**: é a base definida no documento mestre. Passar para o 4.x
  muda todas as cenas.
- **TypeScript 6.0.x**: o typescript-eslint ainda não suporta o TypeScript 7.
