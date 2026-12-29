import * as Phaser from 'phaser';
import type { GameCommand } from '../../gameEvents';
import {
  INK,
  animal,
  ark,
  art,
  cloud,
  person,
  step,
  type Animal,
} from '../art';
import type { MemberName } from '../../../art/art';
import { SceneBase } from '../base';

type Body = Phaser.GameObjects.Container;
type Point = { x: number; y: number };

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

const SIZE = 0.82;
const DOOR = { x: 780, y: 360 };
const RAMP = { x: 715, y: 455 };

export class MapScene extends SceneBase {
  private noah!: Body;
  private goal?: Point;
  private arrive?: () => void;
  private readonly followers: Body[] = [];
  private readonly waiting = new Map<
    string,
    {
      body: Body;
      ring: Phaser.GameObjects.Ellipse;
      zone: Phaser.GameObjects.Zone;
    }
  >();
  /** Lugar de cada um enquanto os animais entram. */
  private spots?: Map<Body, Point>;
  private readonly called = new Set<string>();
  private inside = 0;

  draw(): void {
    this.scenery();
    this.noah = person(this, 540, 560, 'noe', SIZE);
    this.tag(this.noah, 'Noé');

    this.add
      .zone(512, 470, 1024, 596)
      .setInteractive()
      .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.spots) return;
        this.walkTo(pointer.worldX, pointer.worldY);
      });

    for (const [id, name, x, y] of HOMES) {
      const body = person(this, x, y, id, SIZE).setDepth(y);
      this.tag(body, name);
      const ring = this.add
        .ellipse(x, y, 130, 46)
        .setStrokeStyle(8, 0xffffff)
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
      // Alvo grande: a pessoa inteira e em volta dela.
      const zone = this.add
        .zone(x, y - 70, 170, 190)
        .setInteractive({ useHandCursor: true })
        .setDepth(2000)
        .on('pointerdown', () => this.fetch(id));
      this.waiting.set(id, { body, ring, zone });
    }

    // A mão fica na primeira pessoa até a primeira busca.
    const [, , x, y] = HOMES[0];
    this.showHand(x + 10, y - 60, 100);

    this.game.events.on('command', this.command, this);
  }

  update(time: number, delta: number): void {
    // Se create falhou, o laço continua: não há o que mover.
    if (!this.noah) return;
    // Andar é a brincadeira: vale também com "reduzir movimento".
    const distance = 0.42 * delta;
    this.report();
    if (this.spots) {
      for (const [body, spot] of this.spots)
        this.move(body, spot, distance, time);
      return;
    }
    if (this.goal && !this.move(this.noah, this.goal, distance, time)) {
      this.goal = undefined;
      const arrived = this.arrive;
      this.arrive = undefined;
      arrived?.();
    }
    // Cada um segue o da frente, sem encostar.
    let leader = this.noah;
    for (const follower of this.followers) {
      const far =
        Phaser.Math.Distance.Between(
          follower.x,
          follower.y,
          leader.x,
          leader.y,
        ) > 70;
      if (far) this.move(follower, leader, distance * 1.05, time);
      else step(follower, time, false);
      leader = follower;
    }
  }

  /** Posições no canvas, para o teste do navegador ver o andar. */
  private report(): void {
    const where = (body: Body) => [Math.round(body.x), Math.round(body.y)];
    const data = this.game.canvas.dataset;
    data.noah = JSON.stringify(where(this.noah));
    data.followers = JSON.stringify(this.followers.map(where));
  }

  /** Anda em direção ao ponto; devolve false quando já chegou. */
  private move(body: Body, to: Point, distance: number, time: number): boolean {
    const left = Phaser.Math.Distance.Between(body.x, body.y, to.x, to.y);
    if (left <= 2) {
      step(body, time, false);
      return false;
    }
    const part = Math.min(1, distance / left);
    body.x += (to.x - body.x) * part;
    body.y += (to.y - body.y) * part;
    body.setDepth(body.y);
    step(body, time + body.name.length * 40, true);
    return true;
  }

  private walkTo(x: number, y: number, arrive?: () => void): void {
    this.goal = {
      x: Phaser.Math.Clamp(x, 80, 944),
      y: Phaser.Math.Clamp(y, 390, 740),
    };
    this.arrive = arrive;
  }

  private fetch(id: string): void {
    const member = this.waiting.get(id);
    if (!member) return;
    this.dropHand();
    const { body } = member;
    const side = this.noah.x < body.x ? -70 : 70;
    this.walkTo(body.x + side, body.y, () => {
      if (!this.waiting.delete(id)) return;
      member.ring.destroy();
      member.zone.destroy();
      this.followers.push(body);
      this.hideTag(body);
      this.hop(body);
      this.emit({ type: 'HOTSPOT_TAPPED', id });
      if (this.waiting.size === 0) this.lineUp();
    });
  }

  /** Pulinho de alegria. */
  private hop(body: Body): void {
    const figure = body.getData('figure') as Body;
    if (this.calm) return;
    this.tweens.add({
      targets: figure,
      scale: 1.2,
      duration: 160,
      yoyo: true,
    });
  }

  /** A família espera ao lado da rampa e deixa o caminho livre. */
  private lineUp(): void {
    this.goal = undefined;
    // Noé junto à rampa; a família embaixo e à direita.
    const places = [
      [600, 440],
      [835, 560],
      [940, 560],
      [505, 738],
      [612, 738],
      [720, 738],
      [828, 738],
      [936, 738],
    ];
    // Lado a lado, os nomes se cobririam.
    for (const body of [this.noah, ...this.followers]) this.hideTag(body);
    this.spots = new Map(
      [this.noah, ...this.followers].map((body, i) => [
        body,
        { x: places[i][0], y: places[i][1] },
      ]),
    );
  }

  private command(command: GameCommand): void {
    if (command.type === 'GATHER_NEXT') {
      const next = this.waiting.keys().next().value;
      if (next) this.fetch(next);
    } else if (
      command.type === 'CALL_ANIMAL' &&
      this.spots &&
      !this.called.has(command.id)
    ) {
      this.called.add(command.id);
      this.pair(command.id as Animal);
    }
  }

  private pair(kind: Animal): void {
    const flying = kind === 'passaro';
    let arrived = 0;
    for (const i of [0, 1]) {
      const beast = animal(
        this,
        -90 - i * 120,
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
    const people = [...this.followers, this.noah];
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
      onComplete: () => this.emit({ type: 'DOOR_CLOSED' }),
    });
  }

  private hideTag(body: Body): void {
    (body.getByName('nome') as Phaser.GameObjects.Text).setVisible(false);
  }

  private tag(body: Body, name: string): void {
    const label = this.add
      .text(0, 20, name, {
        fontFamily: 'Fredoka, system-ui, sans-serif',
        fontSize: '26px',
        color: '#1d2050',
        backgroundColor: '#fffaf0',
        padding: { x: 8, y: 2 },
      })
      .setOrigin(0.5)
      .setName('nome');
    body.add(label);
    body.setName(name);
  }

  private scenery(): void {
    this.add.graphics().fillStyle(0x9bdcff).fillRect(0, 0, 1024, 260);
    cloud(this, 150, 90, 0xffffff, 0.8);
    cloud(this, 470, 70, 0xffffff, 0.7);
    const g = this.add.graphics();
    g.fillStyle(0x9fdd7a)
      .fillEllipse(220, 260, 700, 170)
      .fillEllipse(820, 270, 700, 150);
    g.fillStyle(0x7ed15a).fillRect(0, 255, 1024, 513);
    // Caminho até a rampa, como o do mapa de fases.
    for (const [width, color] of [
      [104, 0xc99f4e],
      [84, 0xf5dc92],
    ])
      g.lineStyle(width, color)
        .beginPath()
        .moveTo(-60, 620)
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
