/**
 * O documento para o revisor bíblico-teológico de cada história, montado dos
 * próprios dados do app. Não lê o registro da revisão: aprovar não muda o
 * documento, e quem aprova pelo site do GitHub não precisa gerar nada de novo.
 */
import { createHash } from 'node:crypto';
import type {
  Episode,
  Gift,
  NarrationLine,
  QuizQuestion,
  Scene,
  StoryId,
} from '../src/content/episode.ts';
import { touchLine } from '../src/content/episode.ts';
import * as moises from '../src/content/moises.ts';
import { quizLines as moisesQuizLines } from '../src/content/moises-quiz.ts';
import * as noe from '../src/content/noe.ts';
import { almostLine, quizLines, showLine } from '../src/content/noe-quiz.ts';

const APP = 'https://rodrigorib5.github.io/aventuras-da-biblia/';
const EDIT =
  'https://github.com/rodrigorib5/aventuras-da-biblia/edit/main/src/content/';

/**
 * As palavras de cada história no documento. Fora as falas e `alsoInCode`, nada
 * daqui entra no código do texto.
 */
interface Book {
  /** O documento, em docs/. */
  file: string;
  review: string;
  play: string;
  /** Como o documento apresenta uma fala encenada. */
  drama: string;
  memory: string;
  puzzle: string;
  /** "Ao achar os pares" já vale para as duas; montar é de cada uma. */
  build: string;
  gather: { people: string; gathered: string; calls?: string; closing: string };
  /** Depois das personagens. */
  check: string[];
  /** Falas ditas antes da instrução do mapa. */
  opening: string[];
  /** As falas das telas "Histórias", "Pessoas" e "Presentes". */
  storyLine: NarrationLine;
  peopleLine: NarrationLine;
  closedGiftLine: (gift: Gift) => NarrationLine;
  /** O que a fase faz além dos textos. */
  notes: Record<string, string>;
  decide: () => string[];
  allLines: () => NarrationLine[];
  quizLines: () => NarrationLine[];
  /** O que o revisor lê e não está na história, nos desafios nem nas falas. */
  alsoInCode: () => unknown[];
}

/** "1, 4, 5 e 7". */
const list = (items: (number | string)[]) =>
  `${items.slice(0, -1).join(', ')} e ${items.at(-1)}`;

function moisesPoints(): string[] {
  const { scenes, sensitivityNotes } = moises.moisesStory;
  const sober = moises.celebrations.flatMap((card, i) =>
    card.sober ? [i + 1] : [],
  );
  const passover = scenes.find((scene) => scene.id === 'pascoa')!;
  const jesus = passover
    .activity!.done.split(/(?<=[.!?]) /)
    .find((sentence) => sentence.includes('Jesus'))!;
  return [
    '**Miriã e a irmã que olhou o cesto.** Êxodo 2.4 não diz o nome da irmã. A tela "Pessoas" diz que Miriã "deve ser" essa irmã (Números 26.59). Pode ficar assim?',
    `**A frase da Páscoa sobre Jesus.** No fim da fase 5, a criança ouve: "${jesus}" (1 Coríntios 5.7). A frase está certa e cabe para esta idade?`,
    `**O que ficou fora da narração.** ${sensitivityNotes.find((note) => note.startsWith('Ficaram fora'))!.replace('Ficaram fora da narração: a', 'A')} Falta algum trecho que não deveria faltar?`,
    `**Partes sem música e sem festa: fases ${list(sober)}, inclusive o final.** Na última, a criança ouve que o exército morreu no mar; a alegria de concluir vem só no presente. A escolha é boa?`,
    '**O que a criança faz nas partes sérias.** Ela acende a luz nas casas do povo de Israel (Êxodo 10.23), marca a porta (Êxodo 12.7, 22–23) e leva o povo pelo mar (Êxodo 14.22). Nenhum toque causa praga, morte ou a volta do mar. Essas brincadeiras são adequadas?',
    '**A palavra "doenças".** Na fase 4, ela resume a peste nos animais e as feridas (Êxodo 9.1–12). Basta, ou é preciso dizer as duas?',
  ];
}

