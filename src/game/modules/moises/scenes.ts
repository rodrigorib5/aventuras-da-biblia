/**
 * Cenas de "Moisés e o êxodo". Deus nunca é desenhado, e nada mostra morte nem
 * a ordem do faraó.
 */
import * as Phaser from 'phaser';
import type { ArtName } from '../../../art/art';
import type { MoisesSceneId } from '../../../content/moises';
import type { StoryId } from '../../../content/episode';
import type { EmitGameEvent } from '../../gameEvents';
import { BLEED, art, band, cloud, hill, person, sky } from '../art';
import { SceneBase } from '../base';
import { CouncilScene } from './council';
import { DepartureScene } from './departure';
import { SeaScene } from './sea';

/** O rio calmo, com o cesto entre os juncos. */
class BabyScene extends SceneBase {
  protected readonly serious = true;

  draw(): void {
    sky(this, 0x9bdcff, 0xfdf1d6);
    cloud(this, 190, 100);
    cloud(this, 640, -220);
    cloud(this, -240, 120);
    art(this, 930, 90, 'sol', 130);
    art(this, 690, 350, 'piramide', 260, 0.5, 0.86);
    art(this, 850, 355, 'piramide', 170, 0.5, 0.86);
    // A outra margem, o rio e a margem de cá.
    const land = this.add.graphics();
    band(land, 0xe8cf8e, 340, 430);
    hill(land, 150, 370, 520, 80, 0xd9bd78);
    hill(land, 1330, 370, 560, 70, 0xd9bd78);
    art(this, 90, 390, 'palmeira', 270, 0.5, 0.94);
    art(this, 955, 400, 'palmeira', 220, 0.5, 0.94);
    const river = this.add.graphics();
    band(river, 0x3d9bd9, 420, 670);
    river.lineStyle(7, 0xc9ecff, 0.8);
    for (const [x, y] of [
      [120, 470],
      [620, 450],
      [850, 540],
      [300, 610],
      [680, 625],
      [-220, 520],
      [1170, 600],
    ])
      river.lineBetween(x, y, x + 70, y);
    const bank = this.add.graphics();
    band(bank, 0x7ed15a, 655);
    for (const [x, y] of [
      [-190, 720],
      [1200, 710],
      [200, 900],
      [760, 960],
      [420, 1120],
      [900, 1220],
    ])
      art(this, x, y, 'flor', 54, 0.5, 0.96);
    for (const [x, y, size] of [
      [330, 530, 190],
      [700, 525, 170],
    ])
      art(this, x, y, 'juncos', size, 0.5, 0.96);
    // As plantas da outra margem, por cima de quem está atrás delas.
    art(this, 850, 440, 'juncos', 150, 0.5, 0.96).setDepth(1);
    art(this, 500, 650, 'juncos', 150, 0.5, 0.96).setDepth(6);

    // Primeiro na margem, ao lado da mãe.
    const basket = art(this, 330, 670, 'cestoBebe', 200).setDepth(7);
    const mother = person(this, 150, 735, 'joquebede', 1.25);
    const sister = person(this, 905, 420, 'miria', 1.1).setVisible(false);
    const daughter = person(this, 875, 735, 'filhaFarao', 1.35).setVisible(
      false,
    );
    const arrive = (who: Phaser.GameObjects.Container) => {
      this.slide(who.setVisible(true).setAlpha(0), { alpha: 1 }, 700);
    };

    this.sequence([
      {
        id: 'cesto-1',
        x: 330,
        y: 670,
        radius: 90,
        // Vai para o meio das plantas, na água, e balança com ela.
        run: () => {
          basket.setDepth(5);
          this.slide(basket, { x: 420, y: 560 }, 800);
          if (this.calm) return;
          this.tweens.add({
            targets: basket,
            angle: 3,
            duration: 1600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.InOut',
          });
        },
      },
      { id: 'cesto-2', x: 850, y: 370, radius: 90, run: () => arrive(sister) },
      {
        id: 'cesto-3',
        x: 420,
        y: 555,
        radius: 100,
        // Desce o rio até a filha do faraó.
        run: () => {
          this.slide(basket, { x: 600, y: 580 }, 1200);
          arrive(daughter);
        },
        wait: 1200,
      },
      {
        id: 'cesto-4',
        x: 150,
        y: 620,
        radius: 95,
        // A mãe vai até ela para cuidar dele.
        run: () => this.slide(mother, { x: 725 }, 1200),
      },
    ]);
  }
}

