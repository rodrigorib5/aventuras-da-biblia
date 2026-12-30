/** Cenas de "Davi, pastor e rei". Deus nunca é desenhado. */
import * as Phaser from 'phaser';
import type { DaviSceneId } from '../../../content/davi';
import type { StoryId } from '../../../content/episode';
import type { EmitGameEvent } from '../../gameEvents';
import { art, band, cloud, person, sky } from '../art';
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
    const david = person(this, 565, 560, 'davi', 1.3).setDepth(2);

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
    person(this, 280, 595, 'davi', 1.35).setDepth(3);
    // A bolsa de pastor, onde as pedras entram.
    this.add
      .graphics()
      .fillStyle(0x8a5a33)
      .fillRoundedRect(292, 508, 50, 44, 14)
      .fillStyle(0x6b4423)
      .fillRect(292, 516, 50, 8)
      .setDepth(4);

    // A funda pende do alto das tiras, e gira em volta dali.
    const sling = art(this, 345, 475, 'funda', 170, 0.5, 0.08)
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
          this.slide(
            stone,
            { x: 316, y: 528, scale: stone.scale * 0.3, alpha: 0 },
            700,
          );
          if (i === 4) sling.setVisible(true);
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

export const SCENES: Record<
  DaviSceneId,
  new (id: string, story: StoryId, emit: EmitGameEvent) => Phaser.Scene
> = {
  pastor: PastorScene,
  golias: GoliathScene,
};
