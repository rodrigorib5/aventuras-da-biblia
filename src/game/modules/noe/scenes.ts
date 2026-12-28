import * as Phaser from 'phaser';
import type { NoeSceneId } from '../../../content/noe';
import type { EmitGameEvent } from '../../gameEvents';
import { INK, NOAH, animal, ark, cloud, dove, hill, person, sky } from './art';

abstract class NoeBase extends Phaser.Scene {
  protected readonly emit: EmitGameEvent;
  protected calm = false;

  constructor(id: NoeSceneId, emit: EmitGameEvent) {
    super(id);
    this.emit = emit;
  }

  create(): void {
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.draw();
    this.emit({ type: 'SCENE_READY' });
  }

  protected abstract draw(): void;

  /** Tempo de animação; quase instantâneo com "reduzir movimento". */
  protected ms(value: number): number {
    return this.calm ? 1 : value;
  }

  /** Alvo redondo e grande, com um anel que chama atenção. */
  protected hotspot(x: number, y: number, radius: number, onTap: () => void) {
    const ring = this.add
      .circle(x, y, radius)
      .setStrokeStyle(10, 0xffffff)
      .setDepth(20);
    if (!this.calm) {
      this.tweens.add({
        targets: ring,
        scale: 1.08,
        alpha: 0.5,
        duration: 700,
        yoyo: true,
        repeat: -1,
      });
    }
    const zone = this.add
      .zone(x, y, radius * 2, radius * 2)
      .setInteractive({
        hitArea: new Phaser.Geom.Circle(radius, radius, radius),
        hitAreaCallback: Phaser.Geom.Circle.Contains,
        useHandCursor: true,
      })
      .setDepth(21)
      .on('pointerdown', onTap);
    return {
      show: (visible: boolean) => {
        ring.setVisible(visible);
        if (zone.input) zone.input.enabled = visible;
      },
    };
  }

  protected ground(color = 0x70b77e): void {
    const g = this.add.graphics();
    hill(g, 180, 640, 900, 300, 0x8cc795);
    hill(g, 860, 650, 960, 340, 0x8cc795);
    g.fillStyle(color).fillRect(0, 610, 1024, 158);
  }
}

class GodSawScene extends NoeBase {
  draw(): void {
    sky(this, 0x8b9bab, 0xd9d5cc);
    cloud(this, 220, 140, 0x6f7d8c, 1.4);
    cloud(this, 640, 100, 0x7e8b99, 1.2);
    cloud(this, 900, 200, 0x6f7d8c);
    this.ground(0x86a878);
    const g = this.add.graphics();
    for (const [x, y] of [
      [660, 500],
      [760, 530],
      [870, 505],
    ]) {
      g.fillStyle(0xb9a58c).fillRect(x, y, 80, 60);
      g.fillStyle(0x7d6a57).fillTriangle(x - 10, y, x + 40, y - 45, x + 90, y);
    }
    person(this, 300, 690, { ...NOAH, serious: true }, 1.7);
  }
}

