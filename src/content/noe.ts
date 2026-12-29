/**
 * Episódio "Noé e a arca". O estado editorial fica em noe-review.ts, que só um
 * revisor humano muda. Tudo é paráfrase: não há falas bíblicas nem citações.
 */
import { noeReview } from './noe-review.ts';

export type NoeSceneId =
  'deus-viu' | 'arca' | 'entrada' | 'diluvio' | 'pomba' | 'alianca';

export interface NoeHotspot {
  id: string;
  /** Narrado quando a criança toca. */
  say: string;
}

/** Fala criada para a brincadeira. Nunca é citação da Bíblia. */
export interface DialogueLine {
  characterId: 'noe';
  kind: 'dramatization';
  text: string;
}

export interface NoeCall {
  id: 'leao' | 'elefante' | 'girafa' | 'ovelha' | 'passaro';
  label: string;
  noah: DialogueLine;
  say: string;
}

export interface NoeMap {
  noah: DialogueLine;
  instruction: string;
  family: NoeHotspot[];
  animalsText: string;
  animalsNoah: DialogueLine;
  animalsInstruction: string;
  calls: NoeCall[];
  door: string;
}

/** Uma brincadeira depois da cena: montar um desenho ou achar os pares. */
export type NoeGame = {
  reference: string;
  instruction: string;
  right: string;
  done: string;
} & ({ id: 'monte-arca'; type: 'puzzle' } | { id: 'pares'; type: 'memory' });

/** Os animais das cartas de memória, com o nome falado e escrito. */
export const cardNames = {
  leao: 'Leão',
  elefante: 'Elefante',
  girafa: 'Girafa',
  ovelha: 'Ovelha',
  pomba: 'Pomba',
};

export type CardId = keyof typeof cardNames;

/** Uma pessoa da história, para a criança conhecer. */
export interface NoeCharacter {
  id: 'noe' | 'esposa' | 'sem' | 'cam' | 'jafe' | 'esposas';
  name: string;
  /** Lido e narrado. Paráfrase do que as referências dizem. */
  say: string;
  references: string[];
}

export interface NoeScene {
  id: NoeSceneId;
  title: string;
  reference: string;
  /** Descrição do desenho, para leitores de tela. */
  picture: string;
  narratorText: string;
  map?: NoeMap;
  activity?: {
    instruction: string;
    /** 'qualquer': em qualquer ordem. 'sequencia': o mesmo alvo, passo a passo. */
    order: 'qualquer' | 'sequencia';
    hotspots: NoeHotspot[];
    done: string;
  };
  game?: NoeGame;
}

