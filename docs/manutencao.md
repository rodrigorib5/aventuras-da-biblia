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

| O quê                | Valor atual                                                                                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Banco                | `aventuras-da-biblia`, versão 1 ([db.ts](../src/database/db.ts)); mudar pede uma nova `version()`                                                                                                                                                   |
| Tabelas              | `profiles` (`id`, `createdAt`) e `settings` (`key`)                                                                                                                                                                                                 |
| Chaves de `settings` | `activeProfileId`, `sound`, `noeProgress:<id>`, `noeActivities:<id>`, `moisesProgress:<id>`, `moisesActivities:<id>`, `daviProgress:<id>`, `daviActivities:<id>`, `danielProgress:<id>`, `danielActivities:<id>`; sem perfil, `<id>` é `sem-perfil` |
| Manifesto            | `id`, `start_url` e `scope` iguais a `/aventuras-da-biblia/`; mudar cria outro app                                                                                                                                                                  |
| Figuras dos perfis   | Os ids de `AVATAR_IDS` ([profileService.ts](../src/services/profileService.ts))                                                                                                                                                                     |
| Fases                | O progresso é a quantidade concluída (Noé 0 a 6, Moisés 0 a 7, Davi 0 a 7, Daniel 0 a 6): inserir, tirar ou reordenar fases muda o sentido                                                                                                          |
| Atividades           | Noé: `monte-arca` e `pares`; Moisés: `monte-arbusto` e `pares-saida`; Davi: `monte-templo`; Daniel: `monte-estatua`                                                                                                                                 |

**Arquivo de cópia.** Está no formato 4 (Noé, Moisés, Davi e Daniel). Um campo,
uma história, uma atividade ou uma figura nova aumenta o `formatVersion`
([backupService.ts](../src/services/backupService.ts)), e o app continua lendo as
versões antigas, cada uma com a sua lista fixa de histórias
(`FORMAT_STORIES`) e a mesma conferência campo a campo. Sem isso, um app
antigo diria que o arquivo novo está estragado, em vez de dizer que é de uma
versão mais nova. Os arquivos
[copia-formato-1.json](../tests/fixtures/copia-formato-1.json), baixado do app no
ar antes de Moisés,
[copia-formato-2.json](../tests/fixtures/copia-formato-2.json), antes de Davi, e
[copia-formato-3.json](../tests/fixtures/copia-formato-3.json), antes de Daniel,
são o que as famílias têm guardado: não os edite nem os refaça.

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

Em Daniel, os desenhos são feitos em código:

- **Pessoa:** substitua o WebP de mesmo nome em `public/art/` (o mesmo formato
  acima). Para mexer no desenho em código, edite
  [make-art-daniel.ts](../scripts/make-art-daniel.ts) e rode
  `node scripts/make-art-daniel.ts <nome>`; sem nome, ele refaz todos e apaga o
  que foi substituído à mão.
- **Objeto em SVG:** [daniel.ts](../src/art/daniel.ts).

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

Os passos que os episódios de Moisés, de Davi e de Daniel usaram:

