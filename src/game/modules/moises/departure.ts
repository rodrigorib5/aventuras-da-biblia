/**
 * A saída do Egito (Êxodo 12.31–42; 13.21–22). A coluna anda sozinha na frente:
 * é Deus quem guia, e a criança só leva o povo atrás. A coluna é só nuvem e só
 * fogo, sem rosto nem forma de gente, e nunca é alvo.
 */
import * as Phaser from 'phaser';
import type { ArtName } from '../../../art/art';
import { BLEED, art, band, cloud, hill, sky } from '../art';
import { GatherScene, type Body, type Person } from '../gather';

/** Quanto todos avançam a cada toque. */
const STEP = 90;
/** Onde a coluna para, à frente do povo. */
const COLUMN = { x: 740, y: 610, size: 460 };

/** Onde cada um espera com todos reunidos: Moisés na frente. */
const PLACES: Record<string, [number, number]> = {
  moises: [620, 600],
  'saida-arao': [540, 690],
  'saida-miria': [500, 575],
  'saida-mae': [420, 690],
  'saida-avo': [390, 570],
  'saida-outro': [300, 685],
};

/** Os bichos de cada chamado, atrás do povo: desenho, tamanho, x e y. */
const HERDS: Record<string, [ArtName, number, number, number][]> = {
  ovelhas: [
    ['ovelha', 110, 235, 590],
    ['ovelha', 100, 185, 655],
  ],
  bois: [['boi', 170, 165, 725]],
  cabras: [
    ['cabra', 105, 115, 575],
    ['cabra', 115, 70, 660],
  ],
};

export class DepartureScene extends GatherScene {
  // O anel fica por cima do povo, que é o alvo.
  protected readonly ringDepth = 1750;
  protected readonly walker: Person = {
    id: 'moises',
    art: 'moises',
    name: 'Moisés',
    x: 400,
    y: 570,
  };
  protected readonly homes: Person[] = [
    { id: 'saida-arao', art: 'arao', name: 'Arão', x: 140, y: 480 },
    { id: 'saida-miria', art: 'miriaAdulta', name: 'Miriã', x: 170, y: 725 },
    { id: 'saida-mae', art: 'maeBebe', name: 'mãe', x: 640, y: 480 },
    { id: 'saida-avo', art: 'avo', name: 'avô', x: 520, y: 725 },
    { id: 'saida-outro', art: 'outroPovo', name: 'vizinho', x: 870, y: 670 },
  ];
  private calls = 0;
  private night!: Phaser.GameObjects.GameObject[];
  private sun!: Phaser.GameObjects.Image;

  protected place(id: string): [number, number] {
    return PLACES[id];
  }

