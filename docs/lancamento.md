# Lista de lançamento

**O app está no ar como rascunho.** As histórias "Noé e a arca", "Moisés e o
êxodo", "Davi, pastor e rei" e "Daniel, fiel a Deus" **não passaram por revisão
bíblico-teológica** e não estão aprovadas.

Para cada uma deixar de ser rascunho falta a revisão: um revisor lê o documento
dela e uma pessoa registra o resultado, como a última seção do documento
explica. Só isso tira o aviso daquela história.

| História         | Documento para o revisor               | Código do texto |
| ---------------- | -------------------------------------- | --------------- |
| Noé e a arca     | [revisao-noe.md](revisao-noe.md)       | `cf5e3e2dbfba`  |
| Moisés e o êxodo | [revisao-moises.md](revisao-moises.md) | `be4a4eda3c94`  |
| Davi             | [revisao-davi.md](revisao-davi.md)     | `ec61119fd441`  |
| Daniel           | [revisao-daniel.md](revisao-daniel.md) | `169ae620cd41`  |

**Davi está no ar como rascunho e não foi revisado.** O roteiro dele foi
aprovado pelo responsável pelo projeto, o que não é revisão bíblico-teológica.
Falta para ele:

- a revisão bíblico-teológica de uma pessoa (DAV-09), com
  [revisao-davi.md](revisao-davi.md);
- os desenhos definitivos de Jessé, Samuel, os irmãos, o soldado, Jônatas, o
  levita, Natã, Davi idoso e os objetos em SVG
  ([como trocar](manutencao.md#trocar-um-desenho-provisório));
- jogar as sete fases em aparelhos reais, com o som ligado e sem internet.

A voz de Davi já é a definitiva, gravada no ElevenLabs. Se o revisor pedir uma
mudança de texto, a fala tem de ser gravada de novo.

**Daniel está no ar como rascunho e não foi revisado.** Falta para ele:

- o responsável pelo projeto confirmar o roteiro, escrito com ele ausente;
- a revisão bíblico-teológica de uma pessoa (DAN-09), com
  [revisao-daniel.md](revisao-daniel.md);
- a voz definitiva: a atual é do Piper, e os quatro blocos de falas para gravar
  estão separados em `.planning/falas-daniel/`, fora do repositório;
- avaliar os desenhos, feitos em código, e trocar os que não agradarem
  ([como trocar](manutencao.md#trocar-um-desenho-provisório));
- jogar as seis fases em aparelhos reais, com o som ligado e sem internet, e
  conferir que a fornalha, a escrita na parede e os leões não assustam.

As fases 1 e 4 de Noé ganharam três toques cada, e a voz pode pedir o toque:
o documento de Noé passou a dizer isso, e o código dele mudou. Quem for aprovar
deve ver as duas fases no app.

Antes de recomendar o app a outras famílias, convém fechar também os demais
itens pendentes.

Cada item tem um destes estados:

- **Teste:** um teste automático confere antes de cada publicação.
- **No ar:** conferido no endereço público.
- **Pendente:** só uma pessoa pode conferir, e ainda não conferiu.

| Item                                                        | Estado       | Evidência                                                                                                                                             |
| ----------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| As quatro histórias se jogam inteiras sem rede              | Teste, no ar | [episode.spec.ts](../tests/e2e/pwa/episode.spec.ts), que também roda contra o endereço público                                                        |
| Fluxo principal em Chromium, Firefox e WebKit               | Teste        | [main-flow.spec.ts](../tests/e2e/pwa/main-flow.spec.ts)                                                                                               |
| Guardar, apagar e restaurar os dados                        | Teste, no ar | [backup.spec.ts](../tests/e2e/backup.spec.ts) e `episode.spec.ts`                                                                                     |
| Nada é enviado; sem links para fora                         | Teste, no ar | [privacy.spec.ts](../tests/e2e/privacy.spec.ts); [privacidade.md](privacidade.md)                                                                     |
| Voltar do aparelho volta dentro do app                      | Teste, no ar | [back.spec.ts](../tests/e2e/back.spec.ts), por comando do navegador                                                                                   |
| Instalável e preparado para uso sem internet                | Teste, no ar | [install.spec.ts](../tests/e2e/pwa/install.spec.ts), no Chromium                                                                                      |
| Abertura rápida em aparelho e rede fracos                   | Teste        | [speed.spec.ts](../tests/e2e/pwa/speed.spec.ts), com os tempos abaixo                                                                                 |
| Tamanho dentro do orçamento                                 | Teste        | `npm run size` e [size-budget.json](../size-budget.json)                                                                                              |
| Aviso de rascunho enquanto não há aprovação                 | Teste, no ar | [noe.spec.ts](../tests/e2e/noe.spec.ts), [stories.spec.ts](../tests/e2e/stories.spec.ts) e os testes de conteúdo em [tests/unit](../tests/unit)       |
| Perfis e progresso continuam depois de atualizar            | No ar        | Perfis criados em uma versão e conferidos na seguinte, em um Chromium de teste; mais [update.spec.ts](../tests/e2e/pwa/update.spec.ts) no build local |
| Aparelhos reais (Android, iPhone ou iPad, Windows, teclado) | **Pendente** | Roteiro em [aparelhos.md](aparelhos.md)                                                                                                               |
| Uso com crianças de 4 a 6 anos, nas quatro histórias        | **Pendente** | Parte "Com a criança" do [roteiro](aparelhos.md)                                                                                                      |
| Revisão bíblico-teológica                                   | **Pendente** | Os quatro documentos e códigos acima                                                                                                                  |
| Acessibilidade e linguagem revistas com adultos             | **Pendente** | Inclui leitor de tela na proteção de adulto, nunca testado                                                                                            |
| Direção visual, nome do mundo, arte e voz finais            | **Pendente** | Os desenhos atuais são provisórios; a narração é do ElevenLabs (a de Daniel, do Piper) e falta ouvi-la em aparelho real                               |

## Tempos de abertura

Medidos na máquina de desenvolvimento, com o processador 4 vezes mais lento e um
enlace de 1,6 Mb/s com 150 ms dividido por todos os arquivos. Não são tempos de um
aparelho real.

| O quê                                  | Medido        | Meta     | O teste reprova acima de |
| -------------------------------------- | ------------- | -------- | ------------------------ |
| Primeira abertura até a tela inicial   | 1,0 a 1,2 s   | 3 s      | 5 s                      |
| Primeira cena pronta, desde a abertura | 12 a 13 s     | sem meta | 25 s                     |
| "Pronto para usar sem internet"        | cerca de 85 s | sem meta | sem limite               |
| Reabrir com o app guardado             | 0,3 a 0,4 s   | 1,5 s    | 2,5 s                    |

O app inteiro guardado para uso sem internet tem cerca de 14,7 MiB, a maior parte
narração, baixados seis arquivos por vez. Nesse enlace lento, ficar pronto leva
perto de um minuto e meio; a tela inicial e o jogo não esperam por isso, mas a
primeira cena divide o enlace com o que está sendo guardado.
