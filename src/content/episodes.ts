/**
 * As histórias que as telas jogam. Só as telas baixadas depois do início
 * importam este arquivo: ele traz o texto de todas.
 */
import type { Episode, StoryId } from './episode.ts';
import * as moises from './moises.ts';
import * as moisesQuiz from './moises-quiz.ts';
import * as noe from './noe.ts';
import * as noeQuiz from './noe-quiz.ts';

export const episodes: Record<StoryId, Episode> = {
  noe: {
    id: 'noe',
    story: noe.noeStory,
    nameLine: moises.nameLines.noe,
    storyLine: noe.storyLine,
    peopleLine: noe.peopleLine,
    characterLine: (id) => noe.characterLine(id as noe.NoeCharacter['id']),
    closedGiftLine: noe.closedGiftLine,
    celebrations: noe.celebrations,
    gifts: noe.gifts,
    cards: (Object.keys(noe.cardNames) as noe.CardId[]).map((id) => ({
      id,
      art: id,
      line: noe.cardLine(id),
      // O passarinho do mapa dá o canto da pomba.
      sound: id === 'pomba' ? 'passaro' : id,
    })),
    questionsOf: noeQuiz.questionsOf,
    phaseLine: noe.phaseLine,
    celebrationLine: noe.celebrationLine,
    gatherOf: noe.gatherOf,
    introLines: noe.introLines,
    tapLines: noe.tapLines,
    gameIntro: noe.gameIntro,
    gameRight: noe.gameRight,
    gameDone: noe.gameDone,
    promptLine: noeQuiz.promptLine,
    rightLine: noeQuiz.rightLine,
    optionLine: noeQuiz.optionLine,
    look: {
      walker: 'noe',
      goal: { art: 'arca', size: 136 },
      parties: ['noe', 'madeira', 'arca', 'nuvem', 'pombaFolha', 'arcoiris'],
      // Noé anda pelo campo, e as luzes da arca se acendem.
      touches: { 'deus-viu': 3, diluvio: 3 },
      gifts: {
        arca: 'arca',
        folha: 'folha',
        arco: 'arcoiris',
        animais: 'animais',
      },
      puzzle: {
        title: 'Montar a arca',
        ground: '#7ed15a',
        horizon: 150,
        sprites: [
          ['sol', 45, 48, 72],
          ['pinheiro', 258, 60, 92],
          ['arca', 150, 100, 166],
          ['noe', 44, 150, 88],
          ['flor', 262, 156, 64],
        ],
      },
    },
  },
  moises: {
    id: 'moises',
    story: moises.moisesStory,
    nameLine: moises.nameLines.moises,
    storyLine: moises.storyLine,
    peopleLine: moises.peopleLine,
    characterLine: moises.characterLine,
    closedGiftLine: moises.closedGiftLine,
    celebrations: moises.celebrations,
    gifts: moises.gifts,
    cards: moises.cards,
    questionsOf: moisesQuiz.questionsOf,
    phaseLine: moises.phaseLine,
    celebrationLine: moises.celebrationLine,
    gatherOf: moises.gatherOf,
    introLines: moises.introLines,
    tapLines: moises.tapLines,
    gameIntro: moises.gameIntro,
    gameRight: moises.gameRight,
    gameDone: moises.gameDone,
    promptLine: moisesQuiz.promptLine,
    rightLine: moisesQuiz.rightLine,
    optionLine: moisesQuiz.optionLine,
    look: {
      walker: 'moises',
      goal: { art: 'mar', size: 128 },
      parties: [
        'cestoBebe',
        'sarca',
        'palacio',
        'luz',
        'porta',
        'colunaNuvem',
        'mar',
      ],
      gifts: { cesto: 'cestoBebe', arbusto: 'sarca', pao: 'pao', mar: 'mar' },
      puzzle: {
        title: 'Montar o desenho',
        ground: '#e8cf8e',
        horizon: 88,
        sprites: [
          ['sol', 48, 45, 70],
          ['monte', 150, 55, 112],
          ['sarca', 250, 54, 94],
          ['moises', 48, 150, 96],
          ['sandalias', 150, 162, 70],
          ['ovelha', 252, 156, 84],
        ],
      },
    },
  },
};
