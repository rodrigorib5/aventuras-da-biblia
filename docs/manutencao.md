# Manutenção

## Publicar e conferir

1. `npm run check` e `npm run test:e2e`.
2. Commit e push na `main`. O CI testa, publica e roda os testes contra o endereço
   público (veja [Publicação](../README.md#publicação)).
3. `gh run watch`, até o fim. A versão no fim da Área dos responsáveis deve ser a
   do commit.

## Voltar atrás

```sh
git revert <commit>
git push origin main
```

Isso publica o código anterior como uma versão nova. Os aparelhos a recebem como
qualquer atualização. Se a versão com defeito já gravou dados em um formato novo,
a anterior precisa saber lê-los: veja a seção seguinte.

## O que está gravado nos aparelhos

Não mude sem escrever a migração e testá-la a partir de dados antigos:

| O quê                | Valor atual                                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Banco                | `aventuras-da-biblia`, versão 1 ([db.ts](../src/database/db.ts)); mudar pede uma nova `version()`                                                                                                   |
| Tabelas              | `profiles` (`id`, `createdAt`) e `settings` (`key`)                                                                                                                                                 |
| Chaves de `settings` | `activeProfileId`, `sound`, `noeProgress:<id>`, `noeActivities:<id>`, `moisesProgress:<id>`, `moisesActivities:<id>`, `daviProgress:<id>`, `daviActivities:<id>`; sem perfil, `<id>` é `sem-perfil` |
| Manifesto            | `id`, `start_url` e `scope` iguais a `/aventuras-da-biblia/`; mudar cria outro app                                                                                                                  |
| Figuras dos perfis   | Os ids de `AVATAR_IDS` ([profileService.ts](../src/services/profileService.ts))                                                                                                                     |
| Fases                | O progresso é a quantidade concluída (Noé 0 a 6, Moisés 0 a 7): inserir, tirar ou reordenar fases muda o sentido                                                                                    |
| Atividades           | Noé: `monte-arca` e `pares`; Moisés: `monte-arbusto` e `pares-saida`; Davi: `monte-templo`                                                                                                          |

**Arquivo de cópia.** Está no formato 2. Um campo, uma história, uma atividade
ou uma figura nova aumenta o `formatVersion`
([backupService.ts](../src/services/backupService.ts)), e o app continua lendo as
versões antigas, cada uma com a sua conferência campo a campo. Sem isso, um app
antigo diria que o arquivo novo está estragado, em vez de dizer que é de uma
versão mais nova. O arquivo
[copia-formato-1.json](../tests/fixtures/copia-formato-1.json) foi baixado do app
no ar antes de Moisés: não o edite nem o refaça.

Enquanto a história de Davi está em construção, o progresso dela fica no aparelho
mas **não entra na cópia**, e restaurar uma cópia o apaga.

## Trocar um desenho provisório

Em Davi, ainda são provisórios Jessé, Samuel, os irmãos, o soldado de Israel,
Jônatas, o levita, Natã, Davi idoso e os objetos em SVG. Salomão e o templo vêm
das folhas do responsável pelo projeto (os pés de Salomão são emendados, por
`make-art-davi-0904.py`, na pasta da fase). Para trocar:

- **Pessoa:** substitua o arquivo de mesmo nome em `public/art/` (WebP de
  400 x 400, fundo transparente, pés a 93,5% da altura). Nada mais muda.
- **Objeto em SVG** ([davi.ts](../src/art/davi.ts)): ponha o WebP em
  `public/art/` e mude o nome de `DAVI_ART` para `PICTURES.davi`, em
  [art.ts](../src/art/art.ts).

## Alvo sem fala, som e presente fora do caminho

Três opções que Davi usa, sem mudar as outras histórias:

- Um alvo de atividade sem `say` não muda a narração nem o painel. Quem não lê
  ainda precisa ouvir o que fazer depois: ponha a instrução na fala do último.
- `sound` no alvo toca um som de
  [animalSounds.ts](../src/features/episode/animalSounds.ts), se "Efeitos"
  estiver ligado.
- `trail: false` no presente o tira do caminho do mapa, que só tem dois
  lugares. Ele continua a ser entregue e guardado.

## Fase sem desafio

Uma fase sem perguntas e sem jogo vai da cena direto para o cartão. Se a
celebração dela for sóbria, a tela também espera a voz a cada passo
([phaseFlow.ts](../src/services/phaseFlow.ts)). A cena dessa fase precisa de
`waitsForVoice` ([base.ts](../src/game/modules/base.ts)): só mostra o próximo
alvo quando o app manda `RELEASE`. Um sem o outro trava a cena ou deixa o toque
cortar a narração.

## Acrescentar um episódio

Os passos que o episódio de Moisés usou:

1. Conteúdo em `src/content/<historia>.ts` e desafios em `<historia>-quiz.ts`,
   no tipo [episode.ts](../src/content/episode.ts), com o registro
   `<historia>-review.ts` em `draft` e os campos que
   [storySchema.ts](../src/content/storySchema.ts) exige.
2. O id em `StoryId` e a entrada em [episodes.ts](../src/content/episodes.ts)
   (textos, cena do Phaser, aparência, presentes e falas das telas); o nome e o
   registro em [storyIndex.ts](../src/content/storyIndex.ts), que a abertura usa
   sem trazer os textos.
3. O nome falado da história (`nameLines` em `moises.ts`). Uma fala nova em um
   arquivo de Noé mudaria o código do texto dele.
4. Fases em `PHASES` ([progressService.ts](../src/services/progressService.ts)):
   as chaves saem do id, sem mexer nas que já existem.
5. Cena em `src/game/modules/<historia>/`, carregada só ao abrir uma fase.
6. Desenho do início em [TitleArt.tsx](../src/features/home/TitleArt.tsx), os da
   escolha em [StoryPicker.tsx](../src/features/episode/StoryPicker.tsx), o do
   catálogo e os das pessoas nas telas.
7. A cópia: registro da história, `formatVersion` seguinte e a leitura das
   anteriores; o nome das atividades no painel de progresso.
8. Os scripts de narração e de documento do revisor, e um arquivo de teste de
   conteúdo como [moises-content.test.ts](../tests/unit/moises-content.test.ts).
9. Um teste próprio que joga a história inteira sem rede
   ([episode.spec.ts](../tests/e2e/pwa/episode.spec.ts)); se uma parte do CI
   passar de 10 minutos, aumente o número de partes de `e2e` e `smoke`.
10. Revisão bíblico-teológica humana antes de tirar o aviso de rascunho.

Com três histórias, o início, a escolha e o espaço das telas baixas precisam ser
desenhados de novo: hoje foram medidos com duas.

## Narração e documento do revisor

- Mudou um texto narrado? `npm run narration` (veja as variáveis no
  [README](../README.md#comandos); o ambiente Python fica fora do repositório). Só
  mudou a pronúncia: apague o mp3 antes.
- Mudou texto, referência ou resposta? `npm run review-doc` e grave o documento
  junto. O código muda, uma aprovação anterior deixa de valer e
  [lancamento.md](lancamento.md) precisa do código novo.
- [noe-review.ts](../src/content/noe-review.ts) e
  [moises-review.ts](../src/content/moises-review.ts) só são mudados por um
  revisor humano.

## Atualizar dependências e actions

- As versões são exatas. Atualize uma por vez (`npm install <pacote>@<versão>`) e
  rode `npm run check`, `npm run test:e2e` e `npm run test:browsers`.
- Ao atualizar o Playwright, os motores mudam: atualize a tabela de
  [navegadores.md](navegadores.md).
- As actions de [deploy.yml](../.github/workflows/deploy.yml) estão fixadas pelo
  SHA do commit, com a versão em comentário. Troque os dois juntos
  (`gh api repos/<dono>/<action>/commits/<tag> --jq .sha`).
- A versão do Node fica em [.nvmrc](../.nvmrc).

## Orçamento e velocidade

Mude [size-budget.json](../size-budget.json) só quando um conteúdo novo precisar, e
explique no commit. Se a tela inicial passar do limite, veja primeiro o que entrou
no JS inicial: as outras telas são carregadas sob demanda. Os tempos de
[speed.spec.ts](../tests/e2e/pwa/speed.spec.ts) aparecem no log do CI; compare
antes de afrouxar um limite.

## Pontos conhecidos, não resolvidos

| Ponto                                                                                                        | Por que ficou                                                              |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| A cena não tem prazo: se o desenho nunca ficar pronto, fica "Carregando…", sem os botões da atividade        | Falhas com erro já são tratadas; um prazo poderia cortar um aparelho lento |
| Se a voz de reserva não avisar fim nem erro, o botão fica em "Pausar"                                        | Não observado; exige que o mp3 também tenha falhado                        |
| Se o armazenamento demorar mais de 5 s, o que for jogado antes de os perfis aparecerem conta como sem perfil | Só em aparelho muito lento; a tela avisa que não está guardando            |
| Outra aba aberta pode regravar o número do progresso de um perfil removido, sem o apelido                    | Risco aceito: não identifica ninguém                                       |
| Leitor de tela na proteção de adulto não foi testado                                                         | Precisa de uma pessoa; está no [roteiro](aparelhos.md)                     |
| O código do texto do revisor não cobre desenhos, nomes dentro do mapa e botões                               | O documento pede que o revisor também jogue o app                          |
| A política de conteúdo não cobre o Service Worker nem impede outra página de emoldurar o app                 | Limite do GitHub Pages; veja [privacidade.md](privacidade.md)              |