  protected scenery(): void {
    sky(this, 0x9bdcff, 0xfdf1d6);
    cloud(this, 200, 100, 0xffffff, 0.8);
    cloud(this, 690, -210, 0xffffff, 0.7);
    this.sun = art(this, 930, 90, 'sol', 120);

    // O céu da noite, por baixo do chão.
    const dark = this.add.graphics();
    band(dark, 0x141a3c, -BLEED, 0);
    dark.fillGradientStyle(0x141a3c, 0x141a3c, 0x3a3f72, 0x3a3f72);
    dark.fillRect(-BLEED, 0, 1024 + 2 * BLEED, 380);
    const stars = [
      [260, 80],
      [420, 150],
      [560, 60],
      [670, 170],
      [860, 200],
      [100, 170],
      [180, -180],
      [520, -330],
      [840, -140],
      [380, -520],
      [-240, 110],
      [1250, 130],
    ].map(([x, y]) => art(this, x, y, 'estrela', 34));
    const moon = art(this, 930, 90, 'lua', 110);

    const ground = this.add.graphics();
    hill(ground, -440, 370, 760, 100, 0xd9bd78);
    hill(ground, 620, 370, 900, 120, 0xd9bd78);
    hill(ground, 1440, 370, 760, 110, 0xd9bd78);
    band(ground, 0xe8cf8e, 360);
    // O caminho sai da cidade e segue para o deserto.
    for (const [width, color] of [
      [150, 0xc99f4e],
      [128, 0xf5dc92],
    ])
      ground
        .lineStyle(width, color)
        .beginPath()
        .moveTo(150, 370)
        .lineTo(260, 560)
        .lineTo(640, 645)
        .lineTo(BLEED, 640)
        .strokePath();
    for (const [x, size] of [
      [60, 150],
      [175, 170],
      [290, 140],
    ])
      art(this, x, 390, 'casaApagada', size, 0.5, 0.92);
    art(this, 420, 385, 'piramide', 150, 0.5, 0.86);
    art(this, 990, 420, 'palmeira', 190, 0.5, 0.94);
    for (const [x, y] of [
      [330, 750],
      [960, 745],
      [-210, 610],
      [1220, 520],
      [180, 930],
      [760, 1100],
    ])
      art(this, x, y, 'pedra', 70, 0.5, 0.85);

    const shade = this.add.graphics();
    band(shade, 0x1d2050, 360, 768 + BLEED, 0.32);

    this.night = [dark, ...stars, moon, shade];
    for (const item of this.night) {
      (item as Phaser.GameObjects.Image).setAlpha(0);
    }
  }

  protected call(id: string): void {
    for (const [i, [key, size, x, y]] of HERDS[id].entries()) {
      // Entram andando, pela esquerda, para o fim da fila.
      const figure = this.add.container(0, 0, [
        art(this, 0, 0, key, size, 0.5, 0.94).setFlipX(true),
      ]);
      const animal: Body = this.add
        .container(this.view.left - 80 - i * 90, y, [figure])
        .setName(key)
        .setData({ figure, legs: [] })
        .setDepth(y);
      this.spots!.set(animal, { x, y });
    }
    this.calls += 1;
    if (this.calls === Object.keys(HERDS).length) this.guide();
  }

  /** A nuvem aparece e vai para a frente; só então o povo pode segui-la. */
  private guide(): void {
    const column = art(
      this,
      COLUMN.x - 160,
      COLUMN.y,
      'colunaNuvem',
      COLUMN.size,
      0.5,
      0.96,
    ).setDepth(1);
    // Tocar na coluna não faz nada: nem o desenho responde.
    const still = this.add
      .zone(column.x, COLUMN.y - 220, 200, 440)
      .setInteractive();
    this.game.canvas.dataset.column = 'nuvem';
    if (!this.calm) {
      column.setAlpha(0);
      this.tweens.add({ targets: column, alpha: 1, duration: 500 });
    }
    this.slide([column, still], { x: COLUMN.x }, 1200);

    const forward = () => {
      // A coluna vai primeiro; o povo vai atrás.
      this.slide([column, still], { x: column.x + STEP }, 900);
      for (const spot of this.spots!.values()) spot.x += STEP;
    };

    this.time.delayedCall(1400, () =>
      this.sequence([
        {
          id: 'segue-1',
          x: 460,
          y: 620,
          radius: 130,
          run: () => {
            forward();
            this.fall(column);
          },
          wait: 1800,
        },
        {
          id: 'segue-2',
          x: 460 + STEP,
          y: 620,
          radius: 130,
          run: () => {
            forward();
            this.time.delayedCall(1600, () =>
              this.emit({ type: 'SCENE_ENDED' }),
            );
          },
        },
      ]),
    );
  }

  /** Anoitece, e a nuvem vira fogo. */
  private fall(column: Phaser.GameObjects.Image): void {
    for (const item of this.night) this.slide(item, { alpha: 1 }, 1200);
    this.slide(this.sun, { alpha: 0 }, 800);
    column.setTexture('colunaFogo');
    this.game.canvas.dataset.column = 'fogo';
    if (this.calm) return;
    this.tweens.add({
      targets: column,
      scaleX: column.scaleX * 0.94,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }
}
