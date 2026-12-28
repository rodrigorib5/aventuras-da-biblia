/** Desenhos originais, feitos em código. Todos os tamanhos em unidades da cena. */
import * as Phaser from 'phaser';

export const INK = 0x59483d;
const SKIN = 0xc68e63;

type Scene = Phaser.Scene;
type G = Phaser.GameObjects.Graphics;

export function sky(scene: Scene, top: number, bottom: number): void {
  scene.add
    .graphics()
    .fillGradientStyle(top, top, bottom, bottom)
    .fillRect(0, 0, 1024, 768);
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

export interface PersonLook {
  robe: number;
  trim: number;
  skin?: number;
  hair: number;
  style:
    'elder' | 'short' | 'curly' | 'band' | 'scarf' | 'bun' | 'braid' | 'long';
}

export const FAMILY = {
  noe: { robe: 0x9c6b4e, trim: 0xf6cf65, hair: 0xd9d4cc, style: 'elder' },
  esposa: { robe: 0xa25d7a, trim: 0xf2c6d4, hair: 0xb9b2a8, style: 'scarf' },
  sem: { robe: 0x2f6f9f, trim: 0xbfe0f2, hair: 0x2b1d16, style: 'short' },
  'esposa-sem': {
    robe: 0x6fb3d9,
    trim: 0x244c67,
    hair: 0x3b2418,
    style: 'bun',
  },
  cam: {
    robe: 0xd9653f,
    trim: 0xffd9a0,
    hair: 0x1f140f,
    style: 'curly',
    skin: 0xa86f48,
  },
  'esposa-cam': {
    robe: 0xf0a94a,
    trim: 0x8a3b22,
    hair: 0x24170f,
    style: 'braid',
    skin: 0xb47b52,
  },
  jafe: {
    robe: 0x4f8a52,
    trim: 0xf6cf65,
    hair: 0x7a4a24,
    style: 'band',
    skin: 0xd6a074,
  },
  'esposa-jafe': {
    robe: 0x8e6bb0,
    trim: 0xe7d6f5,
    hair: 0x6b3d1f,
    style: 'long',
    skin: 0xd6a074,
  },
} satisfies Record<string, PersonLook>;

export const NOAH: PersonLook = FAMILY.noe;

/** (x, y) são os pés. Altura aproximada: 185. */
export function person(
  scene: Scene,
  x: number,
  y: number,
  look: PersonLook,
  s = 1,
  serious = false,
) {
  const { robe, trim, hair, style, skin = SKIN } = look;
  const shadow = scene.add.ellipse(0, 0, 96, 24, 0x000000, 0.18);
  const leg = (side: number) => {
    const g = scene.add.graphics({ x: side * 17, y: -22 });
    g.fillStyle(skin).fillRoundedRect(-8, 0, 16, 20, 6);
    g.fillStyle(INK).fillEllipse(side * 4, 20, 32, 14);
    return g;
  };
  const legs = [leg(-1), leg(1)];

  const b = scene.add.graphics().lineStyle(5, INK);
  // Cabelo comprido e véu ficam atrás da cabeça e do corpo.
  if (style === 'long')
    b.fillStyle(hair).fillRoundedRect(-46, -178, 92, 108, 40);
  if (style === 'scarf') {
    b.fillStyle(trim).fillRoundedRect(-47, -186, 94, 112, 42);
    b.strokeRoundedRect(-47, -186, 94, 112, 42);
  }
  for (const side of [-1, 1]) {
    b.fillStyle(robe)
      .fillEllipse(side * 40, -70, 26, 56)
      .strokeEllipse(side * 40, -70, 26, 56);
    b.fillStyle(skin)
      .fillCircle(side * 43, -43, 10)
      .strokeCircle(side * 43, -43, 10);
  }
  const body = [
    new Phaser.Math.Vector2(-27, -104),
    new Phaser.Math.Vector2(27, -104),
    new Phaser.Math.Vector2(44, -14),
    new Phaser.Math.Vector2(-44, -14),
  ];
  b.fillStyle(robe).fillPoints(body, true).strokePoints(body, true);
  b.fillStyle(trim).fillRect(-35, -62, 70, 12);
  b.fillRect(-42, -26, 84, 8);

  const h = scene.add.graphics().lineStyle(5, INK);
  h.fillStyle(skin).fillCircle(0, -132, 40).strokeCircle(0, -132, 40);
  h.fillStyle(hair);
  if (style === 'curly') {
    for (let a = 180; a <= 360; a += 30) {
      const r = Phaser.Math.DegToRad(a);
      h.fillCircle(Math.cos(r) * 37, -134 + Math.sin(r) * 37, 16);
    }
  } else if (style !== 'scarf') {
    h.slice(0, -140, 41, Math.PI, 0).fillPath();
  } else {
    h.fillStyle(trim).slice(0, -138, 43, Math.PI, 0).fillPath();
  }
  if (style === 'bun')
    h.fillStyle(hair).fillCircle(0, -184, 19).strokeCircle(0, -184, 19);
  if (style === 'band') h.fillStyle(trim).fillRect(-40, -158, 80, 11);
  if (style === 'braid') {
    for (let i = 0; i < 4; i++)
      h.fillStyle(hair).fillCircle(40, -122 + i * 18, 12 - i);
  }
  if (style === 'elder') {
    h.fillStyle(hair).fillEllipse(0, -98, 66, 50);
    h.fillEllipse(-15, -116, 34, 14).fillEllipse(15, -116, 34, 14);
  }
  // Olhos grandes com brilho e bochechas: rostos amigáveis.
  for (const side of [-1, 1]) {
    h.fillStyle(0xffffff).fillCircle(side * 14, -136, 10);
    h.fillStyle(INK).fillCircle(side * 14, -135, 6);
    h.fillStyle(0xffffff).fillCircle(side * 14 + 2, -138, 2);
    h.fillStyle(0xef7f72, 0.55).fillCircle(side * 26, -121, 7);
  }
  h.lineStyle(4, INK);
  const mouth = style === 'elder' ? -110 : -118;
  if (serious) h.lineBetween(-9, mouth + 4, 9, mouth + 4);
  else
    h.beginPath()
      .arc(0, mouth - 4, 11, 0.35, Math.PI - 0.35)
      .strokePath();

  const figure = scene.add.container(0, 0, [...legs, b, h]);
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
  const legs = walker.getData('legs') as Phaser.GameObjects.Graphics[];
  const swing = moving ? Math.sin(time / 80) : 0;
  figure.setAngle(swing * 3);
  figure.y = -Math.abs(swing) * 7;
  legs.forEach((leg, i) => {
    leg.y = -22 - Math.max(0, i ? swing : -swing) * 12;
  });
}

/** Arca: (x, y) é o meio da base do casco. Largura 560. */
export function ark(scene: Scene, x: number, y: number, doorOpen = false) {
  const g = scene.add.graphics();
  g.lineStyle(7, INK);
  const hull = [
    new Phaser.Math.Vector2(-290, -170),
    new Phaser.Math.Vector2(290, -170),
    new Phaser.Math.Vector2(225, 0),
    new Phaser.Math.Vector2(-225, 0),
  ];
  g.fillStyle(0xa8703f).fillPoints(hull, true).strokePoints(hull, true);
  g.lineStyle(4, 0x7a4d2a);
  for (const dy of [-130, -88, -46]) g.lineBetween(-258, dy, 258, dy);
  g.lineStyle(7, INK);
  g.fillStyle(0xc18a52)
    .fillRect(-180, -270, 360, 100)
    .strokeRect(-180, -270, 360, 100);
  const roof = [
    new Phaser.Math.Vector2(-215, -265),
    new Phaser.Math.Vector2(0, -340),
    new Phaser.Math.Vector2(215, -265),
  ];
  g.fillStyle(0x7a4d2a).fillPoints(roof, true).strokePoints(roof, true);
  g.fillStyle(0xf6cf65)
    .fillRect(-30, -250, 60, 48)
    .strokeRect(-30, -250, 60, 48);
  if (doorOpen) {
    g.fillStyle(0x3b2a20)
      .fillRect(-55, -135, 110, 135)
      .strokeRect(-55, -135, 110, 135);
  }
  return scene.add.container(x, y, [g]);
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
  const g = scene.add.graphics();
  const color = {
    elefante: 0x9aa7b4,
    girafa: 0xf0c25a,
    ovelha: 0xf7f2e8,
    leao: 0xe0a04a,
    passaro: 0x4aa3d8,
  }[kind];
  if (kind === 'passaro') {
    g.fillStyle(color).fillEllipse(0, -30, 62, 40).fillCircle(30, -46, 19);
    g.fillTriangle(-26, -32, -58, -52, -52, -16);
    g.fillStyle(0x2f6f9f).fillEllipse(-6, -42, 36, 22);
    g.fillStyle(0xf6a13c).fillTriangle(46, -52, 66, -45, 46, -38);
    g.fillStyle(0xffffff).fillCircle(35, -49, 7);
    g.fillStyle(INK).fillCircle(36, -49, 4);
    return scene.add.container(x, y, [g]).setScale(s);
  }
  g.fillStyle(INK);
  for (const lx of [-34, -14, 14, 32]) g.fillRect(lx - 6, -34, 12, 34);
  g.fillStyle(color).fillEllipse(0, -52, 100, 58);
  if (kind === 'girafa') {
    g.fillRect(26, -140, 22, 90).fillEllipse(48, -142, 52, 30);
    g.fillStyle(0x9c6b4e);
    for (const [sx, sy] of [
      [-25, -55],
      [0, -42],
      [15, -65],
      [37, -105],
    ])
      g.fillCircle(sx, sy, 8);
  } else if (kind === 'elefante') {
    g.fillCircle(48, -70, 32).fillRoundedRect(68, -68, 16, 56, 8);
    g.fillStyle(0x7f8d9b).fillEllipse(38, -68, 28, 42);
  } else if (kind === 'leao') {
    g.fillStyle(0x9c5a2c).fillCircle(48, -72, 36);
    g.fillStyle(color).fillCircle(50, -70, 23);
  } else {
    for (const [cx, cy] of [
      [-35, -62],
      [-12, -76],
      [15, -76],
      [36, -60],
    ])
      g.fillCircle(cx, cy, 20);
    g.fillStyle(INK).fillCircle(52, -66, 20);
  }
  g.fillStyle(kind === 'ovelha' ? 0xffffff : INK).fillCircle(
    56,
    kind === 'girafa' ? -146 : -74,
    4,
  );
  return scene.add.container(x, y, [g]).setScale(s);
}

export function dove(scene: Scene, x: number, y: number) {
  const g = scene.add.graphics();
  g.lineStyle(4, INK);
  g.fillStyle(0xffffff).fillEllipse(0, 0, 86, 48).strokeEllipse(0, 0, 86, 48);
  g.fillCircle(38, -18, 22).strokeCircle(38, -18, 22);
  g.fillTriangle(-36, -4, -76, -24, -70, 14);
  g.fillEllipse(-6, -18, 46, 30).strokeEllipse(-6, -18, 46, 30);
  g.fillStyle(0xef927c).fillTriangle(57, -22, 80, -14, 57, -8);
  g.fillStyle(INK).fillCircle(44, -22, 4);
  const leaf = scene.add
    .ellipse(86, -8, 44, 20, 0x5f8f3e)
    .setStrokeStyle(3, INK)
    .setAngle(25)
    .setVisible(false);
  return { body: scene.add.container(x, y, [g, leaf]), leaf };
}
