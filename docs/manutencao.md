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

| O quê                | Valor atual                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| Banco                | `aventuras-da-biblia`, versão 1 ([db.ts](../src/database/db.ts)); mudar pede uma nova `version()`       |
| Tabelas              | `profiles` (`id`, `createdAt`) e `settings` (`key`)                                                     |
| Chaves de `settings` | `activeProfileId`, `sound`, `noeProgress:<id>`, `noeActivities:<id>`; sem perfil, `<id>` é `sem-perfil` |
| Manifesto            | `id`, `start_url` e `scope` iguais a `/aventuras-da-biblia/`; mudar cria outro app                      |
| Figuras dos perfis   | Os ids de `AVATAR_IDS` ([profileService.ts](../src/services/profileService.ts))                         |
| Fases                | O progresso é a quantidade concluída, de 0 a 6: inserir, tirar ou reordenar fases muda o sentido        |
| Atividades           | Os ids `monte-arca` e `pares`                                                                           |

**Arquivo de cópia.** Um campo, uma atividade ou uma figura nova aumenta o
`formatVersion` ([backupService.ts](../src/services/backupService.ts)), e o app
continua lendo as versões antigas. Sem isso, um app antigo diria que o arquivo
novo está estragado, em vez de dizer que é de uma versão mais nova.

## Acrescentar um episódio

Ainda **não há estrutura para mais de um episódio**: telas, progresso, cópia e
presentes são de Noé. Um segundo episódio pede:

1. conteúdo e desafios em `src/content/`, com o registro de revisão próprio e os
   campos que [storySchema.ts](../src/content/storySchema.ts) exige;
2. cenas em `src/game/modules/` e telas em `src/features/`;
3. chaves de progresso e atividades próprias, sem mexer nas de Noé;
4. `formatVersion` 2 da cópia, lendo também a 1;
5. regras de presentes em [rewards.ts](../src/services/rewards.ts);
6. os scripts de narração e de documento do revisor;
7. revisão bíblico-teológica humana antes de tirar o aviso de rascunho.

## Narração e documento do revisor

- Mudou um texto narrado? `npm run narration` (veja as variáveis no
  [README](../README.md#comandos); o ambiente Python fica fora do repositório). Só
  mudou a pronúncia: apague o mp3 antes.
- Mudou texto, referência ou resposta? `npm run review-doc` e grave o documento
  junto. O código muda, uma aprovação anterior deixa de valer e
  [lancamento.md](lancamento.md) precisa do código novo.
- [noe-review.ts](../src/content/noe-review.ts) só é mudado por um revisor humano.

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