/** As ovelhas, o monte e o arbusto em chamas. Só o fogo: Deus não é desenhado. */
class BushScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 200, 110);
    cloud(this, 560, -240);
    cloud(this, -220, 200);
    art(this, 780, 640, 'monte', 680, 0.5, 0.9);
    const ground = this.add.graphics();
    hill(ground, -500, 650, 800, 160, 0xd9bd78);
    hill(ground, 160, 650, 700, 190, 0xd9bd78);
    hill(ground, 1440, 650, 800, 180, 0xd9bd78);
    band(ground, 0xe8cf8e, 610);
    for (const [x, y] of [
      [70, 750],
      [960, 740],
      [660, 650],
      [-180, 690],
      [1230, 660],
      [260, 920],
      [800, 1040],
      [430, 1200],
    ])
      art(this, x, y, 'pedra', 80, 0.5, 0.85);

    const fire = art(this, 790, 570, 'chamas', 330, 0.5, 0.9);
    art(this, 790, 590, 'arbusto', 230, 0.5, 0.85);
    if (!this.calm) {
      this.tweens.add({
        targets: fire,
        scaleY: fire.scaleY * 1.1,
        scaleX: fire.scaleX * 0.96,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    }

    const flock = [
      [320, 675, 150],
      [420, 640, 130],
      [300, 750, 140],
    ].map(([x, y, size]) =>
      art(this, x, y, 'ovelha', size, 0.5, 0.94).setFlipX(true),
    );
    const moses = person(this, 110, 700, 'moises', 1.5).setDepth(5);
    // Até o toque, as sandálias são as dos pés dele.
    const sandals = art(this, 110, 702, 'sandalias', 80)
      .setDepth(6)
      .setVisible(false);

    const walk = (
      targets: (Phaser.GameObjects.Image | Phaser.GameObjects.Container)[],
      distance: number,
    ) => {
      for (const target of targets) {
        this.slide(target, { x: target.x + distance }, 1600);
      }
    };

    // Um alvo por vez, na ordem em que o texto conta.
    this.sequence([
      {
        id: 'ovelhas',
        x: 340,
        y: 650,
        radius: 130,
        run: () => {
          walk(flock, 280);
          walk([moses, sandals], 370);
        },
        wait: 1700,
      },
      { id: 'arbusto', x: 790, y: 500, radius: 140, run: () => {} },
      {
        id: 'sandalias',
        x: 480,
        y: 675,
        radius: 85,
        // Saem dos pés e ficam no chão, ao lado dele.
        run: () => {
          (moses.getData('body') as Phaser.GameObjects.Image).setTexture(
            'moisesDescalco',
          );
          this.slide(
            sandals.setVisible(true),
            { x: sandals.x - 120, y: 735 },
            700,
          );
        },
      },
    ]);
  }
}

/**
 * As pragas não são mostradas: só o céu escuro, o rio e as casas. A criança
 * acende a luz nas três do povo de Israel; nada do que é praga se toca.
 */
class DarknessScene extends SceneBase {
  protected readonly serious = true;

  draw(): void {
    sky(this, 0x232038, 0x5a5478);
    const g = this.add.graphics();
    g.fillStyle(0x3f3a55)
      .fillTriangle(330, 420, 470, 230, 610, 420)
      .fillTriangle(540, 420, 630, 300, 720, 420)
      .fillTriangle(-520, 420, -330, 260, -140, 420)
      .fillTriangle(1150, 420, 1300, 290, 1450, 420);
    band(g, 0x4d465f, 410);
    band(g, 0x2f5f8f, 600, 700);
    g.lineStyle(6, 0x6f9fc8, 0.7);
    for (const [x, y] of [
      [130, 630],
      [420, 665],
      [760, 625],
      [-260, 650],
      [1180, 660],
    ])
      g.lineBetween(x, y, x + 70, y);

    const house = (x: number, y: number, size: number, key: ArtName) =>
      art(this, x, y, key, size, 0.5, 0.92);
    house(110, 500, 210, 'casaApagada');
    house(290, 560, 190, 'casaApagada');

    // A do meio primeiro: as da frente ficam por cima dela.
    const homes = [
      [765, 520],
      [600, 590],
      [915, 600],
    ].map(([x, y]) => {
      house(x, y, 180, 'casaApagada');
      return { x, y, light: house(x, y, 180, 'casaAcesa').setAlpha(0) };
    });
    // Qualquer casa vale: o enésimo toque conta a enésima parte.
    let lit = 0;
    for (const { x, y, light } of homes) {
      const spot = this.hotspot(x, y - 76, 82, () => {
        spot.show(false);
        lit += 1;
        this.emit({ type: 'HOTSPOT_TAPPED', id: `luz-${lit}` });
        // Devagar, sem piscar e sem som.
        this.slide(light, { alpha: 1 }, 1500);
      });
    }
  }
}