export const noeStory = {
  id: 'noe-e-a-arca',
  title: 'Noé e a arca',
  review: noeReview,
  contentVersion: 1,
  period: 'Os primeiros tempos, antes de Abraão (Gênesis 1–11)',
  characters: [
    {
      id: 'noe',
      name: 'Noé',
      say: 'Noé encontrou graça diante do Senhor. Ele andava com Deus e fez a arca como Deus mandou.',
      references: ['Gênesis 6.8–9, 22', 'Hebreus 11.7'],
    },
    {
      id: 'esposa',
      name: 'A esposa de Noé',
      say: 'A esposa de Noé. Ela entrou na arca com a família. A Bíblia não diz o nome dela.',
      references: ['Gênesis 6.18', 'Gênesis 7.7, 13'],
    },
    {
      id: 'sem',
      name: 'Sem, filho de Noé',
      say: 'Sem, filho de Noé. Ele entrou na arca com sua esposa. Muito tempo depois, Jesus nasceu da família de Sem.',
      references: ['Gênesis 6.10', 'Gênesis 7.13', 'Lucas 3.23, 36'],
    },
    {
      id: 'cam',
      name: 'Cam, filho de Noé',
      say: 'Cam, filho de Noé. Ele entrou na arca com sua esposa.',
      references: ['Gênesis 6.10', 'Gênesis 7.13'],
    },
    {
      id: 'jafe',
      name: 'Jafé, filho de Noé',
      say: 'Jafé, filho de Noé. Ele entrou na arca com sua esposa.',
      references: ['Gênesis 6.10', 'Gênesis 7.13'],
    },
    {
      id: 'esposas',
      name: 'As esposas de Sem, Cam e Jafé',
      say: 'As esposas de Sem, Cam e Jafé. Elas também entraram na arca. A Bíblia não diz os nomes delas.',
      references: ['Gênesis 6.18', 'Gênesis 7.13'],
    },
  ] satisfies NoeCharacter[] as NoeCharacter[],
  biblicalReferences: ['Gênesis 6–9'],
  summary:
    'Deus viu que a maldade das pessoas era grande e que a terra estava cheia de violência, e trouxe o seu juízo sobre o pecado (Gênesis 6.5–13). Noé encontrou graça diante do Senhor (6.8). Deus mandou Noé fazer uma arca para a sua família e os animais (6.14–22). Veio o dilúvio, e quem ficou fora da arca morreu (7.21–23). Deus se lembrou de Noé e de quem estava com ele na arca, e as águas começaram a baixar (8.1). Fora da arca, Noé construiu um altar, e Deus fez uma aliança: não haverá outro dilúvio para destruir a terra (8.20 – 9.17).',
  learningGoal:
    'A criança ouve que Deus é santo e julga o pecado, que mostrou graça a Noé e que cumpre o que promete.',
  theologicalTheme: 'Juízo, graça e fidelidade de Deus',
  vocabulary: [
    {
      word: 'arca',
      meaning:
        'Um barco muito grande, que Deus mandou Noé fazer (Gênesis 6.14–16).',
    },
    {
      word: 'betume',
      meaning:
        'Uma massa escura e grudenta, que Noé passou na arca, por dentro e por fora (Gênesis 6.14, 22).',
    },
    {
      word: 'dilúvio',
      meaning: 'Muita, muita água, que cobriu a terra (Gênesis 7.17–20).',
    },
    {
      word: 'juízo',
      meaning:
        'Quando Deus, que é justo, condena o pecado e trata o mal como ele merece (Gênesis 6.13).',
    },
    {
      word: 'graça',
      meaning:
        'O bem que Deus faz a quem não merece, porque ele é bom (Gênesis 6.8).',
    },
    {
      word: 'altar',
      meaning:
        'Um lugar construído para adorar a Deus. Noé fez um quando saiu da arca (Gênesis 8.20).',
    },
    {
      word: 'aliança',
      meaning: 'Uma promessa firme que Deus faz (Gênesis 9.8–17).',
    },
  ],
  sensitivityNotes: [
    'A morte no dilúvio é dita sem imagem nem detalhe (Gênesis 7.21–23). Ela não deve virar ameaça para a criança.',
    'Chamar os animais e achar os pares são brincadeiras: o texto diz que foi Deus quem trouxe os animais até Noé (Gênesis 6.20; 7.9).',
    'Gênesis 6.1–4 e 9.18–29 ficaram de fora do episódio. O adulto pode encontrar esses trechos ao ler com a criança.',
  ],
  parentNotes: [
    'O relato não é sobre animais fofinhos: Deus julga o pecado com seriedade, mostra graça a Noé e cumpre o que promete. Converse sobre isso com calma e responda às perguntas da criança com a Bíblia aberta.',
    'Noé não foi salvo por ser perfeito: ele encontrou graça diante do Senhor (Gênesis 6.8), andava com Deus e creu (Hebreus 11.7).',
    'Para conversar sobre Cristo: o Novo Testamento relaciona o dilúvio com a salvação e com a volta de Jesus (1 Pedro 3.18–22; Mateus 24.37–39).',
    'Os desenhos são ilustrativos. A aparência das pessoas, da arca e das paisagens não é informada dessa forma pelo texto bíblico.',
  ],
  /** Perguntas que só o adulto lê, para conversar com a Bíblia aberta. */
  talk: [
    {
      question: 'O que Deus viu na terra? Como ele se sentiu?',
      reference: 'Gênesis 6.5–6',
    },
    {
      question: 'Por que Noé e sua família foram guardados?',
      reference: 'Gênesis 6.8; 7.1; Hebreus 11.7',
    },
    {
      question: 'Quem fechou a porta da arca?',
      reference: 'Gênesis 7.16',
    },
    {
      question: 'O que Noé fez quando saiu da arca?',
      reference: 'Gênesis 8.20',
    },
    {
      question: 'O que Deus prometeu? Qual é o sinal dessa promessa?',
      reference: 'Gênesis 9.11–13',
    },
  ],
  scenes: [
    {
      id: 'deus-viu',
      title: 'Deus viu a terra',
      reference: 'Gênesis 6.5–13',
      picture: 'Noé em um campo, sob um céu cinzento, com casas ao longe.',
      narratorText:
        'Há muito tempo, as pessoas faziam muitas coisas más. A terra estava cheia de violência. Deus viu tudo, e isso entristeceu o seu coração. Deus é santo e bom, e ele julga o pecado. Mas Noé encontrou graça diante do Senhor. Noé andava com Deus.',
    },
    {
      id: 'arca',
      title: 'A arca',
      reference: 'Gênesis 6.14–22',
      picture:
        'A arca sendo construída. Perto dela há madeira, betume e comida.',
      narratorText:
        'Deus avisou Noé: viria um dilúvio, muita água sobre a terra. E mandou Noé construir uma arca, um barco bem grande, para salvar sua família e os animais.',
      activity: {
        instruction:
          'Ajude Noé. Toque na madeira, no pote de betume e no cesto de comida.',
        order: 'qualquer',
        hotspots: [
          {
            id: 'madeira',
            say: 'Madeira! Deus mandou fazer a arca de madeira.',
          },
          {
            id: 'betume',
            say: 'Betume! Deus mandou passar betume na arca, por dentro e por fora.',
          },
          {
            id: 'comida',
            say: 'Comida! Deus mandou guardar alimento para a família e para os animais.',
          },
        ],
        done: 'Noé fez tudo como Deus tinha mandado.',
      },
      game: {
        id: 'monte-arca',
        type: 'puzzle',
        reference: 'Gênesis 6.14–22',
        instruction:
          'Vamos montar o desenho da arca! Onde fica esta peça? Toque no lugar dela.',
        right: 'Isso! Encaixou.',
        done: 'Muito bem! Você montou a arca. Noé fez tudo como Deus mandou.',
      },
    },
    {
      id: 'entrada',
      title: 'Entrando na arca',
      reference: 'Gênesis 6.20; 7.1–16',
      picture:
        'Um mapa com tendas e árvores, a arca com a porta aberta, Noé e sua família.',
      narratorText:
        'Chegou o dia. Deus mandou Noé entrar na arca com sua família: sua esposa, seus filhos Sem, Cam e Jafé, e as esposas deles.',
      map: {
        noah: {
          characterId: 'noe',
          kind: 'dramatization',
          text: 'Venham comigo, família! Vamos para a arca.',
        },
        instruction:
          'Toque em cada pessoa para Noé ir buscá-la. Toque no chão para andar.',
        family: [
          { id: 'esposa', say: 'A esposa de Noé vai junto.' },
          { id: 'sem', say: 'Sem, filho de Noé.' },
          { id: 'esposa-sem', say: 'A esposa de Sem.' },
          { id: 'cam', say: 'Cam, filho de Noé.' },
          { id: 'esposa-cam', say: 'A esposa de Cam.' },
          { id: 'jafe', say: 'Jafé, filho de Noé.' },
          { id: 'esposa-jafe', say: 'A esposa de Jafé.' },
        ],
        animalsText:
          'Agora são oito pessoas. Foi Deus quem trouxe os animais até Noé, como tinha dito. Eles vieram aos pares, macho e fêmea. Dos animais puros e das aves, Deus mandou levar mais.',
        animalsNoah: {
          characterId: 'noe',
          kind: 'dramatization',
          text: 'Você quer brincar de chamar os animais comigo?',
        },
        animalsInstruction: 'Toque nos botões para chamar cada animal.',
        calls: [
          {
            id: 'leao',
            label: 'Leões',
            noah: {
              characterId: 'noe',
              kind: 'dramatization',
              text: 'Venham, leões!',
            },
            say: 'Lá vêm os leões!',
          },
          {
            id: 'elefante',
            label: 'Elefantes',
            noah: {
              characterId: 'noe',
              kind: 'dramatization',
              text: 'Venham, elefantes!',
            },
            say: 'Lá vêm os elefantes!',
          },
          {
            id: 'girafa',
            label: 'Girafas',
            noah: {
              characterId: 'noe',
              kind: 'dramatization',
              text: 'Venham, girafas!',
            },
            say: 'Lá vêm as girafas!',
          },
          {
            id: 'ovelha',
            label: 'Ovelhas',
            noah: {
              characterId: 'noe',
              kind: 'dramatization',
              text: 'Venham, ovelhas!',
            },
            say: 'Lá vêm as ovelhas!',
          },
          {
            id: 'passaro',
            label: 'Pássaros',
            noah: {
              characterId: 'noe',
              kind: 'dramatization',
              text: 'Venham, passarinhos!',
            },
            say: 'Lá vêm os pássaros, voando!',
          },
        ],
        door: 'Noé, sua família e os animais entraram na arca. Então o Senhor fechou a porta.',
      },
    },
    {
      id: 'diluvio',
      title: 'O dilúvio',
      reference: 'Gênesis 7.11 – 8.5',
      picture: 'A arca sobre as águas, com chuva. Uma luz aparece na janela.',
      narratorText:
        'Choveu quarenta dias e quarenta noites. As águas subiram e cobriram até os montes. Todas as pessoas e os animais da terra seca que ficaram fora da arca morreram. Foi o juízo de Deus contra o pecado, e isso é muito sério. Mas Deus guardou quem estava na arca. Deus se lembrou de Noé, fez soprar um vento, e as águas começaram a baixar.',
    },
    {
      id: 'pomba',
      title: 'A pomba',
      reference: 'Gênesis 8.4–19',
      picture: 'A arca parada sobre os montes, com uma pomba na janela.',
      narratorText:
        'A arca parou sobre os montes de Ararate. Noé esperou. Ele soltou um corvo e depois uma pomba, para saber se a terra já estava aparecendo.',
      activity: {
        instruction: 'Toque na pomba para ajudar a soltá-la.',
        order: 'sequencia',
        hotspots: [
          {
            id: 'pomba-1',
            say: 'A pomba voou, mas não achou onde pousar. Então voltou para a arca.',
          },
          {
            id: 'pomba-2',
            say: 'Sete dias depois, a pomba saiu de novo. À tarde, voltou com uma folha de oliveira no bico!',
          },
          {
            id: 'pomba-3',
            say: 'Mais sete dias, e a pomba saiu outra vez. Agora ela não voltou.',
          },
        ],
        done: 'Quando a terra secou, Deus mandou Noé sair da arca com sua família e os animais.',
      },
      game: {
        id: 'pares',
        type: 'memory',
        reference: 'Gênesis 8.15–19',
        instruction:
          'Deus mandou Noé sair da arca com sua família e os animais. Toque nas cartas e ache os animais iguais.',
        right: 'Isso! Você achou o par.',
        done: 'Muito bem! Você achou todos os pares. Deus guardou os animais na arca, e eles saíram para viver na terra.',
      },
    },
    {
      id: 'alianca',
      title: 'A aliança e o arco',
      reference: 'Gênesis 8.20 – 9.17',
      picture: 'A família de Noé junto a um altar de pedras, fora da arca.',
      narratorText:
        'Fora da arca, Noé construiu um altar e adorou ao Senhor. Deus fez uma aliança, uma promessa firme, com Noé, com seus filhos e com todos os seres vivos: nunca mais um dilúvio vai destruir a terra.',
      activity: {
        instruction: 'Toque no céu para ver o sinal da aliança.',
        order: 'qualquer',
        hotspots: [
          {
            id: 'arco',
            say: 'O arco nas nuvens é o sinal que Deus deu. Quando ele aparece, lembramos que Deus cumpre o que promete.',
          },
        ],
        done: 'Deus é justo, cheio de graça e sempre fiel.',
      },
    },
  ] satisfies NoeScene[] as NoeScene[],
};

