/**
 * Os líderes do povo e a ida ao palácio. Nada mostra castigo nem trabalho
 * forçado, e Deus não é desenhado.
 */
import * as Phaser from 'phaser';
import { BLEED, art, band, cloud, hill, person, sky, step } from '../art';
import { GatherScene, type Person } from '../gather';

// A porta do palácio.
const DOOR = { x: 800, y: 392 };

/** Onde cada um espera com todos reunidos. */
const PLACES: Record<string, [number, number]> = {
  moises: [500, 590],
  'busca-arao': [620, 600],
  'busca-lider-1': [130, 640],
  'busca-lider-2': [235, 710],
  'busca-lider-3': [320, 610],
};

export class CouncilScene extends GatherScene {
  protected readonly walker: Person = {
    id: 'moises',
    art: 'moises',
    name: 'Moisés',
    x: 400,
    y: 570,
  };
  protected readonly homes: Person[] = [
    { id: 'busca-arao', art: 'arao', name: 'Arão', x: 140, y: 470 },
    { id: 'busca-lider-1', art: 'lider1', name: 'líder', x: 230, y: 715 },
    { id: 'busca-lider-2', art: 'lider2', name: 'líder', x: 610, y: 715 },
    { id: 'busca-lider-3', art: 'lider3', name: 'líder', x: 890, y: 650 },
  ];
  private door?: { destroy: () => void };

  protected place(id: string): [number, number] {
    return PLACES[id];
  }

  protected scenery(): void {
    sky(this, 0x9bdcff, 0xfdf1d6);
    cloud(this, 180, 90, 0xffffff, 0.8);
    cloud(this, 620, -200, 0xffffff, 0.8);
    cloud(this, 1270, 100, 0xffffff, 0.7);
    art(this, 190, 330, 'piramide', 230, 0.5, 0.86);
    art(this, 360, 325, 'piramide', 150, 0.5, 0.86);
    const g = this.add.graphics();
    hill(g, -420, 340, 620, 90, 0xd9bd78);
    hill(g, 200, 340, 640, 110, 0xd9bd78);
    hill(g, 1340, 340, 680, 100, 0xd9bd78);
    band(g, 0xe8cf8e, 330);
    // Caminho até a porta.
    for (const [width, color] of [
      [104, 0xc99f4e],
      [84, 0xf5dc92],
    ])
      g.lineStyle(width, color)
        .beginPath()
        .moveTo(-BLEED, 640)
        .lineTo(520, 600)
        .lineTo(DOOR.x, DOOR.y)
        .strokePath();
    art(this, DOOR.x, DOOR.y, 'palacio', 360, 0.5, 0.92);
    art(this, 560, 400, 'palmeira', 200, 0.5, 0.94);
    art(this, 60, 390, 'palmeira', 170, 0.5, 0.94);
    for (const [x, y] of [
      [70, 750],
      [960, 750],
      [460, 450],
      [-180, 620],
      [1210, 560],
      [240, 920],
      [820, 1080],
    ])
      art(this, x, y, 'pedra', 64, 0.5, 0.85);
  }

  /** Com todos reunidos, o palácio do desenho também aceita o toque. */
  protected ready(): void {
    const ring = this.add
      .ellipse(DOOR.x, DOOR.y, 170, 60)
      .setStrokeStyle(10, 0xffffff)
      .setDepth(1);
    if (!this.calm) {
      this.tweens.add({
        targets: ring,
        scale: 1.18,
        alpha: 0.4,
        duration: 600,
        yoyo: true,
        repeat: -1,
      });
    }
    const zone = this.add
      .zone(DOOR.x, DOOR.y - 150, 340, 320)
      .setInteractive({ useHandCursor: true })
      .setDepth(2000)
      .on('pointerdown', () =>
        this.emit({ type: 'HOTSPOT_TAPPED', id: 'palacio' }),
      );
    this.door = {
      destroy: () => {
        ring.destroy();
        zone.destroy();
      },
    };
  }

  /** Moisés e Arão vão ao palácio; o faraó aparece na porta. */
  protected call(): void {
    this.door?.destroy();
    const brother = this.followers.find(
      (body) => body.getData('id') === 'busca-arao',
    )!;
    [this.leader, brother].forEach((body, i) => {
      // update() já não os move: o andar é desenhado aqui.
      this.spots!.delete(body);
      this.tweens.add({
        targets: body,
        x: DOOR.x - 90 + i * 180,
        y: DOOR.y + 70,
        duration: 3000,
        onUpdate: () => {
          body.setDepth(body.y);
          step(body, this.time.now + i * 90, true);
        },
        onComplete: () => {
          step(body, 0, false);
          if (i === 1) this.receive();
        },
      });
    });
  }

  private receive(): void {
    const king: Phaser.GameObjects.Container = person(
      this,
      DOOR.x,
      DOOR.y,
      'farao',
      0.8,
    ).setDepth(DOOR.y);
    if (!this.calm) {
      king.setAlpha(0);
      this.tweens.add({ targets: king, alpha: 1, duration: 600 });
    }
    this.time.delayedCall(1400, () => this.emit({ type: 'SCENE_ENDED' }));
  }
}
