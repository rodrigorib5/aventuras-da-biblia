import * as Phaser from 'phaser';
import type { StoryId } from '../../../content/episode';
import type { NoeSceneId } from '../../../content/noe';
import type { EmitGameEvent } from '../../gameEvents';
import { art, ark, band, cloud, dove, person, sky, step } from '../art';
import { SceneBase } from '../base';
import { MapScene } from './map';

class GodSawScene extends SceneBase {
  protected readonly serious = true;

  draw(): void {
    sky(this, 0x7f93b5, 0xd5dcea);
    cloud(this, 220, 140, 0x6b7ea2, 1.4);
    cloud(this, 640, 100, 0x7a8cae, 1.2);
    cloud(this, 900, 200, 0x6b7ea2);
    cloud(this, 420, -230, 0x7a8cae, 1.4);
    cloud(this, -240, 60, 0x6b7ea2, 1.2);
    cloud(this, 1300, 40, 0x7a8cae, 1.3);
    this.ground(0x7fae74, 0x93bd88);
    for (const [x, y] of [
      [640, 610],
      [770, 640],
      [885, 606],
    ])
      art(this, x, y, 'casa', 150, 0.5, 0.9);
    const noah = person(this, 330, 700, 'noe', 1.7);

    const arrive = () => {
      step(noah, 0, false);
      // Para o teste do navegador ver onde ele parou.
      this.game.canvas.dataset.noah = JSON.stringify([noah.x, noah.y]);
    };
    // Três toques sem fala levam Noé pelo campo, longe das casas.
    this.sequence(
      [
        [500, 665],
        [150, 665],
        [370, 645],
      ].map(([x, y], i) => ({
        id: `toque-${i + 1}`,
        x,
        y,
        radius: 80,
        wait: 900,
        run: () => {
          if (this.calm) {
            noah.setPosition(x, y);
            arrive();
            return;
          }
          this.tweens.add({
            targets: noah,
            x,
            y,
            duration: 900,
            onUpdate: () => step(noah, this.time.now, true),
            onComplete: arrive,
          });
        },
      })),
    );
  }
}

class ArkScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xdff3ff);
    cloud(this, 170, 110);
    cloud(this, 760, -220);
    cloud(this, 1290, 90);
    this.ground();
    const boat = ark(this, 540, 505);
    // Andaimes: a arca ainda está em construção.
    const g = this.add.graphics().lineStyle(12, 0x8a5a33);
    for (const x of [265, 815]) g.lineBetween(x, 260, x, 540);
    g.lineBetween(250, 340, 340, 340).lineBetween(740, 340, 830, 340);
    person(this, 935, 560, 'noe');

    const items = [
      { id: 'madeira', key: 'madeira' as const, x: 150 },
      { id: 'betume', key: 'betume' as const, x: 512 },
      { id: 'comida', key: 'comida' as const, x: 874 },
    ];
    items.forEach((item, index) => {
      const image = art(this, item.x, 655, item.key, 180);
      const spot = this.hotspot(item.x, 660, 105, () => {
        spot.show(false);
        this.emit({ type: 'HOTSPOT_TAPPED', id: item.id });
        // O objeto vai até a arca.
        this.tweens.add({
          targets: image,
          x: boat.x - 140 + index * 140,
          y: 440,
          displayWidth: 110,
          displayHeight: 110,
          duration: 900,
          ease: 'Sine.InOut',
        });
      });
    });
  }
}

class FloodScene extends SceneBase {
  protected readonly serious = true;

