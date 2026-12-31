/**
 * O sonho do rei e a fornalha (Daniel 2 e 3). Deus não é desenhado, e o quarto
 * homem no fogo é só um vulto de luz, sem rosto nem roupa.
 */
import * as Phaser from 'phaser';
import { art, band, BLEED, cloud, hill, person, sky } from '../art';
import { SceneBase } from '../base';

type Body = Phaser.GameObjects.Container;

/** A estátua do sonho na nuvem: o centro e o lado do desenho. */
const DREAM = { x: 745, y: 300, size: 390 };

/** O centro de cada parte, de cima para baixo, no desenho de 100 x 100. */
const PARTS: [y: number, width: number, height: number][] = [
  [13, 32, 24],
  [33, 66, 22],
  [50, 40, 17],
  [71, 36, 30],
  [90, 46, 16],
];

/**
 * Um quarto à noite: Daniel ora com os amigos, o sonho do rei aparece numa
 * nuvem, e a pedra derruba a estátua e vira uma montanha.
 */
export class DreamScene extends SceneBase {
  draw(): void {
    this.room();
    for (const [x, y, who] of [
      [95, 640, 'sadraque'],
      [465, 650, 'abedenego'],
      [170, 745, 'mesaque'],
    ] as const) {
      person(this, x, y, who, 1.25);
    }
    const daniel = person(this, 320, 725, 'daniel', 1.6);

    const dream = this.add.container(0, 0).setAlpha(0);
    const bubbles = this.add.graphics().fillStyle(0xf4f1ff);
    bubbles.fillCircle(408, 424, 14).fillCircle(452, 388, 22);
    const puff = this.add.graphics().fillStyle(0xf4f1ff);
    puff.fillEllipse(DREAM.x, DREAM.y, 500, 470);
    for (const [x, y, r] of [
      [-200, -90, 100],
      [-60, -185, 110],
      [120, -170, 105],
      [215, -40, 95],
      [200, 130, 90],
      [20, 190, 110],
      [-170, 135, 100],
      [-230, 20, 80],
    ]) {
      puff.fillCircle(DREAM.x + x * 0.9, DREAM.y + y * 0.9, r * 0.8);
    }
    // Onde cada ponto do desenho da estátua cai na tela.
    const at = (y: number) => DREAM.y + ((y - 50) / 100) * DREAM.size;
    const lights = PARTS.map(([y, width, height]) =>
      this.add
        .ellipse(
          DREAM.x,
          at(y),
          (width / 100) * DREAM.size * 1.25,
          (height / 100) * DREAM.size,
          0xffd23f,
          0.6,
        )
        .setVisible(false),
    );
    const statue = art(this, DREAM.x, DREAM.y, 'estatuaSonho', DREAM.size);
    const stone = art(this, 575, 430, 'pedra', 120);
    const mountain = this.add
      .container(DREAM.x, at(96), [art(this, 0, 0, 'monte', 440, 0.5, 0.86)])
      .setScale(0.2)
      .setAlpha(0);
    dream.add([bubbles, puff, ...lights, statue, mountain, stone]);

    this.sequence([
      {
        id: 'sonho-orar',
        x: 320,
        y: 580,
        radius: 120,
        run: () => {
          const body = daniel.getData('body') as Phaser.GameObjects.Image;
          body.setTexture('danielOrando').setDisplaySize(200, 200);
          this.slide(dream, { alpha: 1 }, 700);
        },
      },
      {
        id: 'sonho-estatua',
        x: DREAM.x,
        y: DREAM.y - 40,
        radius: 120,
        // As partes acabam de se acender antes de a pedra virar o alvo.
        wait: 2200,
        run: () => this.shine(lights),
      },
      {
        id: 'sonho-pedra',
        x: 575,
        y: 430,
        radius: 85,
        run: () => {
          for (const light of lights) light.setVisible(false);
          this.slide(stone, { x: DREAM.x - 40, y: at(90), angle: 360 }, 900);
          const fall = () => {
            this.slide(statue, { alpha: 0 }, 1200);
            this.slide(stone, { alpha: 0 }, 1200);
            this.slide(mountain, { scale: 1, alpha: 1 }, 1600);
          };
          if (this.calm) fall();
          else this.time.delayedCall(900, fall);
        },
      },
    ]);
  }

