/**
 * Episódio "Noé e a arca" — RASCUNHO, sem revisão bíblico-teológica.
 * Tudo é narração em paráfrase: não há falas nem citações. Só um revisor
 * humano pode mudar o editorialStatus.
 */
export type NoeSceneId =
  'deus-viu' | 'arca' | 'entrada' | 'diluvio' | 'pomba' | 'alianca';

export interface NoeHotspot {
  id: string;
  /** Narrado quando a criança toca. */
  say: string;
}

export interface NoeScene {
  id: NoeSceneId;
  title: string;
  reference: string;
  /** Descrição do desenho, para leitores de tela. */
  picture: string;
  narratorText: string;
  activity?: {
    instruction: string;
    /** 'qualquer': em qualquer ordem. 'sequencia': o mesmo alvo, passo a passo. */
    order: 'qualquer' | 'sequencia';
    hotspots: NoeHotspot[];
    done: string;
  };
}

export const noeStory = {
  id: 'noe-e-a-arca',
  title: 'Noé e a arca',
  editorialStatus: 'draft' as const,
  contentVersion: 1,
  biblicalReferences: ['Gênesis 6–9'],
  theologicalTheme: 'Juízo, graça e fidelidade de Deus',
  parentNotes: [
    'O relato não é sobre animais fofinhos: Deus julga o pecado com seriedade, mostra graça a Noé e cumpre o que promete. Converse sobre isso com calma e responda às perguntas da criança com a Bíblia aberta.',
    'Noé não foi salvo por ser perfeito: ele encontrou graça diante do Senhor (Gênesis 6.8), andava com Deus e creu (Hebreus 11.7).',
    'Para conversar sobre Cristo: o Novo Testamento relaciona o dilúvio com a salvação e com a volta de Jesus (1 Pedro 3.18–22; Mateus 24.37–39).',
    'Os desenhos são ilustrativos. A aparência das pessoas, da arca e das paisagens não é informada dessa forma pelo texto bíblico.',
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
    },
    {
      id: 'entrada',
      title: 'Entrando na arca',
      reference: 'Gênesis 7.1–16',
      picture:
        'Noé, sua esposa, os três filhos e as esposas deles, e animais indo para a porta da arca.',
      narratorText:
        'Chegou o dia. Noé entrou na arca com sua esposa, seus filhos Sem, Cam e Jafé, e as esposas deles. Eram oito pessoas. Os animais foram até Noé e entraram, machos e fêmeas, como Deus tinha dito. Então o Senhor fechou a porta.',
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
}

/** O que se ouve e se lê ao abrir a cena. */
export function introLines(scene: NoeScene): NarrationLine[] {
  const lines = [{ id: `${scene.id}-narracao`, text: scene.narratorText }];
  if (scene.activity) {
    lines.push({
      id: `${scene.id}-instrucao`,
      text: scene.activity.instruction,
    });
  }
  return lines;
}

/** Depois de um toque; `complete` acrescenta o fecho da atividade. */
export function tapLines(
  scene: NoeScene,
  hotspot: NoeHotspot,
  complete: boolean,
): NarrationLine[] {
  const lines = [{ id: hotspot.id, text: hotspot.say }];
  if (complete && scene.activity) {
    lines.push({ id: `${scene.id}-fim`, text: scene.activity.done });
  }
  return lines;
}

/** Todos os trechos, para o gerador de áudio e para os testes. */
export function allLines(): NarrationLine[] {
  return noeStory.scenes.flatMap((scene) => [
    ...introLines(scene),
    ...(scene.activity?.hotspots.flatMap((spot) =>
      tapLines(scene, spot, false),
    ) ?? []),
    ...(scene.activity
      ? [{ id: `${scene.id}-fim`, text: scene.activity.done }]
      : []),
  ]);
}