/** Um trecho narrado: um arquivo em public/audio/noe/<id>.mp3. */
export interface NarrationLine {
  id: string;
  text: string;
  kind: 'narration' | 'dramatization';
}

const narration = (id: string, text: string): NarrationLine => ({
  id,
  text,
  kind: 'narration',
});

const drama = (id: string, line: DialogueLine): NarrationLine => ({
  id,
  text: line.text,
  kind: line.kind,
});

/** O que se ouve e se lê ao abrir a cena. */
export function introLines(scene: NoeScene): NarrationLine[] {
  const lines = [narration(`${scene.id}-narracao`, scene.narratorText)];
  if (scene.activity) {
    lines.push(narration(`${scene.id}-instrucao`, scene.activity.instruction));
  }
  if (scene.map) {
    lines.push(
      drama(`${scene.id}-noe`, scene.map.noah),
      narration(`${scene.id}-instrucao`, scene.map.instruction),
    );
  }
  return lines;
}

/** Depois de um toque; `complete` acrescenta o fecho da atividade. */
export function tapLines(
  scene: NoeScene,
  hotspot: NoeHotspot,
  complete: boolean,
): NarrationLine[] {
  const lines = [narration(hotspot.id, hotspot.say)];
  if (complete && scene.activity) {
    lines.push(narration(`${scene.id}-fim`, scene.activity.done));
  }
  return lines;
}