// Davi ainda não tem documento: o texto não está completo.
type Reviewed = Exclude<StoryId, 'davi'>;

const BOOKS: Record<Reviewed, Book> = {
  noe: {
    file: 'revisao-noe.md',
    review: 'noe-review.ts',
    play: `Os desenhos e a voz só aparecem no app: <${APP}>. Vale a pena jogar as seis fases além de ler.`,
    drama: 'fala criada para o Noé',
    memory: 'Achar os pares de animais',
    puzzle: 'Montar o desenho da arca',
    build: 'montar a arca',
    gather: {
      people: 'Buscar a família',
      gathered: 'Com a família reunida',
      calls: 'Chamar os animais',
      closing: 'Ao fechar a porta',
    },
    opening: [],
    check: [
      '**Confira a ligação de Sem com Jesus:** a descrição de Sem diz que Jesus nasceu da família dele (Lucas 3.23, 36).',
    ],
    storyLine: noe.storyLine,
    peopleLine: noe.peopleLine,
    closedGiftLine: noe.closedGiftLine,
    notes: {
      'deus-viu': `Três toques levam Noé pelo campo. Se a narração acabar antes, a voz diz: ${touchLine.text}`,
      diluvio: `Três toques acendem as luzes da arca. Se a narração acabar antes, a voz diz: ${touchLine.text}`,
    },
    decide: () => [],
    allLines: noe.allLines,
    quizLines,
    // A fala dos toques não está em noe.ts, e o revisor precisa vê-la.
    alsoInCode: () => [touchLine],
  },
  moises: {
    file: 'revisao-moises.md',
    review: 'moises-review.ts',
    play: `Os desenhos e a voz só aparecem no app: <${APP}>, tocando no desenho de Moisés, no início. Vale a pena jogar as sete fases além de ler.`,
    drama: 'fala criada para Moisés',
    memory: 'Achar os pares do que o povo levou',
    puzzle: 'Montar o desenho',
    build: 'montar o desenho',
    gather: {
      people: 'Buscar as pessoas',
      gathered: 'Com todos reunidos',
      closing: 'Ao terminar',
    },
    check: [],
    opening: [
      `Ao abrir o mapa desta história, pelo início ou por "Histórias", e ao escolhê-la em "Presentes" (só falado): ${moises.nameLines.moises.text}`,
      `O mesmo na outra história, gravado junto com esta: ${moises.nameLines.noe.text}`,
      `Só falado, nas fases 1 e 4 da outra história, gravado junto com esta: ${touchLine.text}`,
    ],
    storyLine: moises.storyLine,
    peopleLine: moises.peopleLine,
    closedGiftLine: moises.closedGiftLine,
    notes: {
      saida:
        'Depois dos animais, a criança toca no povo duas vezes, sem fala: primeiro atrás da coluna de nuvem, de dia; depois atrás da coluna de fogo, de noite. A coluna anda sozinha e não responde ao toque.',
      mar: 'A fase inteira é sem música e sem confete, porque o fim fala do juízo; a alegria de concluir vem no presente. O exército, os carros e os cavalos não aparecem no desenho, e o mar volta sozinho, depois que o povo passou: nenhum toque faz o mar voltar.',
    },
    decide: moisesPoints,
    allLines: moises.allLines,
    quizLines: moisesQuizLines,
    // Os cartões (com ou sem festa), os presentes e as falas comuns.
    alsoInCode: () => [
      moises.celebrations,
      moises.gifts,
      [noe.cueLine, noe.levelMap, noe.collectionLine, almostLine, showLine],
    ],
  },
};

const bookOf = (episode: Episode) => BOOKS[episode.id as Reviewed];

export const reviewFile = (episode: Episode) => bookOf(episode).file;

const questions = (episode: Episode) =>
  episode.story.scenes.flatMap((_, i) => episode.questionsOf(i));

/** Muda com qualquer texto, referência ou resposta; o registro não entra. */
export function textCode(episode: Episode): string {
  const book = bookOf(episode);
  const content = JSON.stringify(
    [
      episode.story,
      questions(episode),
      book.allLines(),
      book.quizLines(),
      ...book.alsoInCode(),
    ],
    (key, value: unknown) => (key === 'review' ? undefined : value),
  );
  return createHash('sha256').update(content).digest('hex').slice(0, 12);
}

