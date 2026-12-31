# Aventuras da Bíblia

Aventuras bíblicas em 2D para crianças de 4 a 6 anos, usadas com um adulto.

Endereço público: <https://rodrigorib5.github.io/aventuras-da-biblia/>

Hoje o app pode ser instalado e abre sem internet. Tem perfis locais (apelido e
avatar) e quatro histórias: "Noé e a arca" e "Daniel, fiel a Deus", em seis
fases cada uma, "Moisés e o êxodo" e "Davi, pastor e rei", em sete cada uma,
todas com atividades, quatro presentes e o progresso guardado por perfil. A
criança vê as histórias e as pessoas delas em telas próprias, e a área dos
responsáveis, protegida, mostra o que cada perfil já fez e como conversar sobre
cada história.

**Nenhuma das quatro histórias passou por revisão bíblica** nem está aprovada; as
telas delas dizem isso. Os desenhos são provisórios. A narração de Noé, Moisés e
Davi é gravada no ElevenLabs; a de Daniel é provisória (Piper). O roteiro de
Daniel foi escrito com o responsável pelo projeto ausente e ainda não foi
confirmado por ele. Veja [Revisão bíblica](#revisão-bíblica).

A tela inicial tem um desenho grande para cada história, "Noé e a arca",
"Moisés e o êxodo" (Êxodo 1–14), "Davi, pastor e rei" (1 Samuel 16 a 1 Reis 8)
e "Daniel, fiel a Deus" (Daniel 1 a 6), que leva ao mapa das fases dela, e três
botões menores, cada um com o seu desenho: "Histórias", "Pessoas" e
"Presentes". Em pé os desenhos ficam em duas linhas de duas; deitado, em uma
fileira. A antiga cena de teste do motor saiu do menu e só abre pelo endereço,
com `#teste-motor` no fim.

**Estado:** publicado como rascunho. Os testes automáticos passam; aparelhos
reais, uso com crianças e revisão bíblico-teológica ainda dependem de uma pessoa.

O app não envia nada do que a criança faz: não tem conta, anúncio, compra,
ranking nem conversa, e os dados ficam no aparelho.

O [PROJECT.md](PROJECT.md) é o documento mestre: produto, requisitos, diretrizes
teológicas, identidade visual e arquitetura.

## Documentos

| Documento                                  | Para quê                                       |
| ------------------------------------------ | ---------------------------------------------- |
| [docs/lancamento.md](docs/lancamento.md)   | O que já foi conferido e o que falta           |
| [docs/aparelhos.md](docs/aparelhos.md)     | Roteiro de teste em aparelhos reais            |
| [docs/privacidade.md](docs/privacidade.md) | Revisão de privacidade e proteção infantil     |
| [docs/navegadores.md](docs/navegadores.md) | O que muda de um navegador ou aparelho a outro |
| [docs/manutencao.md](docs/manutencao.md)   | Publicar, voltar atrás, mudar formatos         |

## Instalação e uso sem internet

- **Android (Chrome):** toque em "Instalar app" na tela do app. Se o botão não
  aparecer, use o menu de três pontos e "Adicionar à tela inicial" ou "Instalar
  app".
- **iPhone ou iPad (Safari):** toque em Compartilhar e depois em "Adicionar à
  Tela de Início".

Depois de instalar, abra o app uma vez com internet e espere aparecer "Pronto
para usar sem internet". O aparelho guarda o app inteiro (páginas, código,
imagens e narração), seis arquivos por vez ([sw.ts](src/offline/sw.ts)), e nada
é buscado na rede para jogar.

## Velocidade

