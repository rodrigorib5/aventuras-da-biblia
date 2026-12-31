/**
 * A cova dos leões (Daniel 6.16–28). Deus enviou o seu anjo: ele não tem
 * figura, só uma claridade suave. Os leões são mansos, sem dentes à mostra, e
 * os acusadores não aparecem.
 */
import * as Phaser from 'phaser';
import { animal, art, band, BLEED, person } from '../art';
import { SceneBase } from '../base';

/** A boca da cova, no alto. */
const MOUTH = { x: 512, y: 190, width: 820, height: 300 };

/** Onde cada leão se deita, e para que lado olha. */
const LIONS = [
  { x: 165, y: 705, turned: false },
  { x: 395, y: 725, turned: false },
  { x: 870, y: 710, turned: true },
];
/** O lado do desenho do leão antes da escala. */
const LION = 160;
const SCALE = 1.6;

export class DenScene extends SceneBase {
  draw(): void {
    this.walls();
    this.sky(0x17153f);
    const day = this.sky(0x9bdcff).setAlpha(0);
    const moon = [
      art(this, 245, 165, 'lua', 110),
      art(this, 820, 150, 'estrela', 46),
      art(this, 725, 105, 'estrela', 30),
      art(this, 190, 255, 'estrela', 26),
    ];
    const sun = art(this, 265, 260, 'sol', 140).setAlpha(0);
    const stone = this.stone();
    this.rim();
    const king = person(this, 750, 318, 'dario', 1.15).setAlpha(0);
    this.cave();
    // A claridade, atrás de Daniel.
    const glow = this.add.graphics();
    for (const radius of [215, 165, 115]) {
      glow.fillStyle(0xfff3b0, 0.13).fillCircle(630, 570, radius);
    }
    const daniel = person(this, 630, 700, 'danielIdoso', 1.4);
    const lions = LIONS.map((place) => this.lion(place));

    const dawn = () => {
      this.slide(day, { alpha: 1 }, 1200);
      this.slide(moon, { alpha: 0 }, 800);
      this.slide(stone, { x: -BLEED / 6, angle: -200, alpha: 0 }, 1400);
      this.slide(sun, { y: 180, alpha: 1 }, 1400);
      this.slide(king, { alpha: 1 }, 1400);
    };

    // O sol e o rei, em qualquer ordem; depois, Daniel. Criados só agora, para
    // "Ajudar" seguir a ordem.
    const morning = () => {
      let left = 2;
      const found = (id: string, run: () => void) => {
        this.emit({ type: 'HOTSPOT_TAPPED', id });
        run();
        left -= 1;
        if (left === 0) this.time.delayedCall(800, meet);
      };
      const meet = () => {
        const spot = this.hotspot(630, 590, 100, () => {
          spot.show(false);
          this.emit({ type: 'HOTSPOT_TAPPED', id: 'cova-daniel' });
          this.hop(daniel);
        });
      };
      for (const [id, x, y, run] of [
        ['cova-sol', 265, 180, () => this.pulse(sun)],
        ['cova-rei', 750, 215, () => this.hop(king)],
      ] as const) {
        // O anel demora, para a criança procurar.
        const spot = this.hotspot(
          x,
          y,
          100,
          () => {
            spot.show(false);
            found(id, run);
          },
          6000,
        );
      }
    };

    this.sequence(
      LIONS.map(({ x, y }, i) => ({
        id: `cova-leao${i + 1}`,
        x,
        y: y - 85,
        radius: 100,
        run: () => {
          lions[i]();
          if (i < LIONS.length - 1) return;
          this.time.delayedCall(700, dawn);
          this.time.delayedCall(2100, morning);
        },
      })),
    );
  }

