/**
 * O documento para o revisor bíblico-teológico, montado dos próprios dados do
 * app. Não lê o registro da revisão: aprovar não muda o documento, e quem
 * aprova pelo site do GitHub não precisa gerar nada de novo.
 */
import { createHash } from 'node:crypto';
import {
  allLines,
  animalsLines,
  callLines,
  cardNames,
  celebrationLine,
  celebrations,
  closedGiftLine,
  collectionLine,
  cueLine,
  doorLine,
  gameDone,
  gameIntro,
  gameRight,
  gifts,
  introLines,
  levelMap,
  memberLine,
  noeStory,
  peopleLine,
  phaseLine,
  storyLine,
  tapLines,
  type NarrationLine,
  type NoeScene,
} from '../src/content/noe.ts';
import {
  almostLine,
  questionsOf,
  quiz,
  quizLines,
  showLine,
  type QuizQuestion,
} from '../src/content/noe-quiz.ts';

const APP = 'https://rodrigorib5.github.io/aventuras-da-biblia/';
const EDIT =
  'https://github.com/rodrigorib5/aventuras-da-biblia/edit/main/src/content/noe-review.ts';

/** Muda com qualquer texto, referência ou resposta; o registro não entra. */
export function textCode(): string {
  const content = JSON.stringify(
    [noeStory, quiz, allLines(), quizLines()],
    (key, value: unknown) => (key === 'review' ? undefined : value),
  );
  return createHash('sha256').update(content).digest('hex').slice(0, 12);
}

const spoken = ({ kind, text }: NarrationLine) =>
  kind === 'dramatization'
    ? `**Encenação (fala criada para o Noé):** ${text}`
    : `**Narração:** ${text}`;

const bullets = (lines: string[]) => lines.map((line) => `- ${line}`);

function question(q: QuizQuestion): string[] {
  const say = (id: string) => q.options.find((o) => o.id === id)!.say;
  const sequence = q.answer.length > 1 ? ' (nesta ordem)' : '';
  return [
    `#### Pergunta: ${q.prompt}`,
    '',
    ...bullets([
      `Referência: ${q.reference}`,
      `Figuras, com o nome falado: ${q.options.map((o) => o.say).join(' · ')}`,
      `**Resposta certa${sequence}:** ${q.answer.map(say).join(' → ')}`,
      `Ao acertar: ${q.right}`,
    ]),
    '',
  ];
}

function play(scene: NoeScene): string[] {
  const { activity, map, game } = scene;
  const out: string[] = [];
  if (activity) {
    const order =
      activity.order === 'sequencia'
        ? 'um toque depois do outro'
        : 'em qualquer ordem';
    out.push(
      `**O que a criança toca** (${order}):`,
      '',
      ...bullets(
        activity.hotspots.flatMap((spot, i) =>
          tapLines(scene, spot, false).map(
            (line) => `Toque ${i + 1}: ${line.text}`,
          ),
        ),
      ),
      '',
      `**Ao terminar:** ${activity.done}`,
      '',
    );
  }
  if (game) {
    const memory = game.type === 'memory';
    const title = memory
      ? `**Achar os pares de animais** (depois da cena; seis cartas, três pares; referência ${game.reference}):`
      : `**Montar o desenho da arca** (depois da cena; um toque no lugar de cada uma das seis peças; referência ${game.reference}):`;
    out.push(
      title,
      '',
      ...bullets([
        `Instrução: ${gameIntro(game).text}`,
        ...(memory
          ? [
              `Cartas, com o nome falado (três dos cinco, por sorteio): ${Object.values(cardNames).join(' · ')}`,
            ]
          : []),
        `${memory ? 'Ao achar um par' : 'Ao encaixar'}: ${gameRight(game).text}`,
        `${memory ? 'Ao achar todos' : 'Ao montar tudo'}: ${gameDone(game).text}`,
        `Ao errar: ${almostLine.text} Depois de dois erros: ${showLine.text}`,
      ]),
      '',
    );
  }
  if (map) {
    out.push(
      '**Buscar a família** (uma fala para cada pessoa):',
      '',
      ...bullets(map.family.map((member) => memberLine(member).text)),
      '',
      '**Com a família reunida:**',
      '',
      ...animalsLines(map).flatMap((line) => [spoken(line), '']),
      '**Chamar os animais** (um botão para cada um):',
      '',
      ...bullets(
        map.calls.map(
          (call) =>
            `Botão ${call.label}. ${callLines(call).map(spoken).join(' ')}`,
        ),
      ),
      '',
      `**Ao fechar a porta:** ${doorLine(map).text}`,
      '',
    );
  }
  return out;
}

