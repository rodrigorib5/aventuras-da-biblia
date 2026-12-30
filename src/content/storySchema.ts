/**
 * Os campos que todo episódio precisa ter (§4.4) e o que vale como aprovação.
 * Usado por testes e scripts, fora do bundle.
 */
import type { Review } from './noe-review.ts';

interface Dialogue {
  characterId: string;
  kind: 'dramatization' | 'adapted-scripture';
  text: string;
  /** Obrigatória quando a fala adapta as Escrituras. */
  reference?: string;
}

interface Activity {
  instruction: string;
  /** Um alvo pode não ter fala; com o campo, ele não pode estar vazio. */
  hotspots: { id: string; say?: string }[];
  done: string;
}

export interface Story {
  id: string;
  title: string;
  period: string;
  characters: {
    id: string;
    name: string;
    say: string;
    references: string[];
  }[];
  biblicalReferences: string[];
  summary: string;
  learningGoal: string;
  theologicalTheme: string;
  /** Cenas, com o roteiro do narrador, as falas e as atividades. */
  scenes: {
    id: string;
    title: string;
    reference: string;
    picture: string;
    narratorText: string;
    map?: {
      noah: Dialogue;
      animalsNoah: Dialogue;
      calls: { noah: Dialogue; say: string }[];
    };
    meeting?: {
      say: Dialogue;
      instruction: string;
      people: { id: string; say: string }[];
      gathered: string;
      gatheredSay: Dialogue;
      gatheredInstruction: string;
      callsLabel: string;
      calls: { id: string; label: string; say: string; drama?: Dialogue }[];
      follow?: string;
      closing: string;
    };
    activity?: Activity;
    game?: {
      id: string;
      type: string;
      reference: string;
      instruction: string;
      right: string;
      done: string;
    };
  }[];
  vocabulary: { word: string; meaning: string }[];
  parentNotes: string[];
  sensitivityNotes: string[];
  /** Perguntas para o adulto conversar com a criança. */
  talk: { question: string; reference: string }[];
  /** Estado editorial, revisor e data de aprovação. */
  review: Review;
}

type Item = Record<string, unknown>;

const item = (value: unknown): Item =>
  typeof value === 'object' && value !== null ? (value as Item) : {};

const filled = (value: unknown): boolean =>
  typeof value === 'string' && value.trim() !== '';

/** Uma data que existe no calendário e não está no futuro. */
function isPastDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value) &&
    date.getTime() <= Date.now()
  );
}

/**
 * O que falta no episódio; vazio quando é válido. `textCode` é o código dos
 * textos atuais: uma aprovação de outro texto não vale.
 */
export function storyProblems(value: unknown, textCode: string): string[] {
  const problems: string[] = [];
  const missing = (path: string) => problems.push(`${path}: falta preencher`);

  function texts(object: Item, path: string, keys: string[]): void {
    for (const key of keys) {
      if (!filled(object[key])) missing(`${path}${key}`);
    }
  }

  /** Uma lista com pelo menos um item; devolve os itens com o caminho. */
  function list(object: Item, path: string, key: string): [Item, string][] {
    const found = object[key];
    if (!Array.isArray(found) || found.length === 0) {
      missing(`${path}${key}`);
      return [];
    }
    return found.map((entry, i) => [item(entry), `${path}${key}[${i}]`]);
  }

  function lines(object: Item, path: string, key: string): void {
    const found = object[key];
    if (!Array.isArray(found) || found.length === 0 || !found.every(filled)) {
      missing(`${path}${key}`);
    }
  }

  function dialogue(found: unknown, path: string): void {
    const line = item(found);
    texts(line, `${path}.`, ['characterId', 'text']);
    if (line.kind === 'adapted-scripture') {
      texts(line, `${path}.`, ['reference']);
    } else if (line.kind !== 'dramatization') {
      problems.push(`${path}.kind: fala sem identificação`);
    }
  }

  const story = item(value);
  texts(story, '', [
    'id',
    'title',
    'period',
    'summary',
    'learningGoal',
    'theologicalTheme',
  ]);
  lines(story, '', 'biblicalReferences');
  lines(story, '', 'parentNotes');
  lines(story, '', 'sensitivityNotes');
  for (const [person, path] of list(story, '', 'characters')) {
    texts(person, `${path}.`, ['id', 'name', 'say']);
    lines(person, `${path}.`, 'references');
  }
  for (const [entry, path] of list(story, '', 'vocabulary')) {
    texts(entry, `${path}.`, ['word', 'meaning']);
  }
  for (const [entry, path] of list(story, '', 'talk')) {
    texts(entry, `${path}.`, ['question', 'reference']);
  }

  let activities = 0;
  for (const [scene, path] of list(story, '', 'scenes')) {
    texts(scene, `${path}.`, [
      'id',
      'title',
      'reference',
      'picture',
      'narratorText',
    ]);
    if (scene.activity) {
      activities += 1;
      const activity = item(scene.activity);
      texts(activity, `${path}.activity.`, ['instruction', 'done']);
      for (const [spot, at] of list(
        activity,
        `${path}.activity.`,
        'hotspots',
      )) {
        texts(spot, `${at}.`, spot.say === undefined ? ['id'] : ['id', 'say']);
      }
    }
    if (scene.game) {
      activities += 1;
      texts(item(scene.game), `${path}.game.`, [
        'id',
        'type',
        'reference',
        'instruction',
        'right',
        'done',
      ]);
    }
    if (scene.map) {
      activities += 1;
      const map = item(scene.map);
      const at = `${path}.map.`;
      texts(map, at, [
        'instruction',
        'animalsText',
        'animalsInstruction',
        'door',
      ]);
      for (const [member, memberPath] of list(map, at, 'family')) {
        texts(member, `${memberPath}.`, ['id', 'say']);
      }
      dialogue(map.noah, `${at}noah`);
      dialogue(map.animalsNoah, `${at}animalsNoah`);
      for (const [call, callPath] of list(map, at, 'calls')) {
        texts(call, `${callPath}.`, ['id', 'label', 'say']);
        dialogue(call.noah, `${callPath}.noah`);
      }
    }
    if (scene.meeting) {
      activities += 1;
      const meeting = item(scene.meeting);
      const at = `${path}.meeting.`;
      texts(meeting, at, [
        'instruction',
        'gathered',
        'gatheredInstruction',
        'callsLabel',
        'closing',
      ]);
      for (const [person, personPath] of list(meeting, at, 'people')) {
        texts(person, `${personPath}.`, ['id', 'say']);
      }
      if (meeting.follow !== undefined) texts(meeting, at, ['follow']);
      dialogue(meeting.say, `${at}say`);
      dialogue(meeting.gatheredSay, `${at}gatheredSay`);
      for (const [call, callPath] of list(meeting, at, 'calls')) {
        texts(call, `${callPath}.`, ['id', 'label', 'say']);
        if (call.drama) dialogue(call.drama, `${callPath}.drama`);
      }
    }
  }
  if (activities === 0) missing('scenes.activity');

  const review = item(story.review);
  const status = review.editorialStatus;
  if (status === 'approved' || status === 'published') {
    if (!filled(review.reviewer)) missing('review.reviewer');
    if (!isPastDate(review.approvedAt)) {
      problems.push('review.approvedAt: data AAAA-MM-DD, até hoje');
    }
    if (review.textCode !== textCode) {
      problems.push(
        `review.textCode: o texto atual é ${textCode}; falta nova revisão`,
      );
    }
  } else if (status !== 'draft' && status !== 'theological_review') {
    missing('review.editorialStatus');
  }

  return problems;
}
