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

/**
 * Uma sala vazia do palácio, com pouca luz: só Natã e Davi. O pecado e as
 * mortes não se desenham (D-02). Fora dos alvos nada responde, e cada alvo
 * espera a voz terminar.
 */
class ForgivenessScene extends SceneBase {
  protected override readonly serious = true;
  protected override readonly waitsForVoice = true;

  draw(): void {
    this.room();
    // Davi olha para a janela: ele ora a Deus, e não ao profeta.
    const david = person(this, 690, 710, 'daviTriste', 1.85);
    const nathan = person(this, 180, 720, 'nata', 1.7);
    // A luz baixa, por cima de tudo menos do anel e da mão.
    const shade = this.add.graphics().setDepth(10);
    band(shade, 0x1d1a3a, -BLEED, 768 + BLEED, 0.45);

    this.sequence([
      {
        id: 'perdao-nata',
        x: 190,
        y: 560,
        radius: 135,
        run: () => this.slide(nathan, { x: 405 }, 1600),
      },
      {
        id: 'perdao-davi',
        x: 690,
        y: 590,
        radius: 135,
        run: () => {
          (david.getData('body') as Phaser.GameObjects.Image).setTexture(
            'daviOrando',
          );
          // Um pouco mais clara.
          this.slide(shade, { alpha: 0.4 }, 1800);
        },
      },
    ]);
  }

  /** Paredes, piso, a janela do fim do dia e um tapete. */
  private room(): void {
    const g = this.add.graphics();
    band(g, 0xb59c8a, -BLEED, 590);
    band(g, 0x8a6a55, 590);
    band(g, 0x6f5140, 586, 600);
    for (const x of [-520, -200, 330, 1090, 1420]) {
      g.fillStyle(0xcab3a0).fillRect(x, 40, 60, 550);
      g.fillStyle(0x9a7f6c).fillRect(x - 10, 24, 80, 24);
      g.fillRect(x - 10, 566, 80, 24);
    }
    // A janela, alta, à direita.
    const arch = { tl: 90, tr: 90, bl: 0, br: 0 };
    g.fillStyle(0x6f5140).fillRoundedRect(778, 120, 184, 274, arch);
    g.fillStyle(0xf6d29a).fillRoundedRect(792, 134, 156, 246, arch);
    g.fillStyle(0x6f5140).fillRect(866, 134, 8, 246);
    // A claridade que desce dela até o tapete.
    g.fillStyle(0xfff0c8, 0.16);
    g.fillPoints(
      [
        { x: 792, y: 380 },
        { x: 948, y: 380 },
        { x: 860, y: 720 },
        { x: 560, y: 720 },
      ],
      true,
    );
    g.fillStyle(0x7a3b3f).fillEllipse(690, 712, 430, 90);
    g.lineStyle(6, 0xd9a85a).strokeEllipse(690, 712, 390, 68);
  }
}

/** Os materiais: onde estão no começo, para onde vão e o desenho. */
const MATERIALS = [
  { id: 'materiais-ouro', art: 'ouro', from: [750, 570], mat: 200 },
  { id: 'materiais-prata', art: 'prata', from: [420, 575], mat: 420 },
  { id: 'materiais-pedras', art: 'pedras', from: [915, 590], mat: 640 },
  { id: 'materiais-madeira', art: 'tabuas', from: [585, 590], mat: 860 },
] as const;

/**
 * O pátio: o rei Davi idoso, Salomão e o povo com as ofertas. A criança toca
 * em cada material, em qualquer ordem, e ele vai para o seu monte.
 */
class MaterialsScene extends SceneBase {
  draw(): void {
    this.courtyard();
    person(this, 110, 545, 'daviIdoso', 1.35);
    person(this, 260, 550, 'salomao', 1.3);
    const givers = [
      person(this, 500, 500, 'levita', 1.05),
      person(this, 665, 490, 'maeBebe', 1.1),
      person(this, 830, 495, 'avo', 1.1),
      person(this, 970, 505, 'miria', 1),
    ];
    const g = this.add.graphics();
    for (const { mat } of MATERIALS) {
      g.fillStyle(0x7a3b3f).fillEllipse(mat, 725, 190, 56);
      g.lineStyle(5, 0xd9a85a).strokeEllipse(mat, 725, 165, 40);
    }

    let left = MATERIALS.length;
    for (const { id, art: name, from, mat } of MATERIALS) {
      const [x, y] = from;
      const item = art(this, x, y, name, 140).setDepth(3);
      const spot = this.hotspot(x, y, 80, () => {
        spot.show(false);
        this.emit({ type: 'HOTSPOT_TAPPED', id });
        this.slide(item, { x: mat, y: 685 }, 700);
        // O monte: mais dois iguais aparecem em volta dele.
        for (const side of [-1, 1]) {
          const more = art(this, mat + side * 50, 705, name, 90)
            .setDepth(4)
            .setAlpha(0);
          this.slide(more, { alpha: 1 }, 1000);
        }
        left -= 1;
        if (left === 0) this.cheer(givers);
      });
    }
  }