class ArkScene extends NoeBase {
  draw(): void {
    sky(this, 0x79c7e8, 0xdff1f8);
    cloud(this, 170, 110);
    this.ground();
    const boat = ark(this, 540, 500);
    // Andaimes: a arca ainda está em construção.
    const g = this.add.graphics().lineStyle(10, 0x8a5a33);
    for (const x of [255, 825]) g.lineBetween(x, 300, x, 540);
    g.lineBetween(240, 360, 330, 360).lineBetween(750, 360, 840, 360);
    person(this, 930, 560, NOAH);

    const wood = this.add.graphics({ x: 150, y: 660 }).lineStyle(5, INK);
    for (const [x, y] of [
      [-85, 10],
      [0, 10],
      [-42, -34],
    ]) {
      wood
        .fillStyle(0xc18a52)
        .fillRoundedRect(x, y, 90, 40, 18)
        .strokeRoundedRect(x, y, 90, 40, 18);
    }
    const pitch = this.add.graphics({ x: 512, y: 660 }).lineStyle(6, INK);
    pitch
      .fillStyle(0x8c6a58)
      .fillEllipse(0, 14, 120, 90)
      .strokeEllipse(0, 14, 120, 90);
    pitch
      .fillStyle(0x221a16)
      .fillEllipse(0, -26, 88, 30)
      .strokeEllipse(0, -26, 88, 30);
    const food = this.add.graphics({ x: 874, y: 665 }).lineStyle(6, INK);
    for (const [x, c] of [
      [-35, 0xd8543f],
      [5, 0xf6cf65],
      [40, 0x8e4a86],
      [-10, 0x5f8f3e],
    ]) {
      food.fillStyle(c).fillCircle(x, -18, 27);
    }
    food
      .fillStyle(0xd9a860)
      .fillRoundedRect(-70, -10, 140, 60, 20)
      .strokeRoundedRect(-70, -10, 140, 60, 20);

    const items = [
      { id: 'madeira', art: wood, x: 150, y: 655 },
      { id: 'betume', art: pitch, x: 512, y: 660 },
      { id: 'comida', art: food, x: 874, y: 660 },
    ];
    items.forEach((item, index) => {
      const spot = this.hotspot(item.x, item.y, 105, () => {
        spot.show(false);
        this.emit({ type: 'HOTSPOT_TAPPED', id: item.id });
        // O objeto vai até a arca.
        this.tweens.add({
          targets: item.art,
          x: boat.x - 140 + index * 140,
          y: 440,
          scale: 0.6,
          duration: this.ms(900),
          ease: 'Sine.InOut',
        });
      });
    });
  }
}

class EnterScene extends NoeBase {
  draw(): void {
    sky(this, 0x9fc6d8, 0xe8e6da);
    cloud(this, 180, 110, 0xb8c2cc, 1.2);
    cloud(this, 860, 130, 0xb8c2cc);
    this.ground();
    ark(this, 620, 560, true);
    const ramp = this.add.graphics().fillStyle(0x8a5a33);
    ramp
      .fillTriangle(460, 640, 575, 560, 665, 560)
      .fillTriangle(460, 640, 665, 560, 600, 640);
    const door = this.add
      .rectangle(620, 492, 110, 135, 0x8a5a33)
      .setStrokeStyle(7, INK)
      .setVisible(false);

    const colors = [0xef927c, 0x244c67, 0x70b77e, 0xf6cf65, 0x8e6bb0, 0x4f9a94];
    const family = [
      person(this, 70, 750, NOAH, 0.9),
      person(this, 150, 750, { robe: 0xa25d7a, long: true }, 0.88),
      ...colors.map((robe, i) =>
        person(
          this,
          235 + i * 80,
          752,
          { robe, long: i % 2 === 1, beard: i % 2 === 0 },
          0.8,
        ),
      ),
    ];
    const animals = (['elefante', 'girafa', 'ovelha', 'leao'] as const).flatMap(
      (kind, i) =>
        [0, 1].map((pair) =>
          animal(this, 60 + i * 95 + pair * 30, 560 + pair * 55, kind, 0.85),
        ),
    );
    // Os animais vão até a arca sozinhos; a criança só observa.
    const walkers = [...animals, ...family];
    // A porta só se fecha depois que o último entrou.
    walkers.forEach((walker, i) => {
      this.tweens.add({
        targets: walker,
        x: 620,
        y: 555,
        scale: 0.3,
        alpha: 0,
        delay: 3500 + i * 450,
        duration: this.ms(1800),
        onComplete: () => {
          if (i === walkers.length - 1) door.setVisible(true);
        },
      });
    });
  }
}

