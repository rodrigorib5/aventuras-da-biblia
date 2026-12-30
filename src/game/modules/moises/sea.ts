/**
 * O caminho no mar (Êxodo 14). O exército do faraó não é desenhado em momento
 * nenhum, e nenhum toque faz o mar voltar: ele volta sozinho, calmo, depois que
 * o último chegou à outra margem.
 */
import * as Phaser from 'phaser';
import type { ArtName } from '../../../art/art';
import { BLEED, art, band, cloud, hill, person, sky, step } from '../art';
import { SceneBase } from '../base';

type Body = Phaser.GameObjects.Container;
/** Os pés e o tamanho da figura. */
type Place = [x: number, y: number, scale: number];
/** Desenho, margem de cá, meio do mar e outra margem. */
type Walker = [ArtName, Place, Place, Place];

const MOSES: Walker = [
  'moises',
  [720, 700, 0.95],
  [610, 545, 0.6],
  [790, 312, 0.42],
];

/** O povo anda em dois grupos. */
const GROUPS: Walker[][] = [
  [
    ['pai', [540, 690, 0.8], [590, 440, 0.54], [705, 305, 0.42]],
    ['mae', [465, 735, 0.82], [515, 415, 0.52], [625, 312, 0.42]],
    ['filho', [390, 690, 0.8], [440, 440, 0.54], [545, 305, 0.42]],
    ['avo', [320, 735, 0.82], [545, 485, 0.56], [665, 280, 0.38]],
  ],
  [
    ['arao', [255, 690, 0.8], [465, 495, 0.56], [465, 312, 0.42]],
    ['maeBebe', [185, 735, 0.82], [405, 545, 0.6], [385, 305, 0.42]],
    ['miriaAdulta', [120, 690, 0.8], [510, 570, 0.62], [305, 312, 0.42]],
    ['outroPovo', [60, 735, 0.82], [430, 610, 0.64], [230, 305, 0.42]],
  ],
];

/** Quanto cada parede de água se afasta do meio. */
const OPEN = 175;

export class SeaScene extends SceneBase {
  protected readonly serious = true;
  // O anel fica por cima do povo, que é o alvo.
  protected readonly ringDepth = 1750;
  private halves: { side: number; body: Body; wall: Body }[] = [];

  draw(): void {
    sky(this, 0x8fbce8, 0xfbe3c0);
    cloud(this, 170, 90, 0xffffff, 0.7);
    cloud(this, 840, 130, 0xffffff, 0.6);
    cloud(this, 500, -200, 0xffffff, 0.7);
    cloud(this, -240, 60, 0xffffff, 0.6);
    const land = this.add.graphics();
    hill(land, 200, 260, 560, 110, 0xd9bd78);
    hill(land, 800, 265, 620, 90, 0xd9bd78);
    hill(land, -420, 265, 700, 100, 0xd9bd78);
    hill(land, 1460, 260, 720, 110, 0xd9bd78);
    band(land, 0xe8cf8e, 250, 325);
    // O chão do mar, seco.
    band(land, 0xe6cf9a, 320, 620);
    land.fillStyle(0xc4a86c);
    for (const [x, y] of [
      [455, 360],
      [580, 395],
      [420, 470],
      [600, 530],
      [500, 580],
    ])
      land.fillEllipse(x, y, 26, 10);
    this.halves = [-1, 1].map((side) => this.water(side));
    const shore = this.add.graphics();
    band(shore, 0xd9bd78, 610);
    hill(shore, 150, 612, 420, 34, 0xd9bd78);
    hill(shore, 780, 614, 560, 30, 0xd9bd78);
    for (const [x, y] of [
      [850, 740],
      [960, 665],
      [-200, 690],
      [1210, 720],
      [240, 920],
      [720, 1060],
    ])
      art(this, x, y, 'pedra', 80, 0.5, 0.85);

    const figure = ([key, [x, y, scale]]: Walker): Body =>
      person(this, x, y, key, scale).setDepth(y);
    const moses = figure(MOSES);
    // A mão estendida do desenho fica do lado do mar.
    (moses.getData('body') as Phaser.GameObjects.Image).setFlipX(true);
    const groups = GROUPS.map((group) => group.map(figure));
    const all = [moses, ...groups.flat()];
    const places = [MOSES, ...GROUPS.flat()];

    const canvas = this.game.canvas;
    const report = () => {
      canvas.dataset.people = JSON.stringify(
        all.map((body) => [Math.round(body.x), Math.round(body.y)]),
      );
    };
    report();
    canvas.dataset.sea = 'fechado';

    /** Cada grupo sai um pouco depois do outro; `done` quando o último chega. */
    const move = (paths: (walker: Walker) => Step[], done?: () => void) => {
      let left = all.length;
      all.forEach((body, i) => {
        // Moisés vai com o primeiro grupo.
        const delay = i > GROUPS[0].length ? 600 : 0;
        this.walk(body, paths(places[i]), delay, () => {
          report();
          left -= 1;
          if (left === 0) done?.();
        });
      });
    };
    const to = ([x, y, scale]: Place, duration: number): Step => ({
      x,
      y,
      scale,
      duration,
    });
    this.events.on('update', report);

    this.sequence([
      {
        id: 'mar-mao',
        x: 720,
        y: 630,
        radius: 95,
        // Ele estende a mão para o mar, o vento sopra e as águas se abrem.
        run: () => {
          this.slide(moses.getData('figure') as Body, { angle: -14 }, 600);
          this.wind();
          this.part(OPEN, 2200);
          canvas.dataset.sea = 'aberto';
        },
        wait: 2600,
      },
      {
        id: 'mar-meio',
        x: 325,
        y: 660,
        radius: 125,
        run: () => move(([, , middle]) => [to(middle, 2200)]),
        wait: 3200,
      },
      {
        id: 'mar-margem',
        x: 512,
        y: 470,
        radius: 115,
        // Sobem até o fim do caminho e só então se espalham na margem.
        run: () =>
          move(
            ([, , [x, , scale], far]) => [
              to([x, 318, (scale + far[2]) / 2], 1500),
              to(far, 1100),
            ],
            () =>
              this.time.delayedCall(500, () => {
                report();
                canvas.dataset.sea = 'voltou';
                this.part(0, 2600);
              }),
          ),
      },
    ]);
  }