/**
 * A família dentro de casa: a criança marca a porta e prepara a saída. O
 * cordeiro não aparece, nada escorre nem passa do lado de fora, e o desenho não
 * muda quando o fim é contado.
 */
class PassoverScene extends SceneBase {
  protected readonly serious = true;

  draw(): void {
    const g = this.add.graphics();
    band(g, 0xc99a6b, -BLEED);
    band(g, 0x8a6a48, 610);
    // As tábuas do chão, onde a tela é mais alta que o desenho.
    g.lineStyle(6, 0x7a5c3e);
    for (let y = 800; y < 1600; y += 110) {
      g.lineBetween(-BLEED, y, 1024 + BLEED, y);
    }
    // A janela mostra só a noite.
    g.fillStyle(0x7d4520).fillRoundedRect(108, 110, 190, 170, 16);
    g.fillStyle(0x232a52).fillRect(124, 126, 158, 138);
    g.fillStyle(0xfff5d3)
      .fillCircle(160, 165, 16)
      .fillCircle(225, 150, 4)
      .fillCircle(250, 205, 4)
      .fillCircle(195, 230, 3);
    // A porta vista por dentro; o batente ainda sem marca.
    g.fillStyle(0xe0b77e).fillRect(790, 170, 204, 440);
    g.fillStyle(0x7d4520).fillRect(830, 210, 124, 400);
    g.lineStyle(5, 0x5b3215)
      .lineBetween(871, 210, 871, 610)
      .lineBetween(913, 210, 913, 610);
    const marks = [
      ...[260, 340, 420].flatMap((y) => [
        [798, y, 822, y + 14],
        [962, y + 14, 986, y],
      ]),
      ...[850, 892, 934].map((x) => [x - 10, 196, x + 10, 184]),
    ].map(([x1, y1, x2, y2]) =>
      this.add
        .graphics()
        .lineStyle(16, 0x5a1f1a)
        .lineBetween(x1, y1, x2, y2)
        .setAlpha(0),
    );
    art(this, 470, 190, 'luz', 120);
    // A mesa.
    g.fillStyle(0x7d4520).fillRect(575, 540, 20, 90).fillRect(705, 540, 20, 90);
    g.fillStyle(0x9a6a3a).fillRoundedRect(550, 520, 200, 30, 10);

    person(this, 100, 690, 'mae', 1.3);
    const father = person(this, 260, 700, 'paiDescalco', 1.45);
    person(this, 455, 712, 'filho', 1.3);

    const bread = art(this, 650, 495, 'pao', 140).setDepth(5);
    const sandals = art(this, 640, 695, 'sandalias', 110).setDepth(5);
    const staff = art(this, 480, 420, 'cajado', 170).setDepth(5);

    this.sequence([
      {
        id: 'pascoa-porta',
        x: 892,
        y: 360,
        radius: 105,
        // Um traço depois do outro, devagar.
        run: () =>
          marks.forEach((mark, i) =>
            this.time.delayedCall(i * 200, () =>
              this.slide(mark, { alpha: 1 }, 400),
            ),
          ),
        wait: 1800,
      },
      {
        id: 'pascoa-pao',
        x: 650,
        y: 495,
        radius: 90,
        run: () => {
          if (this.calm) return;
          this.tweens.add({
            targets: bread,
            y: 470,
            duration: 200,
            yoyo: true,
          });
        },
      },
      {
        id: 'pascoa-sandalias',
        x: 640,
        y: 670,
        radius: 90,
        // Vão para os pés do pai, que fica calçado.
        run: () => {
          this.slide(sandals, { x: 260, y: 695 }, 700);
          const shod = () => {
            (father.getData('body') as Phaser.GameObjects.Image).setTexture(
              'pai',
            );
            sandals.setVisible(false);
          };
          if (this.calm) shod();
          else this.time.delayedCall(700, shod);
        },
      },
      {
        id: 'pascoa-cajado',
        x: 480,
        y: 420,
        radius: 90,
        run: () => this.slide(staff, { x: 345, y: 600 }, 700),
      },
    ]);
  }
}

export const SCENES: Record<
  MoisesSceneId,
  new (id: string, story: StoryId, emit: EmitGameEvent) => Phaser.Scene
> = {
  bebe: BabyScene,
  sarca: BushScene,
  farao: CouncilScene,
  pragas: DarknessScene,
  pascoa: PassoverScene,
  saida: DepartureScene,
  mar: SeaScene,
};
