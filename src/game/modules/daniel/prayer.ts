/**
 * O quarto de Daniel, no alto da casa (Daniel 6.10). Ele abre a janela e ora de
 * manhã, ao meio-dia e à tarde: cada hora se vê pelo lugar do sol, e não só
 * pela cor do céu. Jerusalém não se desenha: não se vê da Babilônia.
 */
import * as Phaser from 'phaser';
import { art, band, BLEED, person } from '../art';
import { SceneBase } from '../base';

/** O vão da janela. */
const WINDOW = { x: 312, y: 90, width: 400, height: 310, arch: 150 };

/** Manhã, meio-dia e tarde: baixo de um lado, no alto e baixo do outro. */
const HOURS = [
  { x: 400, y: 285, sky: 0xffd9a8 },
  { x: 512, y: 165, sky: 0x7cc8ff },
  { x: 624, y: 285, sky: 0xff9e6b },
];

export class PrayerScene extends SceneBase {
  draw(): void {
    this.room();
    const sky = this.add.graphics();
    const paint = (color: number) =>
      sky
        .clear()
        .fillStyle(color)
        .fillRoundedRect(WINDOW.x, WINDOW.y, WINDOW.width, WINDOW.height, {
          tl: WINDOW.arch,
          tr: WINDOW.arch,
          bl: 0,
          br: 0,
        });
    paint(HOURS[0].sky);
    this.path();
    const sun = art(this, HOURS[0].x, HOURS[0].y, 'sol', 110);
    this.city();
    const shutters = [this.shutter(-1), this.shutter(1)];
    const daniel = person(this, 512, 735, 'danielIdoso', 1.8);
    const body = daniel.getData('body') as Phaser.GameObjects.Image;
    const pose = (name: 'danielIdoso' | 'danielIdosoOrando') =>
      body.setTexture(name).setDisplaySize(200, 200);

    const pray = (hour: number) => {
      const { x, y, sky: color } = HOURS[hour];
      paint(color);
      this.slide(sun, { x, y }, 900);
      pose('danielIdosoOrando');
      // Levanta antes da hora seguinte; depois da última, fica de joelhos.
      if (hour < HOURS.length - 1) {
        this.time.delayedCall(2200, () => pose('danielIdoso'));
      }
    };

    this.sequence([
      {
        id: 'oracao-janela',
        x: 512,
        y: 245,
        radius: 150,
        wait: 1400,
        run: () => this.slide(shutters, { scaleX: 0.16 }, 900),
      },
      ...['manha', 'meiodia', 'tarde'].map((name, hour) => ({
        id: `oracao-${name}`,
        x: 512,
        y: 600,
        radius: 130,
        wait: 2800,
        run: () => pray(hour),
      })),
    ]);
  }

  /** Meia janela de madeira, presa pela borda de fora. */
  private shutter(side: -1 | 1): Phaser.GameObjects.Graphics {
    const half = WINDOW.width / 2;
    const left = side < 0 ? 0 : -half;
    const g = this.add.graphics({
      x: side < 0 ? WINDOW.x : WINDOW.x + WINDOW.width,
      y: WINDOW.y,
    });
    const shape = {
      tl: side < 0 ? WINDOW.arch : 0,
      tr: side < 0 ? 0 : WINDOW.arch,
      bl: 0,
      br: 0,
    };
    g.fillStyle(0xa8622f);
    g.fillRoundedRect(left, 0, half, WINDOW.height, shape);
    g.lineStyle(6, 0x7d4520);
    g.strokeRoundedRect(left, 0, half, WINDOW.height, shape);
    for (const x of [50, 100, 150]) {
      g.lineBetween(left + x, 90, left + x, WINDOW.height);
    }
    g.fillStyle(0xf2b632).fillCircle(side * -18, WINDOW.height / 2, 13);
    return g;
  }

  /** O caminho do sol, em pontinhos. */
  private path(): void {
    const g = this.add.graphics().fillStyle(0xffffff, 0.8);
    for (let i = 0; i <= 16; i++) {
      const angle = Math.PI * (1 + i / 16);
      g.fillCircle(512 + Math.cos(angle) * 128, 295 + Math.sin(angle) * 135, 4);
    }
  }

  /** Os telhados e o muro da Babilônia, lá embaixo. */
  private city(): void {
    const g = this.add.graphics();
    const bottom = WINDOW.y + WINDOW.height;
    for (const [x, width, height, color] of [
      [312, 92, 60, 0xd9a86a],
      [404, 80, 40, 0x2b6fb5],
      [484, 90, 52, 0xc99a63],
      [574, 70, 36, 0x2b6fb5],
      [644, 68, 66, 0xd9a86a],
    ]) {
      g.fillStyle(color).fillRect(x, bottom - height, width, height);
      for (let at = x + 6; at < x + width - 14; at += 26) {
        g.fillRect(at, bottom - height - 12, 14, 12);
      }
      g.fillStyle(0x4a2718, 0.6).fillRect(
        x + width / 2 - 8,
        bottom - 26,
        16,
        26,
      );
    }
  }

  private room(): void {
    const g = this.add.graphics();
    band(g, 0xe3bd8a, -BLEED, 560);
    band(g, 0x9a6a4a, 560);
    band(g, 0x7d4520, 548, 566);
    g.lineStyle(4, 0x835639);
    for (const y of [640, 740, 870, 1030, 1220])
      g.lineBetween(-BLEED, y, BLEED, y);
    // As vigas do teto.
    g.fillStyle(0xa8622f).fillRect(-BLEED, -60, 1024 + 2 * BLEED, 26);
    for (let x = -600; x < 1700; x += 180) g.fillRect(x, -34, 26, 50);
    // A moldura e o peitoril.
    g.fillStyle(0x7d4520);
    g.fillRoundedRect(
      WINDOW.x - 22,
      WINDOW.y - 22,
      WINDOW.width + 44,
      WINDOW.height + 36,
      { tl: WINDOW.arch + 20, tr: WINDOW.arch + 20, bl: 10, br: 10 },
    );
    g.fillStyle(0xa8622f).fillRoundedRect(
      WINDOW.x - 46,
      WINDOW.y + WINDOW.height,
      WINDOW.width + 92,
      26,
      10,
    );
    // O tapete.
    g.fillStyle(0x2b6fb5).fillEllipse(512, 725, 520, 90);
    g.lineStyle(7, 0xf2b632).strokeEllipse(512, 725, 480, 70);
    art(this, 130, 640, 'jarro', 150, 0.5, 0.94);
    art(this, 900, 645, 'jarro', 110, 0.5, 0.94);
  }
}