  /** Uma metade do mar, com a parede que aparece quando ele se abre. */
  private water(side: number): { side: number; body: Body; wall: Body } {
    const at = (distance: number) => 512 + side * distance;
    const rect = (
      g: Phaser.GameObjects.Graphics,
      from: number,
      to: number,
      y: number,
      height: number,
    ) => g.fillRect(Math.min(at(from), at(to)), y, Math.abs(to - from), height);

    const deep = this.add.graphics();
    rect(deep.fillStyle(0x2b86d9), 0, BLEED, 320, 292);
    const waves = this.add.graphics().lineStyle(7, 0xc9ecff, 0.85);
    for (const [distance, y] of [
      [40, 360],
      [260, 400],
      [120, 470],
      [380, 500],
      [60, 550],
      [240, 580],
      [430, 350],
      [620, 430],
      [800, 540],
      [700, 370],
    ])
      waves.lineBetween(at(distance), y, at(distance + 60), y);

    const edge = this.add.graphics();
    rect(edge.fillStyle(0x6fbdf2), 0, 34, 290, 322);
    edge.fillStyle(0xffffff);
    for (let y = 290; y <= 600; y += 44) edge.fillCircle(at(5), y, 15);
    edge.lineStyle(6, 0xc9ecff);
    for (let y = 312; y <= 590; y += 44)
      edge.lineBetween(at(10), y, at(30), y + 16);
    const wall = this.add.container(0, 0, [edge]).setAlpha(0);

    if (!this.calm) {
      this.tweens.add({
        targets: waves,
        y: 8,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    }
    return { side, body: this.add.container(0, 0, [deep, waves, wall]), wall };
  }

  /** Leva as paredes até `distance` do meio; 0 fecha o mar. */
  private part(distance: number, duration: number): void {
    for (const { side, body, wall } of this.halves) {
      this.slide(body, { x: side * distance }, duration);
      this.slide(wall, { alpha: distance ? 1 : 0 }, duration);
    }
  }

  /** O vento forte, em riscos que passam uma vez; sem movimento, nada. */
  private wind(): void {
    if (this.calm) return;
    for (const [x, y, delay] of [
      [1040, 250, 0],
      [1140, 330, 250],
      [1080, 420, 500],
      [1180, 200, 700],
    ]) {
      const gust = this.add
        // Entram pela direita e saem pela esquerda, além da tela.
        .graphics({ x: x + this.view.right - 1024, y })
        .lineStyle(8, 0xffffff, 0.8)
        .lineBetween(0, 0, 120, 0)
        .lineBetween(40, 22, 180, 22)
        .setDepth(1600);
      this.tweens.add({
        targets: gust,
        x: this.view.left - 260,
        delay,
        duration: 1500,
        onComplete: () => gust.destroy(),
      });
    }
  }

  /** Andar é a brincadeira: vale também com "reduzir movimento". */
  private walk(
    body: Body,
    steps: Step[],
    delay: number,
    done: () => void,
  ): void {
    this.tweens.chain({
      targets: body,
      tweens: steps.map((next, i) => ({
        ...next,
        delay: i === 0 ? delay : 0,
        onUpdate: () => {
          body.setDepth(body.y);
          step(body, this.time.now + body.x, true);
        },
      })),
      onComplete: () => {
        step(body, 0, false);
        done();
      },
    });
  }
}

interface Step {
  x: number;
  y: number;
  scale: number;
  duration: number;
}
