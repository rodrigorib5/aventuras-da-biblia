/**
 * A arca da aliança vai para Jerusalém (2 Samuel 6; 1 Crônicas 15). Ela vai nos
 * ombros dos levitas, por varas: nunca em carro nem na mão de alguém. A promessa
 * que fecha a fase só é narrada: não há figura do rei que vem.
 */
import type * as Phaser from 'phaser';
import type { ArtName } from '../../../art/art';
import { art, band, cloud, hill, sky } from '../art';
import { GatherScene, SIZE, type Body, type Person } from '../gather';

/** Quanto o povo avança a cada toque: três chegam à porta da cidade. */
const STEP = { x: 110, y: -55 };

/** Onde cada um espera com todos reunidos: Davi vai na frente. */
const PLACES: Record<string, [number, number]> = {
  davi: [500, 580],
  'rei-levitas': [320, 625],
  'rei-menina': [610, 705],
  'rei-mae': [150, 620],
  'rei-avo': [110, 720],
};

/** Quem toca cada instrumento, e a que altura ele aparece: sobre a cabeça. */
const PLAYERS: Record<string, [string, ArtName, number]> = {
  harpas: ['davi', 'harpa', -205],
  tamborins: ['rei-menina', 'tamborim', -165],
  cimbalos: ['rei-avo', 'cimbalos', -200],
};

export class ProcessionScene extends GatherScene {
  // O anel fica por cima do povo, que é o alvo.
  protected readonly ringDepth = 1750;
  protected readonly walker: Person = {
    id: 'davi',
    art: 'daviRei',
    name: 'Davi',
    x: 400,
    y: 600,
  };
  protected readonly homes: Person[] = [
    { id: 'rei-levitas', art: 'levita', name: 'levitas', x: 650, y: 550 },
    { id: 'rei-mae', art: 'maeBebe', name: 'mãe', x: 150, y: 500 },
    { id: 'rei-avo', art: 'avo', name: 'avô', x: 870, y: 720 },
    { id: 'rei-menina', art: 'miria', name: 'menina', x: 180, y: 725 },
  ];
  private calls = 0;

  protected place(id: string): [number, number] {
    return PLACES[id];
  }

  protected scenery(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 190, 110);
    cloud(this, 470, -230);
    cloud(this, -240, 170);
    art(this, 90, 90, 'sol', 120);

    const ground = this.add.graphics();
    hill(ground, -300, 420, 800, 180, 0x9fdd7a);
    hill(ground, 250, 410, 640, 150, 0x9fdd7a);
    band(ground, 0x8fcf5a, 390);
    // O monte da cidade.
    hill(ground, 815, 420, 640, 250, 0xc9b27c);
    // O caminho de terra sobe até a porta; o muro cobre o fim dele.
    for (const [width, color] of [
      [150, 0xc99f4e],
      [126, 0xf0d593],
    ])
      ground
        .lineStyle(width, color)
        .beginPath()
        .moveTo(-700, 790)
        .lineTo(230, 660)
        .lineTo(560, 540)
        .lineTo(815, 335)
        .strokePath();
    this.city(ground);
    for (const [x, y, size] of [
      [45, 420, 170],
      [990, 560, 150],
      [-250, 600, 190],
      [1250, 500, 200],
    ])
      art(this, x, y, 'arvore', size, 0.5, 0.93);
    for (const [x, y] of [
      [300, 470],
      [760, 600],
      [620, 745],
      [-120, 700],
      [1150, 700],
      [430, 930],
      [850, 1100],
    ])
      art(this, x, y, 'flor', 54, 0.5, 0.96);
  }

  /** Jerusalém: casas de teto plano, o muro, as torres e a porta. */
  private city(g: Phaser.GameObjects.Graphics): void {
    for (const [x, y, w, h] of [
      [690, 200, 70, 90],
      [765, 170, 90, 120],
      [862, 195, 75, 95],
      [930, 230, 55, 60],
    ]) {
      g.fillStyle(0xf3e2bd).fillRect(x, y, w, h);
      g.fillStyle(0xc99a63).fillRect(x - 4, y - 8, w + 8, 10);
      g.fillStyle(0x7d5a3a).fillRect(x + w / 2 - 8, y + 18, 16, 20);
    }
    g.fillStyle(0xe2c58f).fillRect(650, 265, 340, 80);
    for (let x = 650; x < 990; x += 40) g.fillRect(x, 250, 22, 16);
    for (const x of [635, 955]) {
      g.fillRect(x, 222, 52, 125);
      for (const at of [0, 19, 38]) g.fillRect(x + at, 208, 14, 16);
    }
    g.fillStyle(0x5b3a22).fillRoundedRect(785, 285, 60, 62, {
      tl: 28,
      tr: 28,
      bl: 0,
      br: 0,
    });
  }

  /** Dois levitas com a arca entre eles, nos ombros. */
  protected override dress(body: Body, id: string): void {
    if (id !== 'rei-levitas') return;
    const figure = body.getData('figure') as Body;
    const first = body.getData('body') as Phaser.GameObjects.Image;
    // Virados para a cidade.
    first.setFlipX(true).setX(-95);
    (body.getAt(0) as Phaser.GameObjects.Ellipse).setSize(290, 26).setX(-145);
    figure.add([
      art(this, 95, 0, 'levita', 200, 0.5, 0.93).setFlipX(true),
      art(this, 0, -118, 'arcaAlianca', 210, 0.5, 0.72),
    ]);
    body.setData({ gap: 140, width: 300 });
  }

  protected call(id: string): void {
    const [who, instrument, y] = PLAYERS[id];
    const player = [this.leader, ...this.followers].find(
      (body) => body.getData('id') === who,
    )!;
    const image = art(this, 0, y, instrument, 90);
    player.add(image);
    if (!this.calm) {
      this.tweens.add({
        targets: image,
        y: y - 20,
        angle: 12,
        duration: 420,
        yoyo: true,
        repeat: -1,
      });
    }
    this.calls += 1;
    if (this.calls === Object.keys(PLAYERS).length) {
      this.time.delayedCall(600, () => this.march());
    }
  }

  /** Três toques no povo: a cada um, ele sobe um terço do caminho. */
  private march(): void {
    this.sequence(
      [0, 1, 2].map((done) => ({
        id: `arca-${done + 1}`,
        x: 320 + done * STEP.x,
        y: 570 + done * STEP.y,
        radius: 130,
        run: () => this.advance(done === 2),
        wait: 1200,
      })),
    );
  }

  private advance(last: boolean): void {
    for (const [body, spot] of this.spots!) {
      spot.x += STEP.x;
      spot.y += STEP.y;
      // Mais longe, um pouco menor.
      this.slide(body, { scale: body.scale - SIZE * 0.09 }, 500);
    }
    if (last) {
      this.time.delayedCall(1200, () => this.emit({ type: 'SCENE_ENDED' }));
    }
  }
}
