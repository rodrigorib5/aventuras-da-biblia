# Navegadores e aparelhos

O que muda em cada um, para o adulto que vai instalar o app. "Medido" é o que um
teste automático fez; "não conferido" é o que só um aparelho de verdade confirma.

## O que foi testado

O CI roda antes de cada publicação, com o Playwright 1.66.1 em Linux:

| Motor    | Versão | O que roda                                              |
| -------- | ------ | ------------------------------------------------------- |
| Chromium | 161    | Todos os testes, com a tela de um Pixel 7               |
| Firefox  | 162    | O fluxo principal, em uma janela de 412x839 com toque   |
| WebKit   | 27.2   | O fluxo principal, com a tela e o toque de um iPhone 15 |

O fluxo principal cria um perfil, joga as fases 1 e 2 de Noé (com a montagem da
arca), vê o presente, fecha a página, **desliga o servidor**, reabre, joga de
novo, joga a fase 1 de Moisés, guarda uma cópia, apaga tudo, restaura e usa o
voltar
([main-flow.spec.ts](../tests/e2e/pwa/main-flow.spec.ts)).

**O WebKit dos testes não é o Safari.** Ele não prova o som, a instalação, o
comportamento no iPhone ou no iPad nem o prazo de limpeza dos dados. Os testes
também não ouvem o áudio em nenhum dos três, e no Firefox e no WebKit o console
registra avisos de WebGL e de áudio que o ambiente de teste não toca.

Em um celular, uma versão de 28/12 foi instalada e abriu em modo avião; o
sistema do aparelho não foi anotado. Nada depois disso foi conferido em
aparelho, inclusive a escolha da história e Moisés.

## Por aparelho

| Onde                    | Instalar                                                                  | Usar sem internet                                                      | Guardar dados                                                                 | Voltar                                                                                        |
| ----------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Chrome no Android       | Botão "Instalar app" ou menu de três pontos. Não conferido nesta versão   | Medido no Chromium; no aparelho, não conferido nesta versão            | Ficam no aparelho até limpar os dados do Chrome ou do app                     | Botão ou gesto volta um passo. Medido no Chromium por comando; **no aparelho, não conferido** |
| Safari no iPhone e iPad | Compartilhar e "Adicionar à Tela de Início". Não há botão. Não conferido  | Só o motor foi medido (WebKit); no iPhone e no iPad, **não conferido** | Veja o [prazo de sete dias](#o-prazo-de-sete-dias-do-safari). Não conferido   | Não conferido. O app instalado não tem botão do navegador: use os botões da tela              |
| Chrome e Edge no PC     | Botão "Instalar app" ou o ícone na barra de endereço. Não conferido       | Chrome: medido no Chromium. Edge: não conferido                        | Ficam no perfil do navegador até limpar os dados do site                      | O voltar do navegador volta um passo. Medido no Chromium por comando                          |
| Firefox                 | O app não mostra o botão. Instalação não conferida; pode ser usado em aba | Medido no computador (Linux); no Android, não conferido                | Ficam no perfil do navegador até limpar os dados do site. Em aba privada, não | O voltar do navegador volta um passo. Medido por comando                                      |
| Safari no Mac           | "Arquivo" e "Adicionar ao Dock" (macOS 14 ou mais novo). Não conferido    | Só o motor foi medido (WebKit); no Safari, não conferido               | Veja o [prazo de sete dias](#o-prazo-de-sete-dias-do-safari). Não conferido   | Só o motor foi medido (WebKit), por comando                                                   |

- O botão **"Instalar app"** só aparece quando o navegador oferece a instalação.
  Sem a oferta, o app mostra os passos escritos.
- **Voltar:** desfaz um passo por vez (texto da cena, cartão ou painel, fase,
  tela) e só na tela inicial sai do app. Depois de sair de uma atividade pelo voltar, o cartão
  da fase aparece sem que tenha havido um toque: um segundo voltar seguido vai
  direto ao início. O app não fecha.
- **Aba anônima ou privada** não serve para guardar o progresso.
- Antes de usar sem internet, abra o app com internet e espere "Pronto para usar
  sem internet". No app instalado, faça isso de dentro dele.

## O prazo de sete dias do Safari

O Safari apaga o que um site guardou (os perfis, o progresso e os arquivos do
app para uso sem internet) depois de **sete dias de uso do Safari sem
interação com esse site**. Um app adicionado à Tela de Início tem contagem
própria, que anda só quando ele é usado. Fonte:
[WebKit, "Full Third-Party Cookie Blocking and More"](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/).

No iPhone, no iPad e no Mac:

1. instale o app (Tela de Início ou Dock) e use a partir do ícone;
2. crie os perfis dentro do app instalado, que não enxerga os do Safari;
3. guarde uma cópia de vez em quando, em **Área dos responsáveis**, **Cópia dos
   dados**.

O arquivo da cópia não depende do navegador e é a única forma de levar os dados
de um aparelho para outro.
