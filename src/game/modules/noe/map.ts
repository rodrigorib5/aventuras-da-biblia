import {
  BLEED,
  INK,
  animal,
  ark,
  art,
  band,
  cloud,
  step,
  type Animal,
} from '../art';
import type { MemberName } from '../../../art/art';
import { GatherScene, type Person } from '../gather';

/** Onde cada pessoa da família está no começo. */
const HOMES: [MemberName, string, number, number][] = [
  ['esposa', 'esposa de Noé', 130, 430],
  ['sem', 'Sem', 335, 710],
  ['esposa-sem', 'esposa de Sem', 370, 420],
  ['cam', 'Cam', 610, 715],
  ['esposa-cam', 'esposa de Cam', 925, 530],
  ['jafe', 'Jafé', 110, 650],
  ['esposa-jafe', 'esposa de Jafé', 870, 720],
];

// Com todos reunidos: Noé junto à rampa; a família embaixo e à direita.
const PLACES: [number, number][] = [
  [600, 440],
  [835, 560],
  [940, 560],
  [505, 738],
  [612, 738],
  [720, 738],
  [828, 738],
  [936, 738],
];

const DOOR = { x: 780, y: 360 };
const RAMP = { x: 715, y: 455 };

export class MapScene extends GatherScene {
  protected readonly walker: Person = {
    id: 'noe',
    art: 'noe',
    name: 'Noé',
    x: 540,
    y: 560,
  };
  protected readonly homes: Person[] = HOMES.map(([id, name, x, y]) => ({
    id,
    art: id,
    name,
    x,
    y,
  }));
  protected readonly reportAs = 'noah';
  private inside = 0;

  protected place(_id: string, order: number): [number, number] {
    return PLACES[order];
  }

  protected call(id: string): void {
    this.pair(id as Animal);
  }

  private pair(kind: Animal): void {
    const flying = kind === 'passaro';
    let arrived = 0;
    for (const i of [0, 1]) {
      const beast = animal(
        this,
        this.view.left - 90 - i * 120,
        flying ? 190 + i * 50 : 610 + i * 20,
        kind,
        0.9,
      ).setDepth(600 - i);
      if (!this.calm) {
        // Pulando ao andar; as aves sobem e descem mais.
        this.tweens.add({
          targets: beast.getAt(0),
          y: flying ? -45 : -16,
          duration: flying ? 260 : 190,
          yoyo: true,
          repeat: -1,
        });
      }
      const path = flying
        ? [
            { x: 520, y: 150 + i * 40, scale: 0.9 },
            { x: DOOR.x, y: 200, scale: 0.3 },
          ]
        : [
            { x: 430 - i * 90, y: 600, scale: 0.9 },
            { ...RAMP, scale: 0.7 },
            { ...DOOR, scale: 0.3 },
          ];
      // O atraso fica no relógio: um chain com "delay" não chama onComplete.
      this.time.delayedCall(i * 350, () => {
        this.tweens.chain({
          targets: beast,
          tweens: path.map((point) => ({
            ...point,
            duration: flying ? 1500 : 1200,
          })),
          onComplete: () => {
            beast.destroy();
            arrived += 1;
            if (arrived < 2) return;
            this.inside += 1;
            if (this.inside === 5) this.board();
          },
        });
      });
    }
  }

  /** A família sobe a rampa; depois o Senhor fecha a porta. */
  private board(): void {
    const people = [...this.followers, this.leader];
    this.spots = new Map();
    people.forEach((body, i) => {
      // O andar é desenhado aqui; update() já não move ninguém.
      this.time.delayedCall(i * 260, () => {
        this.tweens.chain({
          targets: body,
          tweens: [
            { x: RAMP.x, y: RAMP.y, duration: 800 },
            {
              x: DOOR.x,
              y: DOOR.y,
              scale: 0.35,
              alpha: 0,
              duration: 600,
            },
          ],
          onUpdate: () => step(body, this.time.now + i * 90, true),
          onComplete: () => {
            if (i === people.length - 1) this.closeDoor();
          },
        });
      });
    });
  }

  private closeDoor(): void {
    const door = this.add
      .rectangle(DOOR.x, DOOR.y - 51, 84, 102, 0x7d4520)
      .setStrokeStyle(6, INK)
      .setDepth(400)
      .setScale(0, 1);
    this.tweens.add({
      targets: door,
      scaleX: 1,
      duration: 900,
      onComplete: () => this.emit({ type: 'SCENE_ENDED' }),
    });
  }

  protected scenery(): void {
    band(this.add.graphics(), 0x9bdcff, -BLEED, 260);
    cloud(this, 150, 90, 0xffffff, 0.8);
    cloud(this, 470, 70, 0xffffff, 0.7);
    cloud(this, 760, -200, 0xffffff, 0.8);
    cloud(this, 180, -380, 0xffffff, 0.7);
    cloud(this, 1270, 60, 0xffffff, 0.8);
    const g = this.add.graphics();
    g.fillStyle(0x9fdd7a)
      .fillEllipse(-380, 265, 700, 150)
      .fillEllipse(220, 260, 700, 170)
      .fillEllipse(820, 270, 700, 150)
      .fillEllipse(1420, 260, 700, 170);
    band(g, 0x7ed15a, 255);
    // Caminho até a rampa, como o do mapa de fases.
    for (const [width, color] of [
      [104, 0xc99f4e],
      [84, 0xf5dc92],
    ])
      g.lineStyle(width, color)
        .beginPath()
        .moveTo(-BLEED, 620)
        .lineTo(430, 610)
        .lineTo(RAMP.x, RAMP.y)
        .strokePath();
    g.fillStyle(0x8a5a33)
      .fillTriangle(660, 470, 750, 355, 815, 360)
      .fillTriangle(660, 470, 815, 360, 765, 480);
    for (const [x, y, key] of [
      [70, 350, 'arvore'],
      [250, 320, 'pinheiro'],
      [455, 335, 'arvore'],
      [980, 455, 'pinheiro'],
      [-230, 420, 'pinheiro'],
      [1260, 380, 'arvore'],
    ] as const)
      art(this, x, y, key, 150, 0.5, 0.93);
    g.fillStyle(0xd9a860).fillTriangle(190, 420, 260, 320, 330, 420);
    g.fillStyle(0x7d5a3a).fillTriangle(240, 420, 260, 365, 282, 420);
    for (const [x, y, key] of [
      [190, 500, 'flor'],
      [490, 470, 'arbusto'],
      [990, 660, 'flor'],
      [60, 750, 'arbusto'],
      [330, 560, 'pedra'],
      [-190, 700, 'arbusto'],
      [1200, 640, 'flor'],
      [180, 880, 'flor'],
      [760, 940, 'arbusto'],
      [430, 1080, 'pedra'],
      [900, 1200, 'flor'],
    ] as const)
      art(this, x, y, key, 56, 0.5, 0.9);
    // Porta aberta, por cima do casco.
    ark(this, DOOR.x, DOOR.y).setScale(0.75).setDepth(300);
    this.add
      .rectangle(DOOR.x, DOOR.y - 51, 84, 102, 0x3b2a20)
      .setStrokeStyle(6, INK)
      .setDepth(301);
  }
}
