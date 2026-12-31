/**
 * O pátio do palácio, na Babilônia (Daniel 1): Daniel busca os três amigos, e
 * cada pedido põe a comida deles numa mesa só deles, separada da do rei.
 */
import * as Phaser from 'phaser';
import type { ArtName } from '../../../art/art';
import { art, band, cloud, hill, sky } from '../art';
import { GatherScene, type Person } from '../gather';

/** A mesa dos quatro, à direita; a do rei fica à esquerda. */
const TABLE = { x: 790, y: 540 };

/** Onde cada um espera com todos reunidos: em volta da mesa deles. */
const PLACES: Record<string, [number, number]> = {
  daniel: [570, 600],
  'babilonia-sadraque': [500, 720],
  'babilonia-mesaque': [650, 715],
  'babilonia-abedenego': [890, 700],
};

/** O que cada pedido põe na mesa: desenho, lugar (a partir do meio) e tamanho. */
const FOOD: Record<string, [ArtName, number, number]> = {
  verduras: ['verduras', -60, 120],
  agua: ['jarro', 70, 105],
};

export class CourtScene extends GatherScene {
  protected readonly walker: Person = {
    id: 'daniel',
    art: 'daniel',
    name: 'Daniel',
    x: 470,
    y: 560,
  };
  protected readonly homes: Person[] = [
    {
      id: 'babilonia-sadraque',
      art: 'sadraque',
      name: 'Sadraque',
      x: 150,
      y: 700,
    },
    {
      id: 'babilonia-mesaque',
      art: 'mesaque',
      name: 'Mesaque',
      x: 670,
      y: 715,
    },
    {
      id: 'babilonia-abedenego',
      art: 'abedenego',
      name: 'Abede-Nego',
      x: 880,
      y: 500,
    },
  ];
  private served = 0;

  protected place(id: string): [number, number] {
    return PLACES[id];
  }

  protected scenery(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 620, -200);
    cloud(this, -240, 70);
    cloud(this, 1240, 40);
    art(this, 920, 80, 'sol', 110);
    for (const [x, y, size] of [
      [70, 250, 230],
      [970, 260, 200],
      [-280, 260, 250],
      [1300, 250, 230],
    ])
      art(this, x, y, 'palmeira', size, 0.5, 0.94);
    this.wall();
    const g = this.add.graphics();
    band(g, 0xe6cf9a, 360);
    band(g, 0xc9a869, 360, 376);
    // As lajes do pátio.
    g.lineStyle(4, 0xd6bb80);
    for (const y of [450, 560, 700, 880, 1100])
      g.lineBetween(-3000, y, 4000, y);
    for (let x = -1200; x <= 2200; x += 260) {
      g.lineBetween(512 + (x - 512) * 0.45, 376, x, 900);
    }
    hill(g, 190, 452, 270, 40, 0xc9a869);
    this.table(g, 190, 430, 250, 0x8e2f3c);
    art(this, 190, 408, 'banquete', 170, 0.5, 0.82);
    this.table(g, TABLE.x, TABLE.y, 280, 0x2b6fb5);
  }

  /** O muro de tijolos azuis da Babilônia, com as ameias e a porta. */
  private wall(): void {
    const g = this.add.graphics();
    g.fillStyle(0x2b6fb5);
    for (let x = -1200; x < 2200; x += 96) g.fillRect(x, 120, 56, 40);
    band(g, 0x2b6fb5, 156, 364);
    // As juntas, desencontradas.
    g.lineStyle(3, 0x4f8fd0);
    for (let row = 0; row < 6; row++) {
      const y = 186 + row * 30;
      g.lineBetween(-3000, y, 4000, y);
      for (let x = -1200 + (row % 2) * 40; x < 2200; x += 80) {
        g.lineBetween(x, y - 30, x, y);
      }
    }
    band(g, 0xe8b84a, 160, 178);
    band(g, 0xe8b84a, 318, 330);
    g.fillStyle(0xe8b84a).fillRoundedRect(440, 214, 144, 150, {
      tl: 72,
      tr: 72,
      bl: 0,
      br: 0,
    });
    g.fillStyle(0x3a2a4a).fillRoundedRect(456, 230, 112, 134, {
      tl: 56,
      tr: 56,
      bl: 0,
      br: 0,
    });
  }

  /** Uma mesa baixa com toalha; (x, y) é o meio do tampo. */
  private table(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    cloth: number,
  ): void {
    g.fillStyle(0x7d4520);
    g.fillRect(x - width / 2 + 16, y + 20, 18, 56);
    g.fillRect(x + width / 2 - 34, y + 20, 18, 56);
    g.fillStyle(0xa8622f).fillRoundedRect(x - width / 2, y, width, 26, 8);
    g.fillStyle(cloth).fillRect(x - width / 2 + 26, y, width - 52, 40);
    g.fillStyle(0xf2b632).fillRect(x - width / 2 + 26, y + 32, width - 52, 8);
  }

  protected call(id: string): void {
    const [name, dx, size] = FOOD[id];
    const food = art(
      this,
      TABLE.x + dx,
      TABLE.y + 4,
      name,
      size,
      0.5,
      0.9,
    ).setDepth(TABLE.y);
    if (!this.calm) {
      this.slide(food.setAlpha(0), { alpha: 1 }, 400);
    }
    this.served += 1;
    // Sem isto, a tela nunca mostra o fecho nem "Concluir fase".
    if (this.served === Object.keys(FOOD).length) {
      this.time.delayedCall(1200, () => this.emit({ type: 'SCENE_ENDED' }));
    }
  }
}