const spoken =
  ({ drama }: Book) =>
  ({ kind, text }: NarrationLine) =>
    kind === 'dramatization'
      ? `**Encenação (${drama}):** ${text}`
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

function play(episode: Episode, scene: Scene): string[] {
  const book = bookOf(episode);
  const { activity, game } = scene;
  const gather = episode.gatherOf(scene);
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
        activity.hotspots.flatMap((spot, i) => {
          const said = episode.tapLines(scene, spot, false);
          return said.length
            ? said.map((line) => `Toque ${i + 1}: ${line.text}`)
            : [`Toque ${i + 1}: sem fala (só o som do toque)`];
        }),
      ),
      '',
      `**Ao terminar:** ${activity.done}`,
      '',
    );
  }
  if (gather) {
    const say = spoken(book);
    out.push(
      `**${book.gather.people}** (uma fala para cada pessoa):`,
      '',
      ...bullets(gather.people.map((person) => person.line.text)),
      '',
      `**${book.gather.gathered}:**`,
      '',
      ...gather.gathered.flatMap((line) => [say(line), '']),
      `**${book.gather.calls ?? gather.callsLabel}** (um botão para cada um):`,
      '',
      ...bullets(
        gather.calls.map(
          (call) => `Botão ${call.label}. ${call.lines.map(say).join(' ')}`,
        ),
      ),
      '',
      ...(gather.follow
        ? [`**Depois do último chamado:** ${gather.follow.text}`, '']
        : []),
      `**${book.gather.closing}:** ${gather.closing.text}`,
      '',
    );
  }
  if (game) {
    const memory = game.type === 'memory';
    const title = memory
      ? `**${book.memory}** (depois da cena; seis cartas, três pares; referência ${game.reference}):`
      : `**${book.puzzle}** (depois da cena; um toque no lugar de cada uma das seis peças; referência ${game.reference}):`;
    out.push(
      title,
      '',
      ...bullets([
        `Instrução: ${episode.gameIntro(game).text}`,
        ...(memory
          ? [
              `Cartas, com o nome falado (três dos cinco, por sorteio): ${episode.cards.map((card) => card.line.text).join(' · ')}`,
            ]
          : []),
        `${memory ? 'Ao achar um par' : 'Ao encaixar'}: ${episode.gameRight(game).text}`,
        `${memory ? 'Ao achar todos' : 'Ao montar tudo'}: ${episode.gameDone(game).text}`,
        `Ao errar: ${almostLine.text} Depois de dois erros: ${showLine.text}`,
      ]),
      '',
    );
  }
  const note = book.notes[scene.id];
  if (note) out.push(note, '');
  return out;
}

function phase(episode: Episode, scene: Scene, index: number): string[] {
  return [
    `### Fase ${index + 1}: ${scene.title}`,
    '',
    ...bullets([
      `Referência: ${scene.reference}`,
      `Desenho: ${scene.picture}`,
      `Nome falado no mapa: ${episode.phaseLine(index).text}`,
    ]),
    '',
    '**Ao abrir a fase:**',
    '',
    ...episode
      .introLines(scene)
      .flatMap((line) => [spoken(bookOf(episode))(line), '']),
    ...play(episode, scene),
    `**Cartão ao concluir** (${episode.celebrations[index].sober ? 'sem festa' : 'com festa'}): ${episode.celebrationLine(index).text}`,
    '',
    ...episode.questionsOf(index).flatMap(question),
  ];
}