  /** Acende as partes de cima para baixo; com "reduzir movimento", de uma vez. */
  private shine(lights: Phaser.GameObjects.Ellipse[]): void {
    lights.forEach((light, i) => {
      if (this.calm) light.setVisible(true);
      else this.time.delayedCall(i * 380, () => light.setVisible(true));
    });
  }

  private room(): void {
    const g = this.add.graphics();
    band(g, 0x4a3f78, -BLEED, 600);
    band(g, 0x8a6a58, 600);
    band(g, 0x3a2f62, 588, 608);
    // A janela, com a noite.
    g.fillStyle(0xc99a63).fillRoundedRect(96, 130, 250, 270, {
      tl: 125,
      tr: 125,
      bl: 12,
      br: 12,
    });
    g.fillStyle(0x17153f).fillRoundedRect(114, 148, 214, 234, {
      tl: 107,
      tr: 107,
      bl: 6,
      br: 6,
    });
    art(this, 265, 230, 'lua', 90);
    art(this, 165, 250, 'estrela', 40);
    art(this, 215, 190, 'estrela', 28);
    art(this, 185, 330, 'estrela', 24);
    // O tapete.
    g.fillStyle(0x8e2f3c).fillEllipse(290, 715, 540, 110);
    g.lineStyle(8, 0xf2b632).strokeEllipse(290, 715, 500, 88);
  }
}

/** Onde cada um fica no fogo; o quarto é a luz. */
const FIRE = [
  { x: 236, who: 'sadraque' },
  { x: 418, who: 'mesaque' },
  { x: 600, who: 'abedenego' },
  { x: 790, who: undefined },
] as const;
const FLOOR = 655;

/**
 * A planície, com a estátua de ouro e quem se curvou, e depois a fornalha, onde
 * a criança conta quatro. Ninguém é jogado no fogo, e não há soldados.
 */
export class FurnaceScene extends SceneBase {
  draw(): void {
    // O céu vem antes das vistas: criado depois, ele as encobriria.
    sky(this, 0x9bdcff, 0xfff0d6);
    const plain = this.add.container(0, 0);
    const fire = this.add.container(0, 0).setVisible(false);
    this.drawPlain(plain);
    const { friends, front } = this.drawFurnace(fire);

    this.sequence([
      {
        id: 'fornalha-de-pe',
        x: 285,
        y: 560,
        radius: 170,
        // A vista muda antes de o primeiro homem virar o alvo.
        wait: 2600,
        run: () =>
          this.time.delayedCall(2200, () => {
            plain.setVisible(false);
            fire.setVisible(true);
          }),
      },
      ...FIRE.map(({ x }, i) => ({
        id: `fornalha-homem${i + 1}`,
        x,
        y: 535,
        radius: 90,
        run: () => {
          this.number(x, i + 1);
          if (i < FIRE.length - 1) return;
          // Os três saem inteiros, para a frente do fogo.
          fire.bringToTop(front);
          friends.forEach((friend, at) => {
            fire.bringToTop(friend);
            this.slide(friend, { x: 250 + at * 190, y: 745, scale: 1.4 }, 1200);
          });
        },
      })),
    ]);
  }

  /** O número que aparece sobre cada um. */
  private number(x: number, value: number): void {
    const text = this.add
      .text(x, 300, String(value), {
        fontFamily: 'Fredoka, system-ui, sans-serif',
        fontSize: '96px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#4a2718',
        strokeThickness: 12,
      })
      .setOrigin(0.5)
      .setDepth(30);
    if (!this.calm) this.slide(text.setScale(0.4), { scale: 1 }, 250);
  }