  draw(): void {
    sky(this, 0x5f7396, 0x9db0cc);
    cloud(this, 180, 100, 0x46587c, 1.6);
    cloud(this, 540, 80, 0x4f6186, 1.5);
    cloud(this, 870, 120, 0x46587c, 1.5);
    cloud(this, 340, -200, 0x4f6186, 1.6);
    cloud(this, 830, -330, 0x46587c, 1.4);
    cloud(this, -250, 130, 0x4f6186, 1.5);
    cloud(this, 1280, 90, 0x46587c, 1.5);
    const boat = ark(this, 512, 530);
    const water = this.add.graphics();
    band(water, 0x22609f, 500);
    // As ondas, de um lado ao outro da tela.
    for (let x = -12 * 128; x <= 20 * 128; x += 128) {
      water.fillCircle(x, 530, 52);
    }
    band(water, 0x1b5088, 610);
    // Um desenho só: as gotas caem todas juntas.
    const rain = this.add.graphics().lineStyle(4, 0xcfe6f2, 0.7);
    for (let i = 0; i < 360; i++) {
      const x = ((i * 137) % 2224) - 600;
      const y = ((i * 89) % 1400) - 900;
      rain.lineBetween(x + 2.7, y - 12.7, x - 2.7, y + 12.7);
    }

    // Três toques sem fala acendem as janelas e a vigia: a luz entra no barco
    // e balança com ele. A chuva e a água não são alvo.
    this.sequence(
      [
        [-57, -249],
        [57, -249],
        [0, -114],
      ].map(([x, y], i) => ({
        id: `toque-${i + 1}`,
        x: boat.x + x,
        y: boat.y + y,
        radius: 78,
        wait: 500,
        run: () => {
          const light = this.add.graphics().fillStyle(0xffd43b);
          if (i < 2) light.fillRoundedRect(x - 30, y - 32, 60, 65, 27);
          else light.fillCircle(x, y, 34);
          boat.add(light.setAlpha(0));
          this.slide(light, { alpha: 1 }, 1200);
        },
      })),
    );
    if (this.calm) return;
    this.tweens.add({
      targets: boat,
      y: 548,
      angle: 1.5,
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    this.tweens.add({
      targets: rain,
      y: 160,
      alpha: 0,
      duration: 900,
      repeat: -1,
    });
  }
}

class DoveScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xeaf8ff);
    cloud(this, 860, 120);
    cloud(this, 420, -240);
    cloud(this, -230, 190);
    art(this, 90, 110, 'sol', 150);
    const g = this.add.graphics();
    g.fillStyle(0x7f78a0).fillTriangle(40, 660, 380, 390, 720, 660);
    g.fillStyle(0x928cb0).fillTriangle(320, 670, 690, 420, 1040, 670);
    g.fillStyle(0x7f78a0).fillTriangle(-640, 670, -260, 440, 120, 670);
    g.fillStyle(0x928cb0).fillTriangle(900, 670, 1260, 450, 1660, 670);
    ark(this, 460, 520);
    const water = this.add.graphics();
    band(water, 0x2b86d9, 630);
    for (let x = -12 * 128; x <= 20 * 128; x += 128) {
      water.fillCircle(x, 660, 50);
    }
    water.lineStyle(8, 0xc9ecff, 0.7);
    for (const [x, y] of [
      [120, 850],
      [700, 930],
      [380, 1080],
      [-240, 760],
      [1210, 780],
    ])
      water.lineBetween(x, y, x + 90, y);

    const home = { x: 460, y: 292 };
    const bird = dove(this, home.x, home.y);
    let step = 0;
    let busy = false;
    const spot = this.hotspot(home.x, home.y, 110, () => {
      if (busy || step >= 3) return;
      busy = true;
      step += 1;
      spot.show(false);
      bird.carry(false);
      this.emit({ type: 'HOTSPOT_TAPPED', id: `pomba-${step}` });
      const last = step === 3;
      this.tweens.add({
        targets: bird.body,
        // Na última vez ela vai embora: sai da tela, por mais larga que seja.
        x: last ? this.view.right + 100 : 850,
        y: last ? 40 : 170,
        duration: 1600,
        ease: 'Sine.InOut',
        onComplete: () => {
          if (last) return;
          bird.carry(step === 2);
          this.tweens.add({
            targets: bird.body,
            ...home,
            delay: 400,
            duration: 1600,
            ease: 'Sine.InOut',
            onComplete: () => {
              busy = false;
              spot.show(true);
            },
          });
        },
      });
    });
  }
}

class CovenantScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xfff4df);
    const bow = art(
      this,
      512,
      650,
      'arcoirisSemNuvens',
      1300,
      0.5,
      0.76,
    ).setAlpha(0);
    cloud(this, 110, 330);
    cloud(this, 910, 320);
    cloud(this, 270, -250);
    cloud(this, 820, -170);
    this.ground();
    ark(this, 850, 590).setScale(0.45);
    const g = this.add.graphics();
    for (const [x, y] of [
      [470, 660],
      [530, 660],
      [590, 660],
      [500, 622],
      [560, 622],
    ]) {
      g.fillStyle(0x8d8aa3).fillRoundedRect(x - 32, y - 20, 64, 42, 16);
      g.fillStyle(0xc4c2d4).fillRoundedRect(x - 20, y - 14, 30, 8, 4);
    }
    g.fillStyle(0xf76707).fillTriangle(505, 600, 530, 535, 558, 600);
    g.fillStyle(0xffc928).fillTriangle(518, 600, 532, 563, 546, 600);
    person(this, 370, 710, 'noe', 1.1);
    person(this, 265, 718, 'esposa');
    (['sem', 'cam', 'jafe'] as const).forEach((son, i) => {
      person(this, 665 + i * 100, 722, son, 0.9);
      person(this, 55 + i * 70, 735, `esposa-${son}`, 0.8);
    });

    const spot = this.hotspot(512, 250, 170, () => {
      spot.show(false);
      this.emit({ type: 'HOTSPOT_TAPPED', id: 'arco' });
      this.tweens.add({ targets: bow, alpha: 1, duration: 2000 });
    });
  }
}

export const SCENES: Record<
  NoeSceneId,
  new (id: string, story: StoryId, emit: EmitGameEvent) => Phaser.Scene
> = {
  'deus-viu': GodSawScene,
  arca: ArkScene,
  entrada: MapScene,
  diluvio: FloodScene,
  pomba: DoveScene,
  alianca: CovenantScene,
};
