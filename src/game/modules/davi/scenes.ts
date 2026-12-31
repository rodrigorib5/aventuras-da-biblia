/** Cenas de "Davi, pastor e rei". Deus nunca é desenhado. */
import * as Phaser from 'phaser';
import type { DaviSceneId } from '../../../content/davi';
import type { StoryId } from '../../../content/episode';
import type { EmitGameEvent } from '../../gameEvents';
import { HARP_STRINGS } from '../../../art/davi';
import { art, band, BLEED, cloud, hill, person, sky } from '../art';
import { SceneBase } from '../base';

/** Quanto a criança procura Davi antes de o anel aparecer (ms). */
const SEARCH = 6000;

/**
 * O pasto e a casa de Jessé: a criança junta as ovelhas e acha Davi, atrás dos
 * irmãos. Então Samuel se aproxima e derrama o óleo.
 */
class PastorScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 420, 110);
    cloud(this, 760, -230);
    cloud(this, -220, 180);
    art(this, 900, 110, 'sol', 130);
    this.ground();
    art(this, 200, 560, 'casa', 340, 0.5, 0.9);

    // Davi fica mais longe: é desenhado antes dos irmãos, que o encobrem um
    // pouco.
    const david = person(this, 565, 560, 'daviOvelha', 1.3).setDepth(2);

    // Espalhadas; a cada toque, uma vai para junto dele.
    const flock = [
      { from: [320, 745], to: [420, 545] },
      { from: [300, 520], to: [305, 570] },
      { from: [860, 430], to: [725, 540] },
    ].map(({ from: [x, y], to }) => ({
      x,
      y,
      to,
      image: art(this, x, y, 'ovelha', 150, 0.5, 0.94)
        .setFlipX(x < to[0])
        .setDepth(y > 600 ? 7 : 1),
    }));

    person(this, 90, 700, 'jesse', 1.35).setDepth(5);
    for (const [x, who] of [
      [455, 'irmao1'],
      [680, 'irmao2'],
      [800, 'irmao3'],
    ] as const) {
      person(this, x, 735, who, 1.3).setDepth(5);
    }
    const samuel = person(this, 945, 735, 'samuel', 1.4).setDepth(5);

    const gather = flock.map(({ x, y, to, image }, i) => ({
      id: `pastor-ovelha${i + 1}`,
      x,
      y: y - 65,
      radius: 85,
      run: () => {
        image.setDepth(3);
        this.slide(image, { x: to[0], y: to[1] }, 700);
      },
    }));

    this.sequence([
      ...gather,
      {
        id: 'pastor-davi',
        x: 565,
        y: 470,
        radius: 85,
        ringAfter: SEARCH,
        run: () => this.anoint(david, samuel),
      },
    ]);
  }

  /** Davi vem para a frente, Samuel chega ao lado dele e o óleo cai. */
  private anoint(
    david: Phaser.GameObjects.Container,
    samuel: Phaser.GameObjects.Container,
  ): void {
    david.setDepth(8);
    samuel.setDepth(8);
    this.slide(david, { x: 525, y: 755, scale: 1.45 }, 900);
    this.slide(samuel, { x: 705, y: 755 }, 900);
    const pour = () => {
      // A boca, à esquerda, fica logo acima da cabeça dele.
      art(this, 580, 495, 'chifre', 100).setFlipX(true).setDepth(10);
      for (const [i, [x, y]] of [
        [545, 522],
        [533, 537],
        [524, 553],
      ].entries()) {
        const drop = this.add
          .ellipse(x, y, 13, 19, 0xffc928)
          .setStrokeStyle(3, 0x7d4520)
          .setDepth(10);
        // Devagar, sem piscar; com "reduzir movimento", as gotas ficam paradas.
        if (this.calm) continue;
        this.tweens.add({
          targets: drop.setAlpha(0),
          alpha: 1,
          y: y + 10,
          delay: i * 250,
          duration: 600,
        });
      }
    };
    if (this.calm) pour();
    else this.time.delayedCall(900, pour);
  }
}

/**
 * O vale: a criança pega cinco pedras no riacho e gira a funda. O golpe e a
 * queda não são desenhados (D-02): Golias só perde a cor e some.
 */