  private drawPlain(plain: Body): void {
    const g = this.add.graphics();
    hill(g, -300, 450, 800, 170, 0xd9bd78);
    hill(g, 420, 450, 760, 130, 0xd9bd78);
    hill(g, 1330, 450, 800, 190, 0xd9bd78);
    band(g, 0xe8cf8e, 440);
    const statue = art(this, 760, 600, 'estatuaOuro', 540, 0.5, 0.97);
    const people = (
      [
        [580, 610, 0.9, true],
        [955, 615, 0.9, false],
        [650, 700, 1.05, true],
        [895, 715, 1.05, false],
        [-90, 640, 0.95, true],
        [1150, 660, 0.95, false],
      ] as const
    ).map(([x, y, s, flip]) => {
      const bent = person(this, x, y, 'curvado', s);
      (bent.getData('body') as Phaser.GameObjects.Image).setFlipX(!flip);
      return bent;
    });
    const friends = (
      [
        [135, 660, 'sadraque'],
        [285, 685, 'mesaque'],
        [430, 660, 'abedenego'],
      ] as const
    ).map(([x, y, who]) => person(this, x, y, who, 1.4));
    plain.add([
      cloud(this, 190, 110),
      cloud(this, 420, -230),
      art(this, 90, 90, 'sol', 120),
      g,
      art(this, -230, 470, 'palmeira', 230, 0.5, 0.94),
      art(this, 70, 470, 'palmeira', 180, 0.5, 0.94),
      statue,
      ...people,
      ...friends,
    ]);
  }

  /** A fornalha de tijolos, o fogo, os três e a luz. */
  private drawFurnace(fire: Body) {
    const g = this.add.graphics();
    band(g, 0x5a3550, -BLEED, 768 + BLEED);
    // Os tijolos, em volta da boca.
    g.fillStyle(0xb5563a).fillRoundedRect(40, 60, 944, 640, {
      tl: 320,
      tr: 320,
      bl: 0,
      br: 0,
    });
    g.lineStyle(5, 0xd98a68);
    for (const [x, y] of [
      [70, 330],
      [70, 450],
      [70, 570],
      [920, 330],
      [920, 450],
      [920, 570],
      [210, 140],
      [770, 140],
      [480, 90],
    ]) {
      g.lineBetween(x, y, x + 44, y);
    }
    g.fillStyle(0x3a1a12).fillRoundedRect(120, 140, 784, 560, {
      tl: 270,
      tr: 270,
      bl: 0,
      br: 0,
    });
    g.fillStyle(0xff7a1f, 0.45).fillEllipse(512, 640, 760, 250);
    band(g, 0x6e4a3a, 690);

    const flame = (x: number, y: number, size: number) =>
      art(this, x, y, 'chamas', size, 0.5, 0.9);
    const back = [
      [190, 640, 190],
      [330, 620, 240],
      [512, 600, 270],
      [690, 620, 240],
      [840, 640, 190],
    ].map(([x, y, size]) => flame(x, y, size));

    const friends = FIRE.slice(0, 3).map(({ x, who }) =>
      person(this, x, FLOOR, who!, 1.25),
    );
    const light = this.light(FIRE[3].x, FLOOR);

    // Chamas baixas na frente: as figuras ficam dentro do fogo, e à vista.
    const front = this.add.container(
      0,
      0,
      [180, 330, 512, 690, 850].map((x) => flame(x, 705, 110)),
    );
    if (!this.calm) {
      for (const [i, one] of [...back, ...front.list].entries()) {
        const image = one as Phaser.GameObjects.Image;
        this.tweens.add({
          targets: image,
          scaleY: image.scaleY * 1.08,
          duration: 500 + (i % 3) * 130,
          yoyo: true,
          repeat: -1,
        });
      }
    }
    fire.add([g, ...back, ...friends, light, front]);
    return { friends, front };
  }

  /** O quarto: um vulto de luz. (x, y) são os pés. */
  private light(x: number, y: number) {
    const g = this.add.graphics({ x, y });
    for (const [width, height, alpha] of [
      [200, 320, 0.18],
      [160, 280, 0.25],
      [120, 245, 0.35],
    ]) {
      g.fillStyle(0xfff3b0, alpha).fillEllipse(0, -115, width, height);
    }
    g.fillStyle(0xfffbe6);
    g.fillCircle(0, -180, 34);
    g.fillEllipse(0, -80, 80, 170);
    return g;
  }
}