function phase(scene: NoeScene, index: number): string[] {
  return [
    `### Fase ${index + 1}: ${scene.title}`,
    '',
    ...bullets([
      `Referência: ${scene.reference}`,
      `Desenho: ${scene.picture}`,
      `Nome falado no mapa: ${phaseLine(index).text}`,
    ]),
    '',
    '**Ao abrir a fase:**',
    '',
    ...introLines(scene).flatMap((line) => [spoken(line), '']),
    ...play(scene),
    `**Cartão ao concluir** (${celebrations[index].sober ? 'sem festa' : 'com festa'}): ${celebrationLine(index).text}`,
    '',
    ...questionsOf(index).flatMap(question),
  ];
}

export function reviewDocument(): string {
  const code = textCode();
  return [
    `# Revisão bíblico-teológica: ${noeStory.title}`,
    '',
    '<!-- Gerado por npm run review-doc. Não edite: mude os textos do app. -->',
    '',
    'Este documento traz o que a criança ouve e lê no episódio, para uma pessoa revisar antes da publicação. Não é preciso saber programar.',
    '',
    `Os desenhos e a voz só aparecem no app: <${APP}>. Vale a pena jogar as seis fases além de ler.`,
    '',
    '## 1. Estado e código do texto',
    '',
    `- **Código deste texto:** \`${code}\``,
    '- **Estado:** fica registrado no arquivo `src/content/noe-review.ts`. Enquanto não for `approved` (aprovado) ou `published` (publicado), o app mostra "Rascunho – aguardando revisão bíblica".',
    '',
    '## 2. O que conferir',
    '',
    ...bullets([
      '[ ] Referências bíblicas conferidas',
      '[ ] Roteiro revisado (narração, falas, perguntas e respostas)',
      '[ ] Encenações identificadas: nenhuma fala inventada parece citação da Bíblia',
      '[ ] Atividades adequadas à faixa de 4 a 6 anos',
      '[ ] Revisão de sensibilidade',
      '[ ] Aprovação editorial',
    ]),
    '',
    '## 3. Ficha do episódio',
    '',
    ...bullets([
      `Identificador: ${noeStory.id}`,
      `Título: ${noeStory.title}`,
      `Período: ${noeStory.period}`,
      `Referências: ${noeStory.biblicalReferences.join(', ')}`,
      `Ideia teológica central: ${noeStory.theologicalTheme}`,
      `Objetivo de aprendizagem: ${noeStory.learningGoal}`,
      `Resumo: ${noeStory.summary}`,
    ]),
    '',
    '### Personagens',
    '',
    'Cada descrição é escrita e narrada na tela "Pessoas".',
    '',
    ...bullets(
      noeStory.characters.map(
        ({ name, say, references }) =>
          `**${name}:** ${say} (${references.join('; ')})`,
      ),
    ),
    '',
    '**Confira a ligação de Sem com Jesus:** a descrição de Sem diz que Jesus nasceu da família dele (Lucas 3.23, 36).',
    '',
    '### Telas "Histórias" e "Pessoas"',
    '',
    ...bullets([
      `Ao abrir "Histórias": ${storyLine.text} (${noeStory.biblicalReferences.join(', ')})`,
      `Ao abrir "Pessoas": ${peopleLine.text}`,
    ]),
    '',
    '### Vocabulário para a criança',
    '',
    ...bullets(
      noeStory.vocabulary.map(({ word, meaning }) => `**${word}:** ${meaning}`),
    ),
    '',
    '## 4. As fases',
    '',
    'O que está marcado como **Encenação** foi criado para a brincadeira e não é citação da Bíblia. O resto é narração em paráfrase.',
    '',
    ...(noeStory.scenes as NoeScene[]).flatMap(phase),
    '### Em todos os desafios',
    '',
    ...bullets([
      `Ao errar: ${almostLine.text}`,
      `Depois de dois erros: ${showLine.text}`,
    ]),
    '',
    '## 5. Mapa das fases e presentes',
    '',
    ...bullets([
      `No mapa: ${levelMap.instruction.text}`,
      `Ao tocar em uma fase fechada: ${levelMap.locked.text}`,
      `Ao tocar em um presente fechado: ${levelMap.giftLocked.text}`,
      `Junto do botão que segue em frente, quando a narração termina (só falado): ${cueLine.text}`,
      ...gifts.map((gift) => {
        const when =
          gift.afterGame === undefined
            ? `Depois da fase ${gift.phase}`
            : `Ao ${gift.afterGame === 'pares' ? 'achar os pares' : 'montar a arca'}, na fase ${gift.phase} (uma vez só)`;
        return `${when}: ${gift.line.text}`;
      }),
      `Ao abrir a coleção ("Meus presentes"): ${collectionLine.text}`,
      ...new Set(
        gifts.map(
          (gift) =>
            `Na coleção, ao tocar em um presente fechado: ${closedGiftLine(gift).text}`,
        ),
      ),
    ]),
    '',
    '## 6. Orientação para os responsáveis',
    '',
    'Na Área dos responsáveis, o adulto vê a ficha do episódio, a passagem de cada fase, as notas abaixo e as perguntas. Nada disso é narrado.',
    '',
    ...bullets(noeStory.parentNotes),
    '',
    '**Para conversar com a criança:**',
    '',
    ...bullets(
      noeStory.talk.map(
        ({ question, reference }) => `${question} (${reference})`,
      ),
    ),
    '',
    '## 7. Notas de sensibilidade',
    '',
    ...bullets(noeStory.sensitivityNotes),
    '',
    '## 8. Como registrar a revisão',
    '',
    'Quem decide é o revisor. Se houver correções, anote-as e devolva ao responsável pelo projeto: o texto muda, este documento é gerado de novo, com outro código, e a leitura vale para o texto novo.',
    '',
    'Para registrar a aprovação:',
    '',
    `1. Abra <${EDIT}> (é preciso uma conta no GitHub com permissão de escrita no projeto).`,
    '2. Troque só os quatro valores, mantendo as aspas e as vírgulas:',
    '',
    '   ```ts',
    "   editorialStatus: 'approved',",
    "   reviewer: 'nome do revisor',",
    "   approvedAt: 'AAAA-MM-DD',",
    `   textCode: '${code}',`,
    '   ```',
    '',
    '3. Grave com o botão "Commit changes", direto na `main`.',
    '',
    '**Atenção:** o projeto é público. O nome e a data ficam visíveis para qualquer pessoa e continuam no histórico mesmo se forem apagados depois. Use o nome que o revisor autorizar. Se ele tiver apóstrofo, use aspas duplas em volta.',
    '',
    'Em alguns minutos o GitHub testa e publica, e o aviso de rascunho sai. Se faltar o nome ou a data, se a data for inválida ou futura, ou se o código não for o do texto atual, o teste falha e nada muda no app.',
    '',
    'Mudar qualquer texto depois da aprovação muda o código e exige nova revisão.',
    '',
  ].join('\n');
}