export const memberLine = (member: NoeHotspot) =>
  narration(`familia-${member.id}`, member.say);

export const animalsLines = (map: NoeMap): NarrationLine[] => [
  narration('entrada-animais', map.animalsText),
  drama('entrada-animais-noe', map.animalsNoah),
  narration('entrada-animais-instrucao', map.animalsInstruction),
];

export const callLines = (call: NoeCall): NarrationLine[] => [
  drama(`chamar-${call.id}-noe`, call.noah),
  narration(`chamar-${call.id}`, call.say),
];

export const doorLine = (map: NoeMap) => narration('entrada-porta', map.door);

/**
 * Fecha a narração que antecede um botão de seguir em frente. Só é tocada, não
 * escrita: o desenho da mão a acompanha.
 */
export const cueLine = narration(
  'toque-mao',
  'Agora toque no botão com a mãozinha.',
);

export const gameIntro = (game: NoeGame) =>
  narration(`${game.id}-instrucao`, game.instruction);
export const gameRight = (game: NoeGame) =>
  narration(`${game.id}-certo`, game.right);
export const gameDone = (game: NoeGame) =>
  narration(`${game.id}-fim`, game.done);
export const cardLine = (id: CardId) => narration(`carta-${id}`, cardNames[id]);

/** Textos do mapa de fases. */
export const levelMap = {
  instruction: narration(
    'mapa-instrucao',
    'Toque em um número para jogar. Cada fase concluída abre o próximo lugar.',
  ),
  locked: narration(
    'mapa-trancada',
    'Este lugar ainda está fechado. Jogue a fase anterior primeiro.',
  ),
  giftLocked: narration(
    'presente-fechado',
    'Este presente ainda está fechado.',
  ),
};