class GoliathScene extends SceneBase {
  /** Fora dos alvos, o desenho não responde. */
  protected override readonly serious = true;

  draw(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 230, 110);
    cloud(this, 620, -240);
    this.ground(0x8fcf5a, 0xb8d98a);
    this.stream();

    // Os soldados de Israel, atrás de Davi; do outro lado, Golias.
    person(this, 75, 540, 'soldado', 1.05);
    person(this, 185, 520, 'soldado', 1).setDepth(1);
    const golias = person(this, 850, 610, 'golias', 2.5).setDepth(1);
    const david = person(this, 280, 595, 'davi', 1.35).setDepth(3);

    // A funda pende do alto das tiras, na mão dele, e gira em volta dali.
    const sling = art(this, 340, 437, 'funda', 160, 0.5, 0.08)
      .setAngle(-55)
      .setDepth(5)
      .setVisible(false);

    const stones = [180, 300, 420, 540, 660].map((x, i) => {
      const y = i % 2 ? 685 : 662;
      const stone = art(this, x, y - 8, 'pedra', 100).setDepth(2);
      return {
        id: `golias-pedra${i + 1}`,
        x,
        y: y - 8,
        radius: 80,
        run: () => {
          stone.setDepth(6);
          // Para a bolsa de pastor, desenhada com ele.
          this.slide(
            stone,
            { x: 248, y: 530, scale: stone.scale * 0.3, alpha: 0 },
            700,
          );
          if (i < 4) return;
          // Com as cinco, ele larga o cajado e prepara a funda.
          (david.getData('body') as Phaser.GameObjects.Image).setTexture(
            'daviFunda',
          );
          sling.setVisible(true);
        },
      };
    });

    this.sequence([
      ...stones,
      {
        id: 'golias-funda',
        x: 420,
        y: 525,
        radius: 105,
        run: () => this.swing(sling, golias),
      },
    ]);
  }

  /** O riacho, de fora a fora. */
  private stream(): void {
    const g = this.add.graphics();
    band(g, 0x4aa8e0, 622, 708);
    g.lineStyle(6, 0xc9ecff);
    for (let x = -600; x < 1600; x += 170) {
      g.lineBetween(x, 642, x + 40, 642).lineBetween(x + 80, 692, x + 130, 692);
    }
  }

  /** A funda dá três voltas e para; então Golias perde a cor e some. */
  private swing(
    sling: Phaser.GameObjects.Image,
    golias: Phaser.GameObjects.Container,
  ): void {
    const fade = () => {
      (golias.getData('body') as Phaser.GameObjects.Image).setTint(0x8a8f99);
      this.slide(golias, { alpha: 0 }, 1400);
    };
    // Com "reduzir movimento", a funda não gira.
    if (this.calm) return fade();
    this.tweens.add({
      targets: sling,
      rotation: sling.rotation + Math.PI * 6,
      duration: 1800,
      ease: 'Sine.InOut',
      onComplete: fade,
    });
  }
}

/** A harpa na cena: o meio dela e o lado do desenho. */
const HARP = { x: 590, y: 450, size: 540 };

/** Um ponto do desenho da harpa (0 a 100) em unidades da cena. */
const onHarp = (at: number, middle: number) =>
  middle + ((at - 50) * HARP.size) / 100;

/**
 * O salão de Saul, com a harpa e Jônatas; depois, a caverna. Não há lança nem
 * faca no desenho, e Saul vai embora sem ser tocado.
 */