class FloodScene extends NoeBase {
  draw(): void {
    sky(this, 0x4d6478, 0x93a9b8);
    cloud(this, 180, 100, 0x3f5266, 1.6);
    cloud(this, 540, 80, 0x485c70, 1.5);
    cloud(this, 870, 120, 0x3f5266, 1.5);
    const boat = ark(this, 512, 530);
    const water = this.add.graphics();
    water.fillStyle(0x2f6486).fillRect(0, 500, 1024, 268);
    for (let x = 0; x <= 1024; x += 128) water.fillCircle(x, 530, 52);
    water.fillStyle(0x2a5a7a).fillRect(0, 610, 1024, 158);
    const drops = Array.from({ length: 60 }, (_, i) =>
      this.add
        .rectangle((i * 137) % 1024, (i * 89) % 500, 4, 26, 0xcfe6f2, 0.7)
        .setAngle(12),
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
    drops.forEach((drop) => {
      this.tweens.add({
        targets: drop,
        y: drop.y + 160,
        alpha: 0,
        duration: 900,
        repeat: -1,
      });
    });
  }
}

class DoveScene extends NoeBase {
  draw(): void {
    sky(this, 0x8fd0ec, 0xeaf6f2);
    cloud(this, 860, 120);
    const g = this.add.graphics();
    g.fillStyle(0x8b8478).fillTriangle(60, 650, 380, 390, 700, 650);
    g.fillStyle(0x9b9488).fillTriangle(330, 660, 690, 420, 1020, 660);
    ark(this, 460, 520);
    g.fillStyle(0x2f6486);
    const water = this.add
      .graphics()
      .fillStyle(0x3d7fa6)
      .fillRect(0, 630, 1024, 138);
    for (let x = 0; x <= 1024; x += 128) water.fillCircle(x, 660, 50);

    const home = { x: 460, y: 292 };
    const bird = dove(this, home.x, home.y);
    let step = 0;
    let busy = false;
    const spot = this.hotspot(home.x, home.y, 110, () => {
      if (busy || step >= 3) return;
      busy = true;
      step += 1;
      spot.show(false);
      bird.leaf.setVisible(false);
      this.emit({ type: 'HOTSPOT_TAPPED', id: `pomba-${step}` });
      const last = step === 3;
      this.tweens.add({
        targets: bird.body,
        x: last ? 1120 : 850,
        y: last ? 40 : 170,
        duration: this.ms(1600),
        ease: 'Sine.InOut',
        onComplete: () => {
          if (last) return;
          bird.leaf.setVisible(step === 2);
          this.tweens.add({
            targets: bird.body,
            ...home,
            delay: this.ms(400),
            duration: this.ms(1600),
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

class CovenantScene extends NoeBase {
  draw(): void {
    sky(this, 0x8fd0ec, 0xfff4df);
    const bow = this.add.graphics().setAlpha(0);
    const colors = [
      0xd8543f, 0xee8a3c, 0xf6cf65, 0x70b77e, 0x4aa3d8, 0x3f5fa8, 0x7d55a0,
    ];
    colors.forEach((color, i) => {
      bow.lineStyle(27, color).beginPath();
      bow.arc(512, 620, 500 - i * 26, Math.PI, 2 * Math.PI).strokePath();
    });
    cloud(this, 110, 300);
    cloud(this, 910, 290);
    this.ground();
    ark(this, 850, 590).setScale(0.45);
    const g = this.add.graphics().lineStyle(5, INK);
    for (const [x, y] of [
      [470, 660],
      [530, 660],
      [590, 660],
      [500, 622],
      [560, 622],
    ]) {
      g.fillStyle(0xa9a29a)
        .fillRoundedRect(x - 32, y - 20, 64, 42, 14)
        .strokeRoundedRect(x - 32, y - 20, 64, 42, 14);
    }
    g.fillStyle(0xef927c).fillTriangle(505, 600, 530, 535, 558, 600);
    g.fillStyle(0xf6cf65).fillTriangle(518, 600, 532, 563, 546, 600);
    person(this, 370, 700, NOAH, 1.1);
    person(this, 270, 710, { robe: 0xa25d7a, long: true });
    [0xef927c, 0x244c67, 0x4f9a94].forEach((robe, i) => {
      person(this, 660 + i * 80, 715, { robe, beard: true }, 0.9);
      person(
        this,
        40 + i * 75,
        720,
        { robe: [0x70b77e, 0xf6cf65, 0x8e6bb0][i], long: true },
        0.85,
      );
    });

    const spot = this.hotspot(512, 250, 170, () => {
      spot.show(false);
      this.emit({ type: 'HOTSPOT_TAPPED', id: 'arco' });
      this.tweens.add({ targets: bow, alpha: 1, duration: this.ms(2000) });
    });
  }
}

export const SCENES: Record<
  NoeSceneId,
  new (id: NoeSceneId, emit: EmitGameEvent) => Phaser.Scene
> = {
  'deus-viu': GodSawScene,
  arca: ArkScene,
  entrada: EnterScene,
  diluvio: FloodScene,
  pomba: DoveScene,
  alianca: CovenantScene,
};
