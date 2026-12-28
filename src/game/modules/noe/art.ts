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
  hair?: number;
  beard?: boolean;
  long?: boolean;
  serious?: boolean;
}

/** (x, y) são os pés. Altura aproximada: 170. */
export function person(
  scene: Scene,
  x: number,
  y: number,
  look: PersonLook,
  s = 1,
) {
  const {
    robe,
    hair = 0x3b2a20,
    beard = false,
    long = false,
    serious = false,
  } = look;
  const g = scene.add.graphics({ x, y }).setScale(s);
  g.lineStyle(5, INK);
  g.fillStyle(INK).fillEllipse(-18, -2, 30, 14).fillEllipse(18, -2, 30, 14);
  g.fillStyle(robe);
  const body = [
    new Phaser.Math.Vector2(-28, -108),
    new Phaser.Math.Vector2(28, -108),
    new Phaser.Math.Vector2(44, -6),
    new Phaser.Math.Vector2(-44, -6),
  ];
  g.fillPoints(body, true).strokePoints(body, true);
  if (long) g.fillStyle(hair).fillRoundedRect(-38, -172, 76, 82, 30);
  g.fillStyle(SKIN).fillCircle(0, -136, 32).strokeCircle(0, -136, 32);
  g.fillStyle(hair).slice(0, -140, 34, Math.PI, 0).fillPath();
  if (beard) {
    g.fillStyle(hair).slice(0, -128, 29, 0, Math.PI).fillPath();
  }
  g.fillStyle(INK).fillCircle(-11, -140, 4).fillCircle(11, -140, 4);
  g.lineStyle(4, beard ? 0xffffff : INK);
  if (serious) g.lineBetween(-9, -119, 9, -119);
  else
    g.beginPath()
      .arc(0, -128, 10, 0.3, Math.PI - 0.3)
      .strokePath();
  return g;
}

export const NOAH: PersonLook = { robe: 0x9c6b4e, hair: 0x8a8580, beard: true };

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

export type Animal = 'elefante' | 'girafa' | 'ovelha' | 'leao';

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
  }[kind];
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