  /** O povo dá um pulinho de alegria. */
  private cheer(people: Phaser.GameObjects.Container[]): void {
    if (this.calm) return;
    this.tweens.add({
      targets: people,
      y: '-=24',
      duration: 220,
      delay: this.tweens.stagger(90, {}),
      yoyo: true,
      repeat: 1,
    });
  }

  /** Céu, o muro de pedra e o piso. */
  private courtyard(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 420, 100);
    cloud(this, 780, -220);
    art(this, 920, 100, 'sol', 120);
    const g = this.add.graphics();
    band(g, 0xe2c58f, 320, 480);
    for (let x = -600; x < 1620; x += 90) {
      g.fillStyle(0xe2c58f).fillRect(x, 296, 50, 30);
      g.lineStyle(4, 0xc9a870).strokeRect(x, 340, 90, 56);
      g.strokeRect(x + 45, 396, 90, 56);
    }
    band(g, 0xd8b989, 470);
    g.lineStyle(4, 0xc4a271);
    for (const y of [560, 650, 770]) g.lineBetween(-600, y, 1620, y);
  }
}

/** O templo na cena: o meio, o chão dele e o lado do desenho. */
const TEMPLE = { x: 640, y: 660, size: 660 };

/**
 * As três partes do mesmo desenho (400 x 400), na ordem da obra: a base de
 * pedras, as paredes e a entrada.
 */
const PARTS = [
  {
    id: 'templo-pedras',
    crop: [0, 292, 400, 108],
    spot: [640, 600, 100],
  },
  { id: 'templo-paredes', crop: [183, 0, 217, 292], spot: [800, 380, 115] },
  { id: 'templo-porta', crop: [0, 0, 183, 292], spot: [465, 410, 115] },
] as const;

/**
 * O canteiro da obra. Davi idoso fala com Salomão só no começo: quando a
 * construção começa, já não está na cena. A morte dele não se desenha.
 */
class TempleScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 200, 110);
    cloud(this, 760, -230);
    art(this, 90, 90, 'sol', 120);
    const g = this.add.graphics();
    hill(g, 120, 600, 800, 190, 0x9fdd7a);
    hill(g, 1100, 600, 800, 230, 0x9fdd7a);
    band(g, 0xd8b989, 540);
    // O lugar marcado da obra, com as pedras que esperam.
    g.fillStyle(0xc4a271).fillEllipse(TEMPLE.x, 645, 660, 70);
    for (const [x, y, size] of [
      [380, 640, 120],
      [920, 650, 130],
      [640, 615, 110],
    ])
      art(this, x, y, 'pedra', size);

    person(this, 190, 720, 'salomao', 1.5).setDepth(5);
    const david = person(this, 370, 730, 'daviIdoso', 1.5).setDepth(5);
    const workers = [
      person(this, 830, 750, 'irmao1', 1.15),
      person(this, 960, 735, 'irmao3', 1.15),
      person(this, 55, 750, 'levita', 1.1),
    ];
    for (const worker of workers) worker.setDepth(6);

    this.sequence(
      PARTS.map(({ id, crop, spot: [x, y, radius] }) => ({
        id,
        x,
        y,
        radius,
        run: () => {
          david.setVisible(false);
          this.raise(crop);
        },
      })),
    );
  }

  /** Uma parte sobe até o lugar; com "reduzir movimento", aparece pronta. */
  private raise([x, y, width, height]: readonly number[]): void {
    const part = art(
      this,
      TEMPLE.x,
      TEMPLE.y + 40,
      'templo',
      TEMPLE.size,
      0.5,
      0.93,
    )
      .setCrop(x, y, width, height)
      .setDepth(2)
      .setAlpha(0);
    this.slide(part, { y: TEMPLE.y, alpha: 1 }, 900);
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
  perdao: ForgivenessScene,
  materiais: MaterialsScene,
  templo: TempleScene,
};
