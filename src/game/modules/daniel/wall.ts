/**
 * A festa do rei e a escrita na parede (Daniel 5). A mão que escreveu não é
 * desenhada: ela se confundiria com a mãozinha que mostra onde tocar. Os sinais
 * são traços que não formam letras. A morte do rei não aparece.
 */
import * as Phaser from 'phaser';
import { art, band, BLEED, person } from '../art';
import { SceneBase } from '../base';

/** Onde cada copo está na mesa e para onde vai, na prateleira. */
const CUPS = [
  { from: 270, to: 70 },
  { from: 440, to: 145 },
  { from: 610, to: 220 },
];
const SHELF = 300;

/** O meio de cada sinal na parede. */
const SIGNS = [400, 630, 860];
const SIGN_Y = 185;

export class WallScene extends SceneBase {
  // Parte séria: fora dos alvos, o desenho não responde.
  protected override readonly serious = true;

  draw(): void {
    this.hall();
    const signs = SIGNS.map((x, i) => this.sign(x, i));
    const king = person(this, 775, 575, 'belsazar', 1.55);
    this.table();
    art(this, 895, 512, 'banquete', 100, 0.5, 0.82);
    const cups = CUPS.map(({ from }) =>
      art(this, from, 505, 'copoOuro', 125, 0.5, 0.9),
    );
    // Daniel já é velho (Daniel 5.13). Chega no primeiro toque na parede.
    // Antes disso fica fora da tela, por mais larga que ela seja.
    const daniel = person(this, 130, 740, 'danielIdoso', 1.5).setVisible(false);

    const store = (i: number) => {
      const cup = cups[i];
      this.slide(
        cup,
        { x: CUPS[i].to, y: SHELF, scale: cup.scale * 0.65 },
        700,
      );
    };
    const light = (i: number) => {
      if (i === 0) {
        daniel.setVisible(true).setAlpha(0).setX(30);
        this.slide(daniel, { x: 130, alpha: 1 }, 900);
      }
      signs[i].light();
    };

    this.sequence([
      ...CUPS.map(({ from }, i) => ({
        id: `parede-copo${i + 1}`,
        x: from,
        y: 460,
        radius: 80,
        run: () => {
          store(i);
          if (i < CUPS.length - 1) return;
          // A escrita aparece, apagada, e o rei se assusta.
          for (const sign of signs) sign.show();
          if (!this.calm) {
            this.tweens.add({
              targets: king,
              x: king.x + 7,
              duration: 70,
              yoyo: true,
              repeat: 7,
              delay: 700,
            });
          }
        },
      })),
      ...SIGNS.map((x, i) => ({
        id: `parede-luz${i + 1}`,
        x,
        y: SIGN_Y,
        radius: 95,
        run: () => light(i),
      })),
    ]);
  }

  /** Um sinal: primeiro invisível, depois apagado e, ao toque, aceso. */
  private sign(x: number, kind: number) {
    const glow = this.add.graphics({ x, y: SIGN_Y }).setVisible(false);
    for (const [r, alpha] of [
      [100, 0.25],
      [80, 0.35],
      [60, 0.5],
    ]) {
      glow.fillStyle(0xffd23f, alpha).fillCircle(0, 0, r);
    }
    const strokes = this.add.graphics({ x, y: SIGN_Y }).setAlpha(0);
    const paint = (color: number) => {
      strokes.clear().lineStyle(13, color).fillStyle(color);
      drawSign(strokes, kind);
    };
    paint(0x9a7248);
    return {
      show: () => this.slide(strokes, { alpha: 0.6 }, 900),
      light: () => {
        glow.setVisible(true);
        paint(0x8a3d00);
        strokes.setAlpha(1);
        if (!this.calm) this.slide(glow.setScale(0.4), { scale: 1 }, 400);
      },
    };
  }

  /** O salão: a parede grande, as colunas, a prateleira e o chão. */
  private hall(): void {
    const g = this.add.graphics();
    band(g, 0x5e2f52, -BLEED, 768);
    band(g, 0x8a5a3c, 560);
    band(g, 0xf2b632, 548, 566);
    // As lajes do chão.
    g.lineStyle(4, 0x744a30);
    for (const y of [640, 730, 850, 1000, 1200])
      g.lineBetween(-BLEED, y, BLEED, y);
    // As colunas, também onde a tela é mais larga.
    for (const x of [-420, -110, 1010, 1330]) {
      g.fillStyle(0xd9b98a).fillRect(x, -BLEED, 70, BLEED + 560);
      g.fillStyle(0xf2b632).fillRect(x - 12, 520, 94, 40);
    }
    // As cortinas, no alto das telas em pé.
    for (let x = -600; x < 1700; x += 260) {
      g.fillStyle(0x8e2f3c).fillEllipse(x, -330, 280, 190);
      g.fillStyle(0xf2b632).fillCircle(x + 130, -330, 16);
    }
    // A parede grande, clara, onde a escrita aparece.
    g.fillStyle(0xf2b632).fillRoundedRect(278, 30, 704, 310, 26);
    g.fillStyle(0xf3e2c0).fillRoundedRect(290, 42, 680, 286, 18);
    // A prateleira.
    g.fillStyle(0x7d4520);
    g.fillRect(46, SHELF + 10, 16, 40);
    g.fillRect(228, SHELF + 10, 16, 40);
    g.fillStyle(0xa8622f).fillRoundedRect(24, SHELF - 2, 244, 20, 8);
    // Duas lamparinas.
    for (const x of [90, 200]) {
      g.fillStyle(0xf2b632).fillEllipse(x, 140, 70, 26);
      art(this, x, 134, 'chamas', 76, 0.5, 0.9);
    }
  }

  /** A mesa comprida da festa, na frente do rei. */
  private table(): void {
    const g = this.add.graphics();
    g.fillStyle(0x7d4520);
    g.fillRect(226, 540, 20, 120);
    g.fillRect(890, 540, 20, 120);
    g.fillStyle(0xa8622f).fillRoundedRect(196, 500, 744, 30, 10);
    g.fillStyle(0x1f7a6e).fillRect(230, 500, 676, 96);
    g.fillStyle(0xf2b632).fillRect(230, 576, 676, 12);
  }
}

/** Traços de 120 x 100, em volta do meio: espiral, ondas e arcos com pontos. */
function drawSign(g: Phaser.GameObjects.Graphics, kind: number): void {
  if (kind === 0) {
    const points = Array.from({ length: 60 }, (_, i) => {
      const angle = i / 7;
      const r = 6 + i * 0.85;
      return new Phaser.Math.Vector2(Math.cos(angle) * r, Math.sin(angle) * r);
    });
    g.strokePoints(points);
    return;
  }
  if (kind === 1) {
    for (const y of [-34, 0, 34]) {
      g.strokePoints(
        Array.from(
          { length: 25 },
          (_, i) =>
            new Phaser.Math.Vector2(-55 + i * 4.6, y + Math.sin(i / 2.2) * 11),
        ),
      );
    }
    return;
  }
  g.beginPath();
  g.arc(0, 12, 50, Math.PI, 0);
  g.strokePath();
  g.beginPath();
  g.arc(0, -10, 34, 0, Math.PI);
  g.strokePath();
  g.fillCircle(-46, 44, 9).fillCircle(0, 50, 9).fillCircle(46, 44, 9);
}