class SaulScene extends SceneBase {
  draw(): void {
    const hall = this.add.container(0, 0);
    const cave = this.add.container(0, 0).setVisible(false);
    const david = this.drawHall(hall);
    const { david: hidden, saul } = this.drawCave(cave);

    const strings = HARP_STRINGS.map(([x, top, bottom], i) => {
      const from = onHarp(top, HARP.y);
      const to = onHarp(bottom, HARP.y);
      const light = this.add
        .rectangle(onHarp(x, HARP.x), (from + to) / 2, 14, to - from, 0xffc928)
        .setVisible(false);
      hall.add(light);
      return {
        id: `saul-corda${i + 1}`,
        x: light.x,
        y: [450, 405, 375][i],
        radius: 90,
        run: () => this.pluck(light),
      };
    });
    // Ele passa na frente da harpa.
    const jonathan = person(this, 905, 725, 'jonatas', 1.45);
    hall.add(jonathan);

    this.sequence([
      ...strings,
      {
        id: 'saul-jonatas',
        x: 905,
        y: 605,
        radius: 105,
        // A cena muda antes de a caverna virar o alvo.
        wait: 2600,
        run: () => {
          // Jônatas vai para junto do amigo.
          this.slide(jonathan, { x: david.x + 130, y: 735 }, 1000);
          this.time.delayedCall(2200, () => {
            hall.setVisible(false);
            cave.setVisible(true);
          });
        },
      },
      {
        id: 'saul-caverna',
        x: 680,
        y: 480,
        radius: 135,
        ringAfter: SEARCH,
        run: () => {
          // Davi aparece na boca da caverna, e Saul segue o caminho dele.
          (hidden.getData('body') as Phaser.GameObjects.Image).clearTint();
          cave.bringToTop(hidden);
          this.slide(hidden, { x: 590, y: 670, scale: 1.45 }, 900);
          this.slide(saul, { x: -260 }, 2600);
        },
      },
    ]);
  }

  /** Paredes, colunas, o trono, Saul e Davi ao lado da harpa. Devolve Davi. */
  private drawHall(
    hall: Phaser.GameObjects.Container,
  ): Phaser.GameObjects.Container {
    const g = this.add.graphics();
    band(g, 0xe9c89a, -BLEED, 600);
    band(g, 0xb98a5a, 600);
    band(g, 0x8a5a33, 596, 610);
    for (const x of [-420, -120, 300, 800, 1100, 1400]) {
      g.fillStyle(0xf6e2c0).fillRect(x, 40, 70, 560);
      g.fillStyle(0xc99a63).fillRect(x - 12, 24, 94, 26);
      g.fillRect(x - 12, 578, 94, 24);
    }
    // O trono, atrás do rei.
    g.fillStyle(0x7a1c26).fillRoundedRect(65, 385, 170, 250, 30);
    g.fillStyle(0xe0a02e).fillRect(55, 530, 190, 24);
    const saul = person(this, 150, 640, 'saul', 1.6);
    const david = person(this, 310, 735, 'davi', 1.4);
    const harp = art(this, HARP.x, HARP.y, 'harpa', HARP.size);
    hall.add([g, saul, david, harp]);
    return david;
  }

  /** As pedras, a caverna com Davi escondido e Saul longe, de costas. */
  private drawCave(cave: Phaser.GameObjects.Container) {
    const g = this.add.graphics();
    band(g, 0xf4b98a, -BLEED, 600);
    hill(g, 80, 580, 760, 300, 0xc9a883);
    hill(g, 1100, 580, 700, 420, 0xb39577);
    band(g, 0xd8bd8e, 560);
    const mouth = art(this, 680, 360, 'caverna', 620);
    const david = person(this, 720, 615, 'davi', 1.25);
    (david.getData('body') as Phaser.GameObjects.Image).setTint(0x9a86a0);
    const saul = person(this, 170, 565, 'saulCostas', 0.85);
    const rocks = (
      [
        [655, 600, 210],
        [330, 660, 150],
        [975, 640, 180],
        [70, 690, 120],
      ] as const
    ).map(([x, y, size]) => art(this, x, y, 'pedra', size));
    cave.add([g, mouth, saul, david, ...rocks]);
    return { david, saul };
  }

  /** A corda se acende e treme; com "reduzir movimento", só se acende. */
  private pluck(light: Phaser.GameObjects.Rectangle): void {
    light.setVisible(true);
    if (!this.calm) {
      this.tweens.add({
        targets: light,
        x: light.x + 9,
        duration: 60,
        yoyo: true,
        repeat: 4,
      });
    }
    this.time.delayedCall(700, () => light.setVisible(false));
  }
}

/** As cenas de alvos; a de buscar o povo está em procession.ts. */
export const SCENES: Record<
  Exclude<DaviSceneId, 'rei'>,
  new (id: string, story: StoryId, emit: EmitGameEvent) => Phaser.Scene
> = {
  pastor: PastorScene,
  golias: GoliathScene,
  saul: SaulScene,
};