  /** Um leão sentado; a função que devolve o faz abaixar e dormir. */
  private lion({ x, y, turned }: (typeof LIONS)[number]): () => void {
    const lion = animal(this, x, y, 'leao', SCALE);
    const image = lion.first as Phaser.GameObjects.Image;
    image.setFlipX(turned);
    const side = turned ? -1 : 1;
    // As pálpebras, sobre os olhos do desenho.
    const lids = this.add.graphics().setVisible(false);
    for (const [fx, fy] of [
      [0.615, 0.354],
      [0.74, 0.333],
    ]) {
      const ex = side * (fx - 0.5) * LION;
      const ey = (fy - 0.94) * LION;
      lids.fillStyle(0xee9410).fillEllipse(ex, ey, 14, 15);
      lids.lineStyle(2.5, 0x4a2108).beginPath();
      lids.arc(ex, ey - 2, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      lids.strokePath();
    }
    lion.add(lids);
    return () => {
      lids.setVisible(true);
      this.slide(lion, { scaleY: SCALE * 0.82 }, 600);
      this.add
        .text(x + side * 75, y - 240, 'z z', {
          fontFamily: 'Fredoka, system-ui, sans-serif',
          fontSize: '46px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#4a2718',
          strokeThickness: 8,
        })
        .setOrigin(0.5);
    };
  }

  private hop(who: Phaser.GameObjects.Container): void {
    if (this.calm) return;
    this.tweens.add({
      targets: who,
      y: who.y - 24,
      duration: 220,
      yoyo: true,
      repeat: 1,
    });
  }

  private pulse(what: Phaser.GameObjects.Image): void {
    if (this.calm) return;
    this.tweens.add({
      targets: what,
      scale: what.scale * 1.18,
      duration: 260,
      yoyo: true,
    });
  }

  private sky(color: number): Phaser.GameObjects.Graphics {
    const g = this.add.graphics().fillStyle(color);
    g.fillEllipse(MOUTH.x, MOUTH.y, MOUTH.width, MOUTH.height, 64);
    return g;
  }

  /** A borda de pedras da boca. */
  private rim(): void {
    const g = this.add.graphics();
    for (let i = 0; i < 34; i++) {
      const angle = (i / 34) * Math.PI * 2;
      g.fillStyle(i % 2 ? 0x8d7a6a : 0x7a6858).fillEllipse(
        MOUTH.x + (Math.cos(angle) * MOUTH.width) / 2,
        MOUTH.y + (Math.sin(angle) * MOUTH.height) / 2,
        90,
        48,
      );
    }
  }

  /** A pedra que fecha a boca de noite (Daniel 6.17). */
  private stone() {
    const g = this.add.graphics({ x: 512, y: 190 });
    g.fillStyle(0x9b9089).fillCircle(0, 0, 140);
    g.lineStyle(9, 0x6e645f).strokeCircle(0, 0, 140);
    g.lineStyle(6, 0x827872);
    g.lineBetween(-70, -50, -20, -30);
    g.lineBetween(30, 40, 85, 20);
    g.lineBetween(-50, 60, -20, 85);
    return g;
  }

  private walls(): void {
    const g = this.add.graphics();
    band(g, 0x4d3830, -BLEED, 768 + BLEED);
    g.fillStyle(0x5a443a);
    for (const [x, y, w, h] of [
      [-260, 120, 300, 180],
      [40, 440, 260, 130],
      [460, 420, 200, 90],
      [990, 430, 280, 150],
      [1240, 180, 320, 190],
      [250, -160, 340, 150],
      [800, -260, 380, 160],
    ])
      g.fillEllipse(x, y, w, h);
  }

  private cave(): void {
    const g = this.add.graphics();
    band(g, 0x8a6f58, 640);
    g.fillStyle(0x8a6f58).fillEllipse(512, 645, 1500, 90);
    g.fillStyle(0x6e5646);
    for (const [x, y, w] of [
      [20, 660, 130],
      [520, 750, 90],
      [1000, 735, 150],
      [280, 850, 120],
      [760, 930, 160],
    ])
      g.fillEllipse(x, y, w, w * 0.4);
  }
}