export function reviewDocument(episode: Episode): string {
  const book = bookOf(episode);
  const { story, gifts } = episode;
  const code = textCode(episode);
  const points = book.decide();
  const games = story.scenes.flatMap((scene) =>
    scene.game ? [scene.game] : [],
  );
  const after = (id: string) =>
    games.find((game) => game.id === id)!.type === 'memory'
      ? 'achar os pares'
      : book.build;
  return [
    `# Revisão bíblico-teológica: ${story.title}`,
    '',
    '<!-- Gerado por npm run review-doc. Não edite: mude os textos do app. -->',
    '',
    'Este documento traz o que a criança ouve e lê no episódio, para uma pessoa revisar antes da publicação. Não é preciso saber programar.',
    '',
    book.play,
    '',
    '## 1. Estado e código do texto',
    '',
    `- **Código deste texto:** \`${code}\``,
    `- **Estado:** fica registrado no arquivo \`src/content/${book.review}\`. Enquanto não for \`approved\` (aprovado) ou \`published\` (publicado), o app mostra "Rascunho – aguardando revisão bíblica".`,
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
      `Identificador: ${story.id}`,
      `Título: ${story.title}`,
      `Período: ${story.period}`,
      `Referências: ${story.biblicalReferences.join(', ')}`,
      `Ideia teológica central: ${story.theologicalTheme}`,
      `Objetivo de aprendizagem: ${story.learningGoal}`,
      `Resumo: ${story.summary}`,
    ]),
    '',
    '### Personagens',
    '',
    'Cada descrição é escrita e narrada na tela "Pessoas".',
    '',
    ...bullets(
      story.characters.map(
        ({ name, say, references }) =>
          `**${name}:** ${say} (${references.join('; ')})`,
      ),
    ),
    '',
    ...book.check.flatMap((line) => [line, '']),
    '### Telas "Histórias" e "Pessoas"',
    '',
    ...bullets([
      `Ao abrir "Histórias": ${book.storyLine.text} (${story.biblicalReferences.join(', ')})`,
      `Ao abrir "Pessoas": ${book.peopleLine.text}`,
    ]),
    '',
    '### Vocabulário para a criança',
    '',
    ...bullets(
      story.vocabulary.map(({ word, meaning }) => `**${word}:** ${meaning}`),
    ),
    '',
    '## 4. As fases',
    '',
    'O que está marcado como **Encenação** foi criado para a brincadeira e não é citação da Bíblia. O resto é narração em paráfrase.',
    '',
    ...story.scenes.flatMap((scene, i) => phase(episode, scene, i)),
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
      ...book.opening,
      `No mapa: ${noe.levelMap.instruction.text}`,
      `Ao tocar em uma fase fechada: ${noe.levelMap.locked.text}`,
      `Ao tocar em um presente fechado: ${noe.levelMap.giftLocked.text}`,
      `Junto do botão que segue em frente, quando a narração termina (só falado): ${noe.cueLine.text}`,
      ...gifts.map((gift) => {
        const when =
          gift.afterGame === undefined
            ? `Depois da fase ${gift.phase}`
            : `Ao ${after(gift.afterGame)}, na fase ${gift.phase} (uma vez só)`;
        return `${when}: ${gift.line.text}`;
      }),
      `Ao abrir a coleção ("Meus presentes"): ${noe.collectionLine.text}`,
      ...new Set(
        gifts.map(
          (gift) =>
            `Na coleção, ao tocar em um presente fechado: ${book.closedGiftLine(gift).text}`,
        ),
      ),
    ]),
    '',
    '## 6. Orientação para os responsáveis',
    '',
    'Na Área dos responsáveis, o adulto vê a ficha do episódio, a passagem de cada fase, as notas abaixo e as perguntas. Nada disso é narrado.',
    '',
    ...bullets(story.parentNotes),
    '',
    '**Para conversar com a criança:**',
    '',
    ...bullets(
      story.talk.map(({ question, reference }) => `${question} (${reference})`),
    ),
    '',
    '## 7. Notas de sensibilidade',
    '',
    ...bullets(story.sensitivityNotes),
    '',
    ...(points.length
      ? ['## 8. Pontos para o revisor decidir', '', ...bullets(points), '']
      : []),
    `## ${points.length ? 9 : 8}. Como registrar a revisão`,
    '',
    'Quem decide é o revisor. Se houver correções, anote-as e devolva ao responsável pelo projeto: o texto muda, este documento é gerado de novo, com outro código, e a leitura vale para o texto novo.',
    '',
    'Para registrar a aprovação:',
    '',
    `1. Abra <${EDIT}${book.review}> (é preciso uma conta no GitHub com permissão de escrita no projeto).`,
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
