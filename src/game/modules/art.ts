/** Os desenhos de src/art dentro das cenas. Tamanhos em unidades da cena. */
import * as Phaser from 'phaser';
import {
  ART,
  PICTURES,
  pictureUrl,
  svgFile,
  type ArtName,
} from '../../art/art';
import { DANIEL_ART } from '../../art/daniel';
import { DAVI_ART } from '../../art/davi';
import { MOISES_ART } from '../../art/moises';
import type { StoryId } from '../../content/episode';

export const INK = 0x1d2050;

type Scene = Phaser.Scene;
type Drawing = keyof typeof ART;
type G = Phaser.GameObjects.Graphics;

// Grandes o bastante para os maiores usos na cena de 1024 x 768.
const BIG: Partial<Record<ArtName, number>> = {
  arca: 768,
  arcoirisSemNuvens: 1024,
};

// Os desenhos de sempre que as cenas das outras histórias também usam.
const SHARED: Drawing[] = [
  'mao',
  'sol',
  'lua',
  'estrela',
  'arbusto',
  'flor',
  'pedra',
];

/** Os SVG comuns e os da história: a cena não carrega os das outras. */
function drawingsOf(story: StoryId): Drawing[] {
  if (story === 'moises') {
    return [...SHARED, ...(Object.keys(MOISES_ART) as Drawing[])];
  }
  if (story === 'davi') {
    // O gramado de ground() e a casa de Jessé.
    return [
      ...SHARED,
      'arvore',
      'pinheiro',
      'casa',
      ...(Object.keys(DAVI_ART) as Drawing[]),
    ];
  }
  if (story === 'daniel') {
    return [
      ...SHARED,
      'arvore',
      'palmeira',
      'jarro',
      'chamas',
      'monte',
      'janela',
      ...(Object.keys(DANIEL_ART) as Drawing[]),
    ];
  }
  return (Object.keys(ART) as Drawing[]).filter(
    (name) =>
      !(name in MOISES_ART) && !(name in DAVI_ART) && !(name in DANIEL_ART),
  );
}

/** Põe os desenhos da história na fila; devolve como liberar as URLs. */
export function loadArt(scene: Scene, story: StoryId): () => void {
  // O leão é um desenho de Noé que Daniel também usa.
  const borrowed = story === 'daniel' ? (['leao'] as const) : [];
  for (const name of [...PICTURES.comuns, ...PICTURES[story], ...borrowed]) {
    scene.load.image(name, pictureUrl(name));
  }
  const urls = drawingsOf(story).map((key) => {
    const size = BIG[key] ?? 320;
    const url = URL.createObjectURL(
      new Blob([svgFile(ART[key], size)], { type: 'image/svg+xml' }),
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
  key: ArtName,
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

/** (x, y) são os pés. Altura aproximada: 180. */
export function person(
  scene: Scene,
  x: number,
  y: number,
  who: ArtName,
  s = 1,
) {
  const shadow = scene.add.ellipse(0, 0, 100, 24, 0x000000, 0.18);
  // Os pés ficam a 93% da altura do desenho.
  const body = art(scene, 0, 0, who, 200, 0.5, 0.93);
  const figure = scene.add.container(0, 0, [body]);
  return scene.add
    .container(x, y, [shadow, figure])
    .setScale(s)
    .setData({ figure, body });
}

/** Passo: balança o corpo e dá um pulinho. Parado, volta ao lugar. */
export function step(
  walker: Phaser.GameObjects.Container,
  time: number,
  moving: boolean,
) {
  const figure = walker.getData('figure') as Phaser.GameObjects.Container;
  const swing = moving ? Math.sin(time / 80) : 0;
  figure.setAngle(swing * 3);
  figure.y = -Math.abs(swing) * 9;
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