/** O nome de cada fase, falado no mapa. */
export const phaseLine = (index: number) =>
  narration(
    `fase-${index + 1}`,
    `Fase ${index + 1}. ${noeStory.scenes[index].title}.`,
  );

/** `sober`: partes sobre o juízo se concluem sem festa. */
export const celebrations: { sober: boolean; text: string }[] = [
  { sober: true, text: 'Você ouviu esta parte da história.' },
  { sober: false, text: 'Muito bem! Você ajudou com a arca.' },
  { sober: false, text: 'Muito bem! A família e os animais entraram na arca.' },
  {
    sober: true,
    text: 'Você ouviu uma parte muito séria da história. Deus guardou quem estava na arca.',
  },
  { sober: false, text: 'Muito bem! A terra secou.' },
  {
    sober: false,
    text: 'Você chegou ao fim da história. Deus é fiel e cumpre o que promete.',
  },
];

export const celebrationLine = (index: number) =>
  narration(`festa-${index + 1}`, celebrations[index].text);

/**
 * Lembranças fixas: sempre as mesmas, depois das mesmas fases (`afterPhase`) ou
 * atividades (`afterGame`). `phase` é a fase em que se ganha.
 */
export const gifts = [
  {
    id: 'folha' as const,
    afterPhase: 5,
    phase: 5,
    name: 'Folha de oliveira',
    line: narration(
      'presente-folha',
      'Um presente: a folha de oliveira, como a que a pomba trouxe no bico.',
    ),
  },
  {
    id: 'arco' as const,
    afterPhase: 6,
    phase: 6,
    name: 'Arco-íris',
    line: narration(
      'presente-arco',
      'Um presente: o arco nas nuvens, sinal da aliança de Deus.',
    ),
  },
  {
    id: 'arca' as const,
    afterGame: 'monte-arca' as const,
    phase: 2,
    name: 'A arca',
    line: narration(
      'presente-arca',
      'Um presente: a arca que Deus mandou Noé fazer.',
    ),
  },
  {
    id: 'animais' as const,
    afterGame: 'pares' as const,
    phase: 5,
    name: 'Os animais',
    line: narration(
      'presente-animais',
      'Um presente: os animais que Deus guardou na arca.',
    ),
  },
];

