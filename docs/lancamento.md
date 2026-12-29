# Lista de lançamento

**O app está no ar como rascunho.** O episódio "Noé e a arca" **não passou por
revisão bíblico-teológica** e não está aprovado.

Para deixar de ser rascunho falta a revisão: um revisor lê
[revisao-noe.md](revisao-noe.md) (código do texto `97ce7a025144`) e uma pessoa
registra o resultado, como a seção 8 daquele documento explica. Só isso tira o
aviso. Antes de recomendar o app a outras famílias, convém fechar também os demais
itens pendentes.

Cada item tem um destes estados:

- **Teste:** um teste automático confere antes de cada publicação.
- **No ar:** conferido no endereço público.
- **Pendente:** só uma pessoa pode conferir, e ainda não conferiu.

| Item                                                        | Estado       | Evidência                                                                                                                                             |
| ----------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| O episódio inteiro se joga sem rede                         | Teste, no ar | [episode.spec.ts](../tests/e2e/pwa/episode.spec.ts), que também roda contra o endereço público                                                        |
| Fluxo principal em Chromium, Firefox e WebKit               | Teste        | [main-flow.spec.ts](../tests/e2e/pwa/main-flow.spec.ts)                                                                                               |
| Guardar, apagar e restaurar os dados                        | Teste, no ar | [backup.spec.ts](../tests/e2e/backup.spec.ts) e `episode.spec.ts`                                                                                     |
| Nada é enviado; sem links para fora                         | Teste, no ar | [privacy.spec.ts](../tests/e2e/privacy.spec.ts); [privacidade.md](privacidade.md)                                                                     |
| Voltar do aparelho volta dentro do app                      | Teste, no ar | [back.spec.ts](../tests/e2e/back.spec.ts), por comando do navegador                                                                                   |
| Instalável e preparado para uso sem internet                | Teste, no ar | [install.spec.ts](../tests/e2e/pwa/install.spec.ts), no Chromium                                                                                      |
| Abertura rápida em aparelho e rede fracos                   | Teste        | [speed.spec.ts](../tests/e2e/pwa/speed.spec.ts), com os tempos abaixo                                                                                 |
| Tamanho dentro do orçamento                                 | Teste        | `npm run size` e [size-budget.json](../size-budget.json)                                                                                              |
| Aviso de rascunho enquanto não há aprovação                 | Teste, no ar | [noe.spec.ts](../tests/e2e/noe.spec.ts) e [noe-content.test.ts](../tests/unit/noe-content.test.ts)                                                    |
| Perfis e progresso continuam depois de atualizar            | No ar        | Perfis criados em uma versão e conferidos na seguinte, em um Chromium de teste; mais [update.spec.ts](../tests/e2e/pwa/update.spec.ts) no build local |
| Aparelhos reais (Android, iPhone ou iPad, Windows, teclado) | **Pendente** | Roteiro em [aparelhos.md](aparelhos.md)                                                                                                               |
| Uso com crianças de 4 a 6 anos                              | **Pendente** | Parte "Com a criança" do [roteiro](aparelhos.md)                                                                                                      |
| Revisão bíblico-teológica                                   | **Pendente** | [revisao-noe.md](revisao-noe.md), código `97ce7a025144`                                                                                               |
| Acessibilidade e linguagem revistas com adultos             | **Pendente** | Inclui leitor de tela na proteção de adulto, nunca testado                                                                                            |
| Direção visual, nome do mundo, arte e voz finais            | **Pendente** | Os desenhos e a voz atuais são provisórios                                                                                                            |

## Tempos de abertura

Medidos na máquina de desenvolvimento, com o processador 4 vezes mais lento e um
enlace de 1,6 Mb/s com 150 ms dividido por todos os arquivos. Não são tempos de um
aparelho real.

| O quê                                  | Medido        | Meta     | O teste reprova acima de |
| -------------------------------------- | ------------- | -------- | ------------------------ |
| Primeira abertura até a tela inicial   | 1,0 a 1,2 s   | 3 s      | 5 s                      |
| Primeira cena pronta, desde a abertura | 9 a 11 s      | sem meta | 25 s                     |
| "Pronto para usar sem internet"        | cerca de 45 s | sem meta | sem limite               |
| Reabrir com o app guardado             | 0,2 a 0,4 s   | 1,5 s    | 2,5 s                    |