Em um aparelho e uma rede fracos (processador 4 vezes mais lento, 1,6 Mb/s com
150 ms), a meta é mostrar a tela inicial em até 3 s e reabrir o app em menos de
1,5 s. [speed.spec.ts](tests/e2e/pwa/speed.spec.ts) mede e escreve os tempos; os
valores medidos estão em [docs/lancamento.md](docs/lancamento.md#tempos-de-abertura).

## Atualização

Uma versão nova é baixada em segundo plano e fica esperando. Ela chega ao
aparelho de duas formas, e nenhuma apaga os perfis:

- na Área dos responsáveis aparece "Há uma versão nova do app."; o botão
  "Atualizar" troca a versão e recarrega só aquela janela;
- sem tocar em nada, ela entra quando o app é fechado por completo e aberto de
  novo. A primeira abertura depois de uma publicação ainda mostra a versão
  antiga, enquanto baixa a nova.

A versão nova entra na abertura seguinte à que **terminou de baixá-la**. Por
isso ela pode aparecer só na segunda ou na terceira abertura; deixar o app
aberto uns 30 segundos, com internet, ajuda.

Nada recarrega sozinho: o aviso só existe na Área dos responsáveis, e uma outra
aba com o jogo aberto continua como está. O app procura versão nova ao abrir
essa área e quando volta a ficar visível.

## Voltar do aparelho

O botão ou gesto de voltar faz o mesmo que o botão de voltar da tela: fecha o
texto da cena aberto pelo botão, o cartão ou o painel, sai da fase para o mapa e
da tela para o início. Só na tela inicial ele sai do app
([useBackLevel.ts](src/ui/useBackLevel.ts)).

O que muda de um navegador ou aparelho para outro, e o que ainda não foi
conferido, está em [docs/navegadores.md](docs/navegadores.md).

## Diagnóstico

A Área dos responsáveis mostra:

- **Uso sem internet:** se o app está pronto, quantos arquivos estão guardados e
  o nome dos que faltam;
- **Dados neste aparelho:** se os perfis estão sendo guardados, o espaço usado e
  se há proteção contra a limpeza automática do navegador, além do botão para
  apagar todos os dados;
- **Versão:** a versão aberta.

Se faltar algum arquivo, o app deixa de dizer "Pronto" e oferece **Preparar de
novo**, que apaga a cópia guardada e baixa o app inteiro outra vez. Os perfis
ficam. O botão não apaga nada se o site não responder ou se o app estiver aberto
em outra aba ou janela.

O app não repõe só o arquivo que falta: depois de uma publicação, o servidor já
tem outra versão, e um arquivo novo dentro da cópia antiga misturaria as duas.
No protótipo, isso deixou o app sem abrir quando estava sem internet.

## Histórias e Pessoas

No início, em "Pessoas" e em "Presentes" a história se escolhe pelo desenho (nas
duas últimas: a arca, o mar aberto, a harpa ou o leão). O nome é falado ao abrir o mapa e ao trocar, e as telas
abrem na última história jogada desde que o app foi aberto (a escolha não é
gravada).

**Histórias** é um mapa da cronologia bíblica, com um caminho e seis paradas em
ordem: Noé, Moisés, Davi, Daniel, Ester e Jesus. Noé, Moisés, Davi e Daniel têm o
personagem ilustrado e se escolhem pelo toque; Ester e Jesus mostram um cadeado e "Em
breve", sem figura de pessoa. Embaixo do mapa (deitado, ao lado) aparecem, da
história escolhida, o resumo (escrito e narrado), a referência e até onde o
perfil chegou, em uma marca por fase e em palavras. O botão leva ao mapa e diz "Jogar de novo" depois de concluída; as
fases continuam abertas. A tela só lê.

**Pessoas** mostra, em Noé: Noé, sua esposa, Sem, Cam, Jafé e as esposas dos
três; em Moisés: Moisés, Arão, Miriã, Joquebede, a filha do faraó e o faraó; em
Davi: Davi, Samuel, Saul, Jônatas, Natã e Salomão; em Daniel: Daniel, os três
amigos e os reis Nabucodonosor, Belsazar e Dario. Ao
tocar em uma figura aparecem e se ouvem o nome e uma descrição curta, com a
referência. As descrições são paráfrases só do que as passagens dizem; a
aparência é ilustrativa, e nenhuma figura representa Deus. Em telas baixas a
instrução escrita sai para as figuras caberem; ela continua falada.

## Área dos responsáveis

Para entrar é preciso segurar um botão por 3 segundos e responder a uma soma
escrita por extenso. O mesmo vale para o botão "Para o adulto", no mapa, onde
fica "Recomeçar o mapa". Nada é lembrado: ao sair, a proteção volta.

É uma proteção simples, para a criança não entrar nem apagar nada sem querer.
**Não é uma senha** e não impede quem sabe ler e somar. O painel do mapa tem
"Fechar" no canto.

Depois da proteção, além de perfis, sons e diagnóstico:

- **Progresso:** uma linha por perfil, na ordem em que foram criados (e "Sem
  perfil", se alguém jogou sem escolher um), com um bloco por história: o
  estado, as fases concluídas, as atividades e os presentes. Não há soma, ordem de classificação, comparação
  nem contagem de erros. Se o aparelho não responder, o painel diz que não foi
  possível ler, e não que a criança não começou.
- **A história e a conversa:** o adulto escolhe a história (abre em Noé) e vê
  referências, objetivo, ideia central, a passagem de cada fase, a orientação,
  perguntas para conversar com a criança, o resumo e as notas de sensibilidade.
  Em Davi, a nota da fase 5, a da morte do filho e a de Urias ficam à vista na
  orientação e também em "Para o adulto", no mapa. Em Daniel, o mesmo vale para
  a nota de que Deus nem sempre livra do sofrimento.

Esses textos saem de [noe.ts](src/content/noe.ts),
[moises.ts](src/content/moises.ts), [davi.ts](src/content/davi.ts) e
[daniel.ts](src/content/daniel.ts), os mesmos que vão para os documentos do
revisor, e levam o aviso de rascunho até a aprovação de cada história. As perguntas
são só para o adulto ler: não têm áudio.

## Cópia dos dados

Na área dos responsáveis, em **Cópia dos dados**, o adulto guarda em um arquivo
o que há no aparelho e o traz de volta, neste ou em outro.

- **O que vai no arquivo** (`aventuras-da-biblia-AAAA-MM-DD.json`): os perfis,
  **com os apelidos** e avatares, o perfil escolhido, o progresso e as
  atividades de cada um nas quatro histórias (e de quem jogou sem perfil) e as
  três chaves de som. Os
  presentes não vão porque saem do progresso e das atividades. O arquivo não tem
  senha: guarde em um lugar seu.
- **Restaurar troca tudo**, sem juntar. Antes, a tela mostra o que vai entrar e o
  que vai ser apagado, avisa quando o arquivo é anterior a alguma história,
  dizendo quais ele não traz (e, se houver progresso delas no aparelho, que ele
  será apagado), oferece guardar uma cópia do que está no aparelho e pergunta de
  novo. A troca é uma transação só: se o aparelho falhar no meio, os
  dados de antes continuam.
- **É recusado, sem mudar nada,** um arquivo que não é do app, tem mais de 256
  KiB, foi alterado fora do formato (campo a mais ou a menos, valor fora da
  faixa) ou veio de uma versão mais nova do app. Não há assinatura: quem editar o
  arquivo respeitando o formato consegue restaurá-lo, e isso só alcança os dados
  do próprio aparelho.
- **Nada vai para a rede.** O arquivo é criado e lido no aparelho, e funciona sem
  internet.

O formato tem número de versão (`formatVersion`, hoje 4) e fica com as famílias:
o app grava o 4 e precisa continuar lendo o 1, anterior a Moisés, o 2, anterior
a Davi, e o 3, anterior a Daniel
([backupService.ts](src/services/backupService.ts)). Um arquivo
antigo entra inteiro, com as histórias que ele não traz não começadas; um app
antigo recusa um arquivo mais novo dizendo que ele é de uma versão mais nova.

## Sons

Na Área dos responsáveis, em **Sons**, há três chaves independentes. Elas valem
para o aparelho (não para cada perfil) e continuam como ficaram depois de fechar
o app. Começam ligadas, e "Apagar todos os dados" as liga de novo.

- **Narração:** a voz que conta a história. Desligada, nada é lido, os botões de
  ouvir somem e o texto da cena aparece sozinho para o adulto ler.
- **Música:** uma melodia original, calculada no próprio aparelho
  ([music.ts](src/features/episode/music.ts)); não há arquivo nem música de
  terceiros. Toca no mapa e nas fases alegres, mais baixa enquanto a voz fala, e
  cala nas partes sobre o juízo (em Noé, fases 1 e 4) e nas partes sérias de
  Moisés (fases 1, 4, 5 e 7), de Davi (fases 2 e 5) e de Daniel (fase 4): cena,
  desafio e cartão.
- **Efeitos:** os sons dos bichos.

Se um arquivo de narração falhar, a voz de reserva só fala com uma voz em
português **instalada no aparelho**: uma voz remota mandaria o texto ao
fabricante do navegador.

Durante a narração, a criança pode **pausar** e **tocar** do mesmo ponto, ou
**ouvir de novo** do primeiro trecho. Na voz do aparelho (o plano B quando um
arquivo falha), "Tocar" relê o trecho que foi interrompido. Tocar no desenho ou
em "Concluir fase" avança sem esperar a voz acabar.

A exceção é uma parte séria que só se ouve, sem jogo nem desafio (hoje, a fase 5
de Davi): cada alvo e o "Concluir fase" só liberam quando a voz termina. Com a
narração desligada, ou se o áudio falhar, liberam na hora. A regra está em
[phaseFlow.ts](src/services/phaseFlow.ts).

Com o app escondido ou a tela bloqueada, música e narração param; a narração só
volta com "Tocar". Se o áudio falhar, a brincadeira continua: quando não há
arquivo nem voz do aparelho, o texto aparece na tela com um aviso que pede a um
adulto para ler.

## A cena em tela cheia

Nas fases, o desenho cobre a tela inteira: céu e chão vão até as bordas, e o
quadro de 4:3 com as pessoas e os alvos usa o maior tamanho que couber sem botão
por cima ([view.ts](src/game/view.ts)). Os botões flutuam em cima e embaixo; com
o aparelho deitado, os da cena vão para o lado.

O texto narrado fica guardado. O botão **Ler o texto**, ao lado de "Mapa", abre
o cartão para o adulto; o desenho se ajusta ao espaço que sobra. O cartão também
aparece sozinho com a narração desligada, quando a fala não toca e quando o
desenho não abre. O aviso de rascunho fica sempre à vista.

## Onde tocar para seguir

Quem não lê precisa ver e ouvir onde tocar. Quando a narração que antecede
"Concluir fase" ou "Continuar" termina, a voz diz "Agora toque no botão com a
mãozinha" e uma mão aparece no botão. Ela também aparece, sem a fala, com a
narração desligada ou sem áudio. A fala só é tocada, não escrita. Com "reduzir
movimento", a mão fica parada.

## Toda fase tem o que tocar

Nenhuma fase é só narração e botão: a criança toca no desenho e vê algo mudar na
hora. Os alvos são o anel branco que pulsa, e "Ajudar" faz o mesmo toque pelo
teclado ou quando o desenho não abre. Um teste de unidade reprova qualquer cena
sem atividade, sem pessoas para buscar e sem `touches`.

`touches`, em [episodes.ts](src/content/episodes.ts), diz quantos toques sem
fala uma cena sem atividade escrita pede. São os das fases 1 (Noé anda pelo
campo) e 4 (as luzes da arca) de Noé. Eles não cortam a narração; se ela acabar
antes, a voz diz "Agora toque no círculo branco". Essa fala e a descrição dos
toques saem no documento do revisor de Noé, e a fala entra no código do texto.

Nas cenas que não são sobre o juízo, o desenho também responde fora dos alvos:
um círculo se abre no ponto tocado, e árvore, palmeira, flor, pedra, ovelha ou
sol balançam uma vez. Isso não conta, não tira a mãozinha e não corta a voz. Em
"Deus viu a terra", no dilúvio, no bebê, nas pragas e na Páscoa nada responde
fora dos alvos.

## Montar o desenho

Na fase 2 de Noé, de Moisés e de Daniel e na fase 6 de Davi, depois da cena, a criança monta
um desenho (a arca, o arbusto que pegava fogo, a estátua do sonho ou o templo): um quadro de 3 por 2, com uma peça por vez, e um toque no lugar dela. Errar só convida a tentar de
novo; depois de dois erros o lugar certo fica destacado. Não há tempo, vidas nem
pontos, e "Mapa" sai sem perder a fase já concluída.

## Achar os pares

Na fase 5 de Noé e na fase 6 de Moisés, depois da cena, vem um jogo de memória
com seis cartas: três pares, sorteados entre os da história (em Noé, leão,
elefante, girafa, ovelha e pomba; em Moisés, o que o povo levou: pão, ovelha,
boi, roupa e jarro de prata). Só há toques. Cada carta tem o desenho, o nome
falado e o nome para o leitor de tela. Duas cartas diferentes viram de volta
depois de um segundo e meio, ou já no próximo toque; depois de dois erros
seguidos, o par da carta aberta fica destacado. Não há tempo, vidas nem pontos.
Só o sorteio das cartas é aleatório
([memoryLogic.ts](src/features/episode/memoryLogic.ts)).

Em Noé ele fica na saída da arca (Gênesis 8.15–19), e não na fase dos animais,
para o dilúvio não virar uma coleta de bichos.

## Presentes

"Presentes", na tela inicial, mostra os quatro presentes da história escolhida,
do perfil escolhido; sem perfil, os do que foi jogado sem perfil. Um presente
aberto mostra o desenho e o nome; um fechado mostra uma caixa com cadeado e, ao
toque, diz em que fase se abre. A tela só lê: não há contagem, porcentagem nem
comparação entre perfis.

| História | Presente            | O que o abre                 | Na fase |
| -------- | ------------------- | ---------------------------- | ------- |
| Noé      | A arca              | montar a arca                | 2       |
| Noé      | Os animais          | achar os três pares          | 5       |
| Noé      | Folha de oliveira   | concluir a fase 5            | 5       |
| Noé      | Arco-íris           | concluir a fase 6 (história) | 6       |
| Moisés   | O cesto             | concluir a fase 1            | 1       |
| Moisés   | O arbusto em chamas | montar o arbusto             | 2       |
| Moisés   | O pão sem fermento  | achar os três pares          | 6       |
| Moisés   | O caminho no mar    | concluir a fase 7 (história) | 7       |
| Davi     | A ovelha            | concluir a fase 1            | 1       |
| Davi     | A harpa             | concluir a fase 3            | 3       |
| Davi     | O desenho do templo | montar o templo              | 6       |
| Davi     | A coroa             | concluir a fase 7 (história) | 7       |
| Daniel   | As verduras         | concluir a fase 1            | 1       |
| Daniel   | A pedra do sonho    | montar a estátua             | 2       |
| Daniel   | A janela aberta     | concluir a fase 5            | 5       |
| Daniel   | O leão quietinho    | concluir a fase 6 (história) | 6       |

Os presentes **não são gravados**: saem do progresso e das atividades por essas
regras fixas ([rewards.ts](src/services/rewards.ts)), então quem terminou Noé em
uma versão anterior já encontra a folha e o arco. Cada um é entregue uma vez:
jogar de novo uma fase funciona e não repete o presente. O mapa mostra os dois
presentes do caminho, que podem ser tocados e ouvidos quantas vezes a criança
quiser.

Em Davi, o caminho do mapa mostra a ovelha e a coroa; a harpa tem
`trail: false`, em [davi.ts](src/content/davi.ts). Em Daniel, mostra as verduras
e o leão; a janela fica fora do caminho.

As atividades feitas ficam, por perfil, nas chaves `noeActivities:<id>`,
`moisesActivities:<id>`, `daviActivities:<id>` e `danielActivities:<id>` do
depósito `settings` (um JSON como
`["monte-arca","pares"]`). "Recomeçar o mapa" apaga a chave da história do mapa e
zera o progresso dela, sem tocar nas outras: as fases se fecham e os quatro
presentes voltam a ficar fechados. Remover o perfil ou apagar todos os dados
apaga todas.

## Telas sob demanda

O mapa, a área dos responsáveis, as histórias, as pessoas e os presentes só são
baixados quando abertos,
para a tela inicial abrir leve. Os arquivos deles entram na cópia para uso sem
internet como os outros. Se um não vier, aparece "Não foi possível abrir esta
tela.", com "Recarregar" e "Início".

## Se o desenho não abrir

Se o Phaser não carregar ou a cena falhar ao iniciar, a fase mostra "Não foi
possível abrir o desenho", com o botão "Recarregar", e continua com texto, voz e
botões: "Ajudar" conta o próximo alvo, "Buscar a família" junta a próxima
pessoa, os botões dos animais falam como sempre e o último conta que a porta se
fechou. A fase se conclui e o progresso é salvo.

## Revisão bíblica

Há um documento e um registro por história:

| História           | Documento para o revisor                         | Registro                                                     |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------ |
| Noé e a arca       | [docs/revisao-noe.md](docs/revisao-noe.md)       | [src/content/noe-review.ts](src/content/noe-review.ts)       |
| Moisés e o êxodo   | [docs/revisao-moises.md](docs/revisao-moises.md) | [src/content/moises-review.ts](src/content/moises-review.ts) |
| Davi, pastor e rei | [docs/revisao-davi.md](docs/revisao-davi.md)     | [src/content/davi-review.ts](src/content/davi-review.ts)     |
| Daniel             | [docs/revisao-daniel.md](docs/revisao-daniel.md) | [src/content/daniel-review.ts](src/content/daniel-review.ts) |

Davi tem o código `ec61119fd441` e **não foi revisado**. O roteiro foi aprovado
pelo responsável pelo projeto para o app ser construído: isso não é revisão
bíblica, e o registro continua vazio.

Daniel tem o código `169ae620cd41` e **não foi revisado**. O roteiro foi escrito
com o responsável pelo projeto ausente e não foi confirmado por ele.

O estado de cada episódio fica só no registro dele. Enquanto não for `approved`
ou `published`, o app mostra "Rascunho – aguardando revisão bíblica" nas telas
do episódio, e "Rascunho" na tela inicial enquanto faltar a aprovação de alguma
história. **Só um revisor humano
muda esses arquivos.**

1. O revisor recebe o documento da história, que traz textos, falas, perguntas,
   respostas, referências, um **código do texto** e os passos do registro. Os
   de Moisés, de Davi e de Daniel têm ainda os pontos que só ele decide. Todos
   se leem direto no GitHub.
2. Se aprovar, registra no arquivo o estado, o nome que pode ser público, a data
   (AAAA-MM-DD) e o código do documento que leu.
3. O `npm run check` recusa uma aprovação sem nome, sem data, com data futura ou
   com código de outro texto, e também um campo do §4.4 vazio
   ([storySchema.ts](src/content/storySchema.ts)).

Mudou algum texto, referência ou resposta? Rode `npm run review-doc` e grave os
documentos novos junto. O teste acusa um documento desatualizado. Se o episódio
já estava aprovado, o código deixa de valer: volte o estado para
`theological_review` e peça nova revisão.

## Perfis

Cada criança pode ter um perfil, criado na própria tela inicial: um apelido de
até 20 caracteres e um entre seis avatares. O app não pede nome completo, idade,
foto, e-mail nem cadastro, e o último perfil escolhido é lembrado.

Na tela "Quem vai jogar?" só se escolhe e se cria. Na área dos responsáveis o
adulto pode:

- **editar** o apelido e o avatar, sem mudar o progresso nem o perfil escolhido;
- **remover** um perfil, o que apaga também o progresso e os presentes dele;
- **apagar todos os dados:** todos os perfis e todo o progresso. O app continua
  instalado e abrindo sem internet.

Remover e apagar perguntam antes e não podem ser desfeitos. A tela só muda
depois de o aparelho confirmar; sem confirmação em 5 segundos, ela avisa e pede
para abrir o app de novo e conferir.

Os perfis ficam só no aparelho, no IndexedDB do navegador (banco
`aventuras-da-biblia`); nada é enviado a lugar nenhum. **Limpar os dados do
navegador ou do app apaga os perfis**, e só existe outra cópia se o adulto tiver
guardado uma (veja [Cópia dos dados](#cópia-dos-dados)). No iPhone e no iPad, o
app instalado não enxerga os perfis criados no Safari.

Se o aparelho não guardar dados (armazenamento bloqueado ou cheio), o app abre e
o jogo funciona, com um aviso de que os perfis não serão salvos. O mesmo
acontece se o armazenamento não responder em 5 segundos. Se a resposta chegar
depois, os perfis e o progresso aparecem, e o aviso sai se nada tiver falhado.

## Requisitos

Node na versão da [.nvmrc](.nvmrc) (com nvm: `nvm use`).

```sh
npm ci
```

## Comandos

| Comando                 | O que faz                                                |
| ----------------------- | -------------------------------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento                              |
| `npm run check`         | Lint, formatação, tipos, testes, build e orçamento       |
| `npm run test:e2e`      | Testes no Chromium, em retrato e paisagem, sobre o build |
| `npm run test:browsers` | Fluxo principal no Firefox e no WebKit, sobre o build    |
| `npm run icons`         | Gera os ícones em `public/icons` a partir do favicon     |
| `npm run review-doc`    | Gera os documentos do revisor, um por história           |
| `npm run narration`     | Gera os áudios que faltam das histórias                  |

As falas de Noé, de Moisés e de Davi foram geradas no ElevenLabs, uma por arquivo.
As de Daniel são todas do Piper, até serem gravadas. O `narration` só refaz um
arquivo quando o texto dele muda ou o arquivo falta, e aí a fala sai na voz do
Piper: regrave-a no ElevenLabs.

As notas da harpa, o tamborim e os címbalos não são gravações: o app os
sintetiza na hora, e "Efeitos" os desliga. Os ids das falas de Davi estão em
[davi-audio.json](src/content/davi-audio.json) (ele guarda só a assinatura de
cada texto; o texto está em [davi.ts](src/content/davi.ts),
[davi-quiz.ts](src/content/davi-quiz.ts) e
[docs/revisao-davi.md](docs/revisao-davi.md)). Uma mudança de texto pedida pelo
revisor exige regravar a fala.

A fase 5 de Davi, "O pecado e o perdão", não tem brincadeira, desafio, música,
festa nem presente: conclui-se só ouvindo, com Natã e Davi na tela.

O `narration` usa o [Piper](https://github.com/OHF-Voice/piper1-gpl) com a voz
`pt_BR-cadu-medium` e exige duas variáveis: `PIPER_VENV`, um ambiente Python com
`piper-tts` e `lameenc`, e `PIPER_MODEL`, o arquivo `.onnx` da voz (com o
`.onnx.json` ao lado). Os dois ficam fora do repositório. Cada história tem a
sua pasta (`public/audio/noe`, `moises`, `davi` e `daniel`) e o seu manifesto em
`src/content`; as falas comuns ficam com as de Noé:

```sh
PIPER_VENV=~/piper/venv PIPER_MODEL=~/.cache/piper-voices/pt_BR-cadu-medium.onnx \
  npm run narration
```

Antes do primeiro teste E2E, instale o navegador:

```sh
npx playwright install --with-deps chromium
```

Para o `test:browsers`, instale também `firefox` e `webkit`. O WebKit precisa de
bibliotecas do sistema, que o `--with-deps` instala com `sudo`; sem elas, rode só
`npx playwright test --project=firefox` e deixe o WebKit para o CI.

O `test:e2e` usa o `dist/` já gerado, então rode `npm run check` (ou
`npm run build`) antes. Para testar o site publicado, sem build local (o endereço
precisa terminar em `/`):

```sh
E2E_BASE_URL=https://rodrigorib5.github.io/aventuras-da-biblia/ npm run test:e2e
```

Os testes que precisam trocar ou quebrar o servidor (preparação, cache
incompleto e atualização entre duas versões) só rodam localmente e são pulados
com `E2E_BASE_URL`.

## Publicação

O workflow [deploy.yml](.github/workflows/deploy.yml) roda em cada push na
`main`, em cada pull request e por acionamento manual:

1. `check`: `npm ci` e `npm run check`; guarda o `dist/` como o artefato
   `github-pages`.
2. `e2e`: em doze partes paralelas, baixa esse artefato e roda
   `npm run test:e2e -- --shard=N/12`, com limite de 20 minutos cada.
3. `browsers`: baixa o mesmo artefato e roda `npm run test:browsers`, o fluxo
   principal no Firefox e no WebKit, com limite de 15 minutos.
4. `deploy`: publica no GitHub Pages o mesmo `dist/` testado. Só roda na `main`
   e só se o `check`, as doze partes e o `browsers` passarem.
5. `smoke`: também em doze partes, espera o endereço público mostrar a versão do
   commit (até 10 minutos) e roda o `npm run test:e2e` contra ele.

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
docs/            lançamento, aparelhos, privacidade, navegadores, manutenção e revisão
public/          arquivos copiados como estão (art/: personagens e bichos em WebP)
scripts/         orçamento de tamanho, ícones, narração e documento de revisão
src/app/         raiz do app React
src/art/         nomes das figuras e os desenhos em SVG
src/content/     textos, falas e desafios de cada história
src/database/    banco Dexie (só os serviços o usam)
src/features/    telas (home, episode, stories, characters, collection, parents, ...)
src/game/        Phaser: adapter, eventos e cenas (modules/noe, moises, davi e daniel)
src/offline/     Service Worker e registro
src/services/    regras e persistência de perfis, progresso, presentes e cópia
src/stores/      estado compartilhado (Zustand)
src/styles/      CSS global
src/ui/          peças de tela compartilhadas (barra, ícones, confirmação)
tests/unit/      Vitest
tests/e2e/       Playwright
tests/e2e/pwa/   instalação, uso sem internet, diagnóstico e atualização
```

## Contrato entre React e Phaser

O React controla a navegação; o Phaser só cuida do que acontece dentro do canvas.

- `GameModule` (`src/game/adapters/gameAdapter.ts`): `id` e `createScene(emit)`.
  `startGame(parent, module, onEvent)` cria o jogo e devolve um `GameHandle`, com
  `destroy()`.
- `GameEvent` (`src/game/gameEvents.ts`): união tipada do que a cena pode avisar
  ao React. Hoje, `SCENE_READY`, `SCENE_FAILED` (o adapter avisa quando `init`,
  `preload` ou `create` lançam erro), `HOTSPOT_TAPPED` (um alvo ou uma pessoa da
  história), `SCENE_ENDED` (a última animação terminou: a porta da arca se
  fechou, ou Moisés e Arão chegaram ao palácio) e `STAR_TAPPED` (cena de teste).
- `GameCommand` (mesmo arquivo): o que o React pede à cena, pelos botões que
  também funcionam no teclado: `TAP_NEXT`, `GATHER_NEXT` e `CALL`. O
  `GameHandle` manda o pedido com `send()`.

A cena não acessa dados nem a interface: ela só emite eventos. O lint garante
isso ([eslint.config.js](eslint.config.js)), barrando em `src/game`:

- imports de `app`, `main`, telas, serviços, stores, banco, `offline`, React,
  Dexie e Zustand;
- `import()` com caminho que não seja um texto fixo;
- JSX;
- `indexedDB`, `localStorage`, `sessionStorage`, `caches` e `fetch` (os assets
  são carregados pelo carregador do Phaser).

## Orçamento de tamanho

Com as quatro histórias, o app tem cerca de 14,8 MiB sem compressão (limite de
20 MiB), a maior parte narração. Daniel pediu dois limites maiores: o de áudio
passou de 10240 para 12288 KiB e o de JS total (gzip), de 520 para 525 KiB,
porque o texto e as seis cenas dele somam cerca de 16 KiB. Os limites ficam em
[size-budget.json](size-budget.json), em KiB:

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