export type Gift = (typeof gifts)[number];

export const collectionLine = narration(
  'presentes-instrucao',
  'Estes são os seus presentes da história. Toque em um deles.',
);

/** Na coleção, o que ainda está fechado diz onde se abre. */
export const closedGiftLine = (gift: Gift) =>
  narration(
    `presente-fase-${gift.phase}`,
    `Este presente ainda está fechado. Ele abre na fase ${gift.phase}.`,
  );

/** Ao abrir "Histórias". */
export const storyLine = narration(
  'historia-noe',
  'Noé e a arca. Deus julgou o pecado, mostrou graça a Noé e cumpriu o que prometeu.',
);

/** Ao abrir "Pessoas". */
export const peopleLine = narration(
  'pessoas-instrucao',
  'Estas são as pessoas da história de Noé. Toque em cada uma para conhecer.',
);

export const characterLine = (id: string) =>
  narration(
    `pessoa-${id}`,
    noeStory.characters.find((person) => person.id === id)!.say,
  );

/** Todos os trechos, para o gerador de áudio e para os testes. */
export function allLines(): NarrationLine[] {
  const map = [
    cueLine,
    levelMap.instruction,
    levelMap.locked,
    levelMap.giftLocked,
    ...noeStory.scenes.flatMap((_, i) => [phaseLine(i), celebrationLine(i)]),
    ...gifts.map((gift) => gift.line),
    ...(Object.keys(cardNames) as CardId[]).map(cardLine),
    collectionLine,
    storyLine,
    peopleLine,
    ...noeStory.characters.map((person) => characterLine(person.id)),
    // Dois presentes da mesma fase dizem a mesma frase, em um só arquivo.
    ...new Map(
      gifts.map(closedGiftLine).map((line) => [line.id, line]),
    ).values(),
  ];
  const scenes = noeStory.scenes.flatMap((scene: NoeScene) => {
    const { activity, map, game } = scene;
    return [
      ...introLines(scene),
      ...(activity?.hotspots.flatMap((spot) => tapLines(scene, spot, false)) ??
        []),
      ...(activity ? [narration(`${scene.id}-fim`, activity.done)] : []),
      ...(game ? [gameIntro(game), gameRight(game), gameDone(game)] : []),
      ...(map
        ? [
            ...map.family.map(memberLine),
            ...animalsLines(map),
            ...map.calls.flatMap(callLines),
            doorLine(map),
          ]
        : []),
    ];
  });
  return [...map, ...scenes];
}