1. Conteúdo em `src/content/<historia>.ts` e desafios em `<historia>-quiz.ts`,
   no tipo [episode.ts](../src/content/episode.ts), com o registro
   `<historia>-review.ts` em `draft` e os campos que
   [storySchema.ts](../src/content/storySchema.ts) exige. Notas que o adulto
   precisa ler antes vão em `adultNotes` (aparecem na orientação e em "Para o
   adulto"); fora de `story`, para não mudar o código do texto.
2. O id em `StoryId` e a entrada em [episodes.ts](../src/content/episodes.ts)
   (textos, cena do Phaser, aparência, presentes e falas das telas); o nome e o
   registro em [storyIndex.ts](../src/content/storyIndex.ts), que a abertura usa
   sem trazer os textos. `STORY_IDS` sai de todas as entradas: a partir daqui as
   telas oferecem a história. Para construí-la antes disso, deixe-a fora da lista.
3. O nome falado da história (`nameLine`), no arquivo dela. Uma fala nova em um
   arquivo de Noé mudaria o código do texto dele.
4. Fases em `PHASES` ([progressService.ts](../src/services/progressService.ts)):
   as chaves saem do id, sem mexer nas que já existem.
5. Cena em `src/game/modules/<historia>/`, carregada só ao abrir uma fase. Fase
   sem desafio: veja [acima](#fase-sem-desafio). Presente fora do caminho:
   `trail: false`. Os enfeites do mapa das fases são os de Noé; outra história
   traz os seus em `look.deco`, em [episodes.ts](../src/content/episodes.ts).
   Sem desenhos do responsável pelo projeto, faça-os em código, como em Daniel:
   um WebP por pessoa ([make-art-daniel.ts](../scripts/make-art-daniel.ts)) e os
   objetos em SVG ([daniel.ts](../src/art/daniel.ts)). Confira por captura de
   tela: um teste pode passar com o desenho coberto, porque os alvos respondem
   por baixo.
6. A parada no mapa da cronologia ([timeline.ts](../src/features/stories/timeline.ts)),
   o desenho do início em [TitleArt.tsx](../src/features/home/TitleArt.tsx), o da
   escolha em [StoryPicker.tsx](../src/features/episode/StoryPicker.tsx) e os das
   pessoas em "Pessoas".
7. A cópia: a história em `BACKUP_STORIES`, um `formatVersion` novo com a sua
   lista em `FORMAT_STORIES`, o nome dela no aviso de cópia antiga
   (`HEROES`, no [BackupPanel](../src/features/parents/BackupPanel.tsx)) e o das
   atividades no painel de progresso. Antes de mudar, baixe uma cópia pelo app no
   ar, com perfis inventados, e guarde em `tests/fixtures`.
8. Os scripts de narração e de documento do revisor, e um arquivo de teste de
   conteúdo como [davi-content.test.ts](../tests/unit/davi-content.test.ts).
9. Um teste próprio que joga a história inteira sem rede
   ([episode.spec.ts](../tests/e2e/pwa/episode.spec.ts)); se uma parte do CI
   passar de 10 minutos, aumente o número de partes de `e2e` e `smoke` (hoje 12).
10. Revisão bíblico-teológica humana antes de tirar o aviso de rascunho.

O início e a escolha de história foram medidos com **quatro**, com alvos de pelo
menos 60 px e sem rolar em 320x568 nem em 568x320. No início, em pé são duas
linhas de duas (e os botões do adulto, lado a lado no celular); deitado, uma
fileira. Na escolha, na menor altura deitada a coluna vira duas de dois. Uma
quinta história pede medir e redesenhar as duas telas.

## Trocar uma voz

A voz de cada história é um mp3 por fala em `public/audio/<pasta>`, com o nome do
id da fala. Regrave e substitua o arquivo de mesmo nome: nada mais muda. O
manifesto `<historia>-audio.json` guarda a assinatura do texto, e não o áudio.
Confira o tamanho com `npm run check` (o áudio tem limite de 12288 KiB: passou
de 10240 quando entrou Daniel).

## Narração e documento do revisor

- Mudou um texto narrado? `npm run narration` (veja as variáveis no
  [README](../README.md#comandos); o ambiente Python fica fora do repositório)
  refaz a fala com a voz do Piper, que serve até ela ser regravada no ElevenLabs.
  Só mudou a pronúncia: regrave o mp3.
- Mudou texto, referência ou resposta? `npm run review-doc` e grave o documento
  junto. O código muda, uma aprovação anterior deixa de valer e
  [lancamento.md](lancamento.md) precisa do código novo.
- [noe-review.ts](../src/content/noe-review.ts),
  [moises-review.ts](../src/content/moises-review.ts) e
  [davi-review.ts](../src/content/davi-review.ts) só são mudados por um revisor
  humano.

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
explique no commit (o `jsGzip`, que soma todo o JS, passou de 520 para 525 KiB
quando Daniel ficou completo). Se a tela inicial passar do limite, veja primeiro o que entrou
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
