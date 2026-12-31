/**
 * Buscar pessoas no mapa: quem a criança move anda, cada pessoa buscada entra
 * na fila e, com todas, cada uma vai para o seu lugar. A história diz o
 * cenário, quem está onde e o que acontece em cada chamado.
 */
import * as Phaser from 'phaser';
import type { ArtName } from '../../art/art';
import type { GameCommand } from '../gameEvents';
import { BLEED, person, step } from './art';
import { SceneBase } from './base';

export type Body = Phaser.GameObjects.Container;
export type Point = { x: number; y: number };

export interface Person extends Point {
  /** O id que o app recebe quando a pessoa é buscada. */
  id: string;
  art: ArtName;
  name: string;
}

export const SIZE = 0.82;

export abstract class GatherScene extends SceneBase {
  /** Quem a criança move, onde começa. */
  protected abstract readonly walker: Person;
  /** Onde cada pessoa está no começo. */
  protected abstract readonly homes: Person[];
  /** O nome, em data-*, da posição de quem anda (testes do navegador). */
  protected readonly reportAs: string = 'walker';
  protected leader!: Body;
  protected readonly followers: Body[] = [];
  /** Lugar de cada um depois de todos reunidos. */
  protected spots?: Map<Body, Point>;
  private goal?: Point;
  private arrive?: () => void;
  private readonly waiting = new Map<
    string,
    {
      body: Body;
      ring: Phaser.GameObjects.Ellipse;
      zone: Phaser.GameObjects.Zone;
    }
  >();
  private readonly called = new Set<string>();

  protected abstract scenery(): void;

  /** Onde cada um espera, com todos reunidos; `order` 0 é quem anda. */
  protected abstract place(id: string, order: number): [number, number];

  /** Um chamado do app, uma vez só, com todos reunidos. */
  protected abstract call(id: string): void;

  /** Todos acabaram de se reunir. */
  protected ready(): void {}

  /**
   * O que a cena põe junto de alguém que espera. Os dados `gap` (o espaço na
   * fila) e `width` (a largura do alvo) abrem lugar para o que for largo.
   */
  protected dress?(body: Body, id: string): void;

  draw(): void {
    this.scenery();
    const { walker } = this;
    this.leader = this.figure(walker);

    // Do horizonte até o fim da tela, e de um lado ao outro.
    this.floor = this.add
      .zone(512, 172, 1024 + 2 * BLEED, 596 + BLEED)
      .setOrigin(0.5, 0)
      .setInteractive()
      .on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.spots) return;
        this.walkTo(pointer.worldX, pointer.worldY);
      });

    for (const home of this.homes) {
      const { id, x, y } = home;
      const body = this.figure(home).setDepth(y);
      this.dress?.(body, id);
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
        .zone(x, y - 70, (body.getData('width') as number) ?? 170, 190)
        .setInteractive({ useHandCursor: true })
        .setDepth(2000)
        .on('pointerdown', () => this.fetch(id));
      this.waiting.set(id, { body, ring, zone });
    }

    // A mão fica na primeira pessoa até a primeira busca.
    const [first] = this.homes;
    this.showHand(first.x + 10, first.y - 60, 100);

    this.game.events.on('command', this.command, this);
  }

  update(time: number, delta: number): void {
    // Se create falhou, o laço continua: não há o que mover.
    if (!this.leader) return;
    // Andar é a brincadeira: vale também com "reduzir movimento".
    const distance = 0.42 * delta;
    this.report();
    if (this.spots) {
      for (const [body, spot] of this.spots)
        this.move(body, spot, distance, time);
      return;
    }
    if (this.goal && !this.move(this.leader, this.goal, distance, time)) {
      this.goal = undefined;
      const arrived = this.arrive;
      this.arrive = undefined;
      arrived?.();
    }
    // Cada um segue o da frente, sem encostar.
    let ahead = this.leader;
    for (const follower of this.followers) {
      const far =
        Phaser.Math.Distance.Between(follower.x, follower.y, ahead.x, ahead.y) >
        Math.max(this.gap(follower), this.gap(ahead));
      if (far) this.move(follower, ahead, distance * 1.05, time);
      else step(follower, time, false);
      ahead = follower;
    }
  }

  private gap(body: Body): number {
    return (body.getData('gap') as number) ?? 70;
  }

  /** Uma pessoa no mapa, com o nome embaixo. */
  private figure({ id, art, name, x, y }: Person): Body {
    const body = person(this, x, y, art, SIZE);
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
    return body.setName(name).setData('id', id);
  }

  private hideTag(body: Body): void {
    (body.getByName('nome') as Phaser.GameObjects.Text).setVisible(false);
  }

  /** Posições no canvas, para o teste do navegador ver o andar. */
  private report(): void {
    const where = (body: Body) => [Math.round(body.x), Math.round(body.y)];
    const data = this.game.canvas.dataset;
    data[this.reportAs] = JSON.stringify(where(this.leader));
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
    const side = this.leader.x < body.x ? -this.gap(body) : this.gap(body);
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

  private lineUp(): void {
    this.goal = undefined;
    const all = [this.leader, ...this.followers];
    // Lado a lado, os nomes se cobririam.
    for (const body of all) this.hideTag(body);
    this.spots = new Map(
      all.map((body, i) => {
        const [x, y] = this.place(body.getData('id') as string, i);
        return [body, { x, y }];
      }),
    );
    this.ready();
  }

  private command(command: GameCommand): void {
    if (command.type === 'GATHER_NEXT') {
      const next = this.waiting.keys().next().value;
      if (next) this.fetch(next);
    } else if (
      command.type === 'CALL' &&
      this.spots &&
      !this.called.has(command.id)
    ) {
      this.called.add(command.id);
      this.call(command.id);
    }
  }
}
