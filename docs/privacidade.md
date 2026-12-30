# Privacidade e proteção infantil

Revisão feita sobre o código do app. Cada afirmação aponta o código ou o teste
que a sustenta. O que ainda depende de uma pessoa está marcado como pendente.

## O que fica no aparelho

| O quê                                              | Onde                                    |
| -------------------------------------------------- | --------------------------------------- |
| Apelido, figura e data de criação de cada perfil   | IndexedDB, banco `aventuras-da-biblia`  |
| Um número aleatório que identifica o perfil no app | IndexedDB, no mesmo banco               |
| Qual perfil está escolhido                         | IndexedDB, no mesmo banco               |
| Fases concluídas e atividades feitas, por história | IndexedDB, no mesmo banco               |
| Se narração, música e efeitos estão ligados        | IndexedDB, no mesmo banco               |
| Os arquivos do app, para abrir sem internet        | Armazenamento do Service Worker (cache) |

O app não usa cookies, `localStorage` nem `sessionStorage`
([privacy.spec.ts](../tests/e2e/privacy.spec.ts)). O apelido é escolhido por quem
usa; a tela pede para não usar o nome completo.

### Como apagar

- **Um perfil:** Área dos responsáveis, "Remover". Apaga o perfil, o progresso e
  os presentes dele. O que foi jogado sem escolher perfil continua.
- **Tudo:** Área dos responsáveis, "Apagar todos os dados". O app continua
  instalado.
- **Pelo navegador:** limpar os dados do site, ou desinstalar o app, também
  apaga. A tela "Dados neste aparelho" avisa disso.

## O arquivo da cópia

"Guardar uma cópia" cria um arquivo de texto nos downloads com os apelidos, as
figuras, as datas de criação, os identificadores, o progresso, as atividades, os
sons e a data da cópia
([backupService.ts](../src/services/backupService.ts)). Ele **não é cifrado**:
quem tiver o arquivo consegue ler. Só sai do aparelho se o adulto o enviar.

## Nada é enviado

- O app não tem servidor, conta, analytics nem serviço externo.
- A página publicada traz uma política de conteúdo (CSP,
  [vite.config.ts](../vite.config.ts)) que faz o navegador barrar pedidos a
  outros endereços.
- [privacy.spec.ts](../tests/e2e/privacy.spec.ts) passeia por todas as telas e
  confere que só há pedidos `GET` aos arquivos do próprio app, sem corpo e sem o
  apelido no endereço; que um `fetch`, uma imagem e um `sendBeacon` para outro
  endereço são barrados; e que nenhuma tela tem link, moldura ou janela para
  fora.
- A voz de reserva, usada quando um arquivo de narração falha, só fala com uma
  voz instalada no aparelho. Sem ela, o texto continua na tela
  ([sound.spec.ts](../tests/e2e/sound.spec.ts)). Quem diz se uma voz é local é o
  navegador.

### Limites dessa proteção

- A política vale para a página. O Service Worker, que guarda o app, não é
  coberto por ela; o código dele só busca os arquivos do próprio app
  ([sw.ts](../src/offline/sw.ts)), e o teste acima observa os pedidos dele.
- A política não impede o navegador de abrir outra página. O que garante isso é
  o app não ter links para fora, o que o teste confere.
- O GitHub Pages não permite configurar cabeçalhos, então outro site pode mostrar
  o app dentro de uma moldura. O app não tem conta nem dado que esse tipo de
  ataque aproveite.
- O navegador separa os dados pelo **endereço** (`rodrigorib5.github.io`), e não
  pela pasta. Outra página publicada no mesmo endereço, pela mesma conta, poderia
  ler o que o app guardou. Antes de publicar outro site ali, refaça esta revisão.

## O que o GitHub vê

Como qualquer site, quem o serve vê o pedido: o endereço IP, a hora e o arquivo
pedido. O GitHub informa que
[registra o IP dos visitantes do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).
O app e quem o mantém não recebem esse registro. Nada sobre a criança vai nesses
pedidos. Depois de instalado e pronto, o app joga sem internet; com internet, o
navegador ainda procura versões novas.

## Os doze itens do documento mestre (§9)

| Item                                                   | Situação            | Evidência                                                                                                                                                 |
| ------------------------------------------------------ | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Sem publicidade                                     | Conferido por teste | Nenhum pedido a outra origem ([privacy.spec.ts](../tests/e2e/privacy.spec.ts)); nenhuma biblioteca de anúncio em [package.json](../package.json)          |
| 2. Sem links externos na área infantil                 | Conferido por teste | `privacy.spec.ts` confere cada tela                                                                                                                       |
| 3. Sem chat, comentários ou conteúdo de usuários       | Conferido no código | O único texto digitado sobre a criança é o apelido, que fica no aparelho; o app não mostra conteúdo de outras pessoas                                     |
| 4. Sem cadastro online                                 | Conferido por teste | Nenhum pedido além de `GET` dos arquivos do app                                                                                                           |
| 5. Sem localização, contatos, fotos ou identificadores | Conferido no código | O app não pede localização, contatos nem câmera. O identificador do perfil é sorteado no aparelho e não sai dele. O único seletor de arquivo é o da cópia |
| 6. Sem analytics de terceiros                          | Conferido por teste | Nenhum pedido a outra origem                                                                                                                              |
| 7. A área infantil não abre páginas externas           | Conferido por teste | Nenhuma janela nova nem saída para fora em `privacy.spec.ts`                                                                                              |
| 8. Área dos responsáveis protegida, sem fingir senha   | Conferido por teste | Segurar 3 s e uma soma; a tela diz "Não é uma senha" ([parents.spec.ts](../tests/e2e/parents.spec.ts))                                                    |
| 9. Permitir apagar os dados                            | Conferido por teste | "Apagar todos os dados" e "Remover" (`parents.spec.ts`)                                                                                                   |
| 10. Explicar que limpar o navegador apaga              | Conferido por teste | Aviso em "Dados neste aparelho" ([diagnostics.spec.ts](../tests/e2e/pwa/diagnostics.spec.ts))                                                             |
| 11. Sem monetização ou compras                         | Conferido no código | Não há pagamento, loja nem item pago                                                                                                                      |
| 12. Revisar acessibilidade e linguagem com adultos     | **Pendente**        | Depende de pessoas; veja a [lista de lançamento](lancamento.md)                                                                                           |

### Sem mecânicas compulsivas

Conferido no código: não há prazo para jogar, sequência diária, vidas, pontos,
ranking, sorteio de prêmio nem notificação. Os presentes saem de uma regra fixa
([rewards.ts](../src/services/rewards.ts)). O acaso só aparece na ordem das cartas
do jogo de pares e na soma da proteção de adulto.

## Quando refazer esta revisão

Antes de acrescentar qualquer um destes:

- conta, cadastro ou login;
- sincronização ou cópia na nuvem;
- analytics, relatório de erros ou telemetria;
- qualquer serviço, fonte, vídeo ou biblioteca carregada de fora;
- link para fora, compra ou notificação;
- outro site publicado no mesmo endereço.

Coleta ou sincronização de dados exige também uma avaliação de LGPD e de proteção
de dados de crianças, feita por uma pessoa habilitada.
