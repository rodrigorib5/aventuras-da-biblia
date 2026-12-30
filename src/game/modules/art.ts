/** Os desenhos de src/art dentro das cenas. Tamanhos em unidades da cena. */
import * as Phaser from 'phaser';
import {
  ART,
  FAMILY,
  memberArt,
  svgFile,
  type ArtName,
  type MemberName,
} from '../../art/art';
import { MOISES_ART } from '../../art/moises';
import type { StoryId } from '../../content/episode';

export const INK = 0x1d2050;

type Scene = Phaser.Scene;
type G = Phaser.GameObjects.Graphics;
export type Key = ArtName | `membro-${MemberName}`;

const MEMBERS = Object.keys(FAMILY) as MemberName[];
// Grandes o bastante para os maiores usos na cena de 1024 x 768.
const BIG: Partial<Record<Key, number>> = {
  arca: 768,
  arcoirisSemNuvens: 1024,
};

// Os desenhos de sempre que as cenas de Moisés também usam.
const SHARED: ArtName[] = [
  'mao',
  'sol',
  'lua',
  'estrela',
  'arbusto',
  'ovelha',
  'flor',
  'pedra',
];

/** Os desenhos comuns e os da história: a cena não carrega os da outra. */
function filesOf(story: StoryId): [Key, string][] {
  const names =
    story === 'moises'
      ? [...SHARED, ...(Object.keys(MOISES_ART) as ArtName[])]
      : (Object.keys(ART) as ArtName[]).filter((name) => !(name in MOISES_ART));
  const drawings = names.map((name): [Key, string] => [name, ART[name]]);
  if (story === 'moises') return drawings;
  return [
    ...drawings,
    ...MEMBERS.map((name): [Key, string] => [
      `membro-${name}`,
      memberArt(name),
    ]),
  ];
}

/** Põe os desenhos da história na fila; devolve como liberar as URLs. */
export function loadArt(scene: Scene, story: StoryId): () => void {
  const urls = filesOf(story).map(([key, inner]) => {
    const size = BIG[key] ?? 320;
    const url = URL.createObjectURL(
      new Blob([svgFile(inner, size)], { type: 'image/svg+xml' }),
    );
    scene.load.svg(key, url, { width: size, height: size });
    return url;
  });
  return () => urls.forEach((url) => URL.revokeObjectURL(url));
}

/** `size` é o lado do quadrado; (ox, oy) o ponto de apoio dentro dele. */
export function art(
  scene: Scene,
  x: number,
  y: number,
  key: Key,
  size: number,
  ox = 0.5,
  oy = 0.5,
) {
  return scene.add
    .image(x, y, key)
    .setOrigin(ox, oy)
    .setDisplaySize(size, size);
}

/**
 * Quanto o céu e o chão passam do quadro de 1024 x 768, para cada lado: a tela
 * pode mostrar além dele (ver view.ts).
 */
export const BLEED = 3000;

/** Uma faixa de cor de fora a fora, de `y` até `bottom`. */
export function band(
  g: G,
  color: number,
  y: number,
  bottom = 768 + BLEED,
  alpha = 1,
) {
  g.fillStyle(color, alpha);
  g.fillRect(-BLEED, y, 1024 + 2 * BLEED, bottom - y);
}

export function sky(scene: Scene, top: number, bottom: number): void {
  const g = scene.add.graphics();
  band(g, top, -BLEED, 0);
  g.fillGradientStyle(top, top, bottom, bottom);
  g.fillRect(-BLEED, 0, 1024 + 2 * BLEED, 768);
  band(g, bottom, 768);
}

export function cloud(
  scene: Scene,
  x: number,
  y: number,
  color = 0xffffff,
  s = 1,
) {
  const g = scene.add.graphics({ x, y }).setScale(s);
  g.fillStyle(color);
  g.fillCircle(-55, 10, 40).fillCircle(0, -10, 60).fillCircle(60, 10, 45);
  g.fillRoundedRect(-95, 10, 200, 42, 21);
  return g;
}

export function hill(
  g: G,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
) {
  g.fillStyle(color).fillEllipse(x, y, w, h);
}

/** (x, y) são os pés. Altura aproximada: 190. */
export function person(
  scene: Scene,
  x: number,
  y: number,
  who: MemberName | ArtName,
  s = 1,
) {
  const shadow = scene.add.ellipse(0, 0, 100, 24, 0x000000, 0.18);
  const leg = (side: number) => {
    const g = scene.add.graphics({ x: side * 17, y: -18 });
    g.fillStyle(0x5a516c).fillRoundedRect(-9, -4, 18, 22, 8);
    return g;
  };
  const legs = [leg(-1), leg(1)];
  const key: Key = who in FAMILY ? `membro-${who as MemberName}` : (who as Key);
  // Os pés ficam a 93% da altura do desenho.
  const body = art(scene, 0, -10, key, 200, 0.5, 0.93);
  const figure = scene.add.container(0, 0, [...legs, body]);
  return scene.add
    .container(x, y, [shadow, figure])
    .setScale(s)
    .setData({ figure, legs });
}

/** Passo: balança o corpo e alterna os pés. Parado, volta ao lugar. */
export function step(
  walker: Phaser.GameObjects.Container,
  time: number,
  moving: boolean,
) {
  const figure = walker.getData('figure') as Phaser.GameObjects.Container;
  const legs = walker.getData('legs') as G[];
  const swing = moving ? Math.sin(time / 80) : 0;
  figure.setAngle(swing * 3);
  figure.y = -Math.abs(swing) * 7;
  legs.forEach((leg, i) => {
    leg.y = -18 - Math.max(0, i ? swing : -swing) * 12;
  });
}

/** Arca: (x, y) é o meio da base do casco. Largura 520. */
export function ark(scene: Scene, x: number, y: number) {
  return scene.add.container(x, y, [art(scene, 0, 0, 'arca', 542, 0.5, 0.92)]);
}

export type Animal = 'elefante' | 'girafa' | 'ovelha' | 'leao' | 'passaro';

/** (x, y) são os pés; virado para a direita. */
export function animal(
  scene: Scene,
  x: number,
  y: number,
  kind: Animal,
  s = 1,
) {
  const flying = kind === 'passaro';
  const size = {
    elefante: 190,
    girafa: 210,
    leao: 160,
    ovelha: 140,
    passaro: 110,
  }[kind];
  // Os desenhos olham para a esquerda.
  const image = art(
    scene,
    0,
    0,
    flying ? 'pomba' : kind,
    size,
    0.5,
    flying ? 0.7 : 0.94,
  ).setFlipX(kind !== 'leao');
  return scene.add.container(x, y, [image]).setScale(s);
}

/** A pomba, com ou sem a folha de oliveira no bico. */
export function dove(scene: Scene, x: number, y: number) {
  const image = art(scene, 0, 0, 'pomba', 150).setFlipX(true);
  return {
    body: scene.add.container(x, y, [image]),
    carry: (leaf: boolean) =>
      image.setTexture(leaf ? 'pombaFolha' : 'pomba').setDisplaySize(150, 150),
  };
}
