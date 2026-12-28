import * as Phaser from 'phaser';
import type { GameCommand } from '../../gameEvents';
import {
  FAMILY,
  INK,
  animal,
  ark,
  cloud,
  person,
  step,
  type Animal,
} from './art';
import { NoeBase } from './base';

type Body = Phaser.GameObjects.Container;
type Point = { x: number; y: number };

/** Onde cada pessoa da família está no começo. */
const HOMES: [keyof typeof FAMILY, string, number, number][] = [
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

export class MapScene extends NoeBase {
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
    this.noah = person(this, 540, 560, FAMILY.noe, SIZE);
    this.tag(this.noah, 'Noé');

    this.add
      .zone(512, 470, 1024, 596)
      .setInteractive()
      .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.spots) return;
        this.walkTo(pointer.worldX, pointer.worldY);
      });

    for (const [id, name, x, y] of HOMES) {
      const body = person(this, x, y, FAMILY[id], SIZE).setDepth(y);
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

    this.game.events.on('command', this.command, this);
  }

  update(time: number, delta: number): void {
    const distance = (this.calm ? 40 : 0.42) * delta;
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
      x: Phaser.Math.Clamp(x, 60, 964),
      y: Phaser.Math.Clamp(y, 390, 740),
    };
    this.arrive = arrive;
  }

  private fetch(id: string): void {
    const member = this.waiting.get(id);
    if (!member) return;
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
    this.tweens.add({
      targets: figure,
      scale: 1.2,
      duration: this.ms(160),
      yoyo: true,
    });
  }

  /** A família espera ao lado da rampa e deixa o caminho livre. */
  private lineUp(): void {
    this.goal = undefined;
    // Noé junto à rampa; a família embaixo e à direita.
    const places = [
      [600, 440],
      [855, 560],
      [960, 560],
      [520, 738],
      [630, 738],
      [740, 738],
      [850, 738],
      [960, 738],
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
        const art = beast.getAt(0) as Phaser.GameObjects.Graphics;
        this.tweens.add({
          targets: art,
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
      this.time.delayedCall(this.ms(i * 350), () => {
        this.tweens.chain({
          targets: beast,
          tweens: path.map((point) => ({
            ...point,
            duration: this.ms(flying ? 1500 : 1200),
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
      this.time.delayedCall(this.ms(i * 260), () => {
        this.tweens.chain({
          targets: body,
          tweens: [
            { x: RAMP.x, y: RAMP.y, duration: this.ms(800) },
            {
              x: DOOR.x,
              y: DOOR.y,
              scale: 0.35,
              alpha: 0,
              duration: this.ms(600),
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
      .rectangle(DOOR.x, DOOR.y - 51, 84, 102, 0x8a5a33)
      .setStrokeStyle(6, INK)
      .setDepth(400)
      .setScale(0, 1);
    this.tweens.add({
      targets: door,
      scaleX: 1,
      duration: this.ms(900),
      onComplete: () => this.emit({ type: 'DOOR_CLOSED' }),
    });
  }

  private hideTag(body: Body): void {
    (body.getByName('nome') as Phaser.GameObjects.Text).setVisible(false);
  }

  private tag(body: Body, name: string): void {
    const label = this.add
      .text(0, 20, name, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '26px',
        color: '#59483d',
        backgroundColor: '#fff4df',
        padding: { x: 8, y: 2 },
      })
      .setOrigin(0.5)
      .setName('nome');
    body.add(label);
    body.setName(name);
  }

  private scenery(): void {
    this.add.graphics().fillStyle(0xa9d8ee).fillRect(0, 0, 1024, 260);
    cloud(this, 150, 90, 0xffffff, 0.8);
    cloud(this, 470, 70, 0xdfe6ec, 0.7);
    const g = this.add.graphics();
    g.fillStyle(0x8cc795)
      .fillEllipse(220, 260, 700, 170)
      .fillEllipse(820, 270, 700, 150);
    g.fillStyle(0x82bd84).fillRect(0, 255, 1024, 513);
    // Caminho de terra até a rampa.
    g.lineStyle(90, 0xd9c08f)
      .beginPath()
      .moveTo(-20, 620)
      .lineTo(430, 610)
      .lineTo(RAMP.x, RAMP.y)
      .strokePath();
    g.fillStyle(0x8a5a33)
      .fillTriangle(660, 470, 750, 355, 815, 360)
      .fillTriangle(660, 470, 815, 360, 765, 480);
    for (const [x, y] of [
      [70, 290],
      [250, 265],
      [455, 280],
      [985, 400],
    ]) {
      g.fillStyle(0x8a5a33).fillRect(x - 9, y, 18, 52);
      g.fillStyle(0x4f8a52)
        .fillCircle(x, y - 12, 44)
        .fillCircle(x - 28, y + 8, 30)
        .fillCircle(x + 28, y + 8, 30);
    }
    g.fillStyle(0xd9a860).fillTriangle(190, 390, 260, 290, 330, 390);
    g.fillStyle(0x7d5a3a).fillTriangle(240, 390, 260, 335, 282, 390);
    for (let i = 0; i < 40; i++) {
      const x = (i * 173) % 1024;
      const y = 300 + ((i * 97) % 450);
      g.fillStyle([0xfff4df, 0xf6cf65, 0xef927c][i % 3]).fillCircle(x, y, 5);
    }
    ark(this, DOOR.x, DOOR.y, true).setScale(0.75).setDepth(300);
  }
}
