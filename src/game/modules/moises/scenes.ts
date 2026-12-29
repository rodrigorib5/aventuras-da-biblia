/**
 * Cenas de "Moisés e o êxodo". Deus nunca é desenhado, e nada mostra morte nem
 * a ordem do faraó.
 */
import * as Phaser from 'phaser';
import type { MoisesSceneId } from '../../../content/moises';
import type { StoryId } from '../../../content/episode';
import type { EmitGameEvent } from '../../gameEvents';
import { art, cloud, hill, person, sky } from '../art';
import { SceneBase } from '../base';
import { CouncilScene } from './council';

/** O rio calmo, com o cesto entre os juncos. */
class BabyScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xfdf1d6);
    cloud(this, 190, 100);
    art(this, 930, 90, 'sol', 130);
    art(this, 690, 350, 'piramide', 260, 0.5, 0.86);
    art(this, 850, 355, 'piramide', 170, 0.5, 0.86);
    // A outra margem, o rio e a margem de cá.
    const land = this.add.graphics();
    land.fillStyle(0xe8cf8e).fillRect(0, 340, 1024, 90);
    hill(land, 150, 370, 520, 80, 0xd9bd78);
    art(this, 90, 390, 'palmeira', 270, 0.5, 0.94);
    art(this, 955, 400, 'palmeira', 220, 0.5, 0.94);
    const river = this.add.graphics();
    river.fillStyle(0x3d9bd9).fillRect(0, 420, 1024, 250);
    river.lineStyle(7, 0xc9ecff, 0.8);
    for (const [x, y] of [
      [120, 470],
      [620, 450],
      [850, 540],
      [300, 610],
      [680, 625],
    ])
      river.lineBetween(x, y, x + 70, y);
    const bank = this.add.graphics();
    bank.fillStyle(0x7ed15a).fillRect(0, 655, 1024, 113);
    for (const [x, y, size] of [
      [330, 530, 190],
      [700, 525, 170],
    ])
      art(this, x, y, 'juncos', size, 0.5, 0.96);

    const basket = art(this, 410, 560, 'cestoBebe', 210).setDepth(5);
    art(this, 300, 660, 'juncos', 150, 0.5, 0.96).setDepth(6);
    if (!this.calm) {
      this.tweens.add({
        targets: basket,
        angle: 3,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    }

    const arrive = (who: Phaser.GameObjects.Container) => {
      who.setVisible(true);
      if (this.calm) return;
      who.setAlpha(0);
      this.tweens.add({ targets: who, alpha: 1, duration: 700 });
    };
    const mother = person(this, 150, 735, 'joquebede', 1.25).setVisible(false);
    const sister = person(this, 900, 420, 'miria', 1.1).setVisible(false);
    const daughter = person(this, 850, 735, 'filhaFarao', 1.35).setVisible(
      false,
    );

    let step = 0;
    const spot = this.hotspot(470, 560, 125, () => {
      if (step >= 4) return;
      step += 1;
      spot.show(false);
      this.emit({ type: 'HOTSPOT_TAPPED', id: `cesto-${step}` });
      if (step === 1) arrive(mother);
      if (step === 2) arrive(sister);
      if (step === 3) arrive(daughter);
      // A mãe volta para cuidar dele, junto da filha do faraó.
      if (step === 4) {
        if (this.calm) mother.x = 690;
        else {
          this.tweens.add({ targets: mother, x: 690, duration: 800 });
        }
      }
      // A cada toque, o cesto desce um pouco o rio.
      const x = 410 + step * 30;
      if (this.calm) basket.x = x;
      else this.tweens.add({ targets: basket, x, duration: 800 });
      if (step < 4) this.time.delayedCall(800, () => spot.show(true));
    });
  }
}

/** As ovelhas, o monte e o arbusto em chamas. Só o fogo: Deus não é desenhado. */
class BushScene extends SceneBase {
  draw(): void {
    sky(this, 0x9bdcff, 0xfff0d6);
    cloud(this, 200, 110);
    art(this, 780, 640, 'monte', 680, 0.5, 0.9);
    const ground = this.add.graphics();
    hill(ground, 160, 650, 700, 190, 0xd9bd78);
    ground.fillStyle(0xe8cf8e).fillRect(0, 610, 1024, 158);
    for (const [x, y] of [
      [70, 750],
      [960, 740],
      [660, 650],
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
    const sandals = art(this, 110, 702, 'sandalias', 80).setDepth(6);

    /** Anda para a direita; com "reduzir movimento", só muda de lugar. */
    const walk = (
      targets: (Phaser.GameObjects.Image | Phaser.GameObjects.Container)[],
      distance: number,
    ) => {
      for (const target of targets) {
        if (this.calm) target.x += distance;
        else {
          this.tweens.add({
            targets: target,
            x: target.x + distance,
            duration: 1600,
            ease: 'Sine.InOut',
          });
        }
      }
    };

    // Um alvo por vez, na ordem em que o texto conta.
    let step = 0;
    const steps = [
      { id: 'ovelhas', x: 340, y: 650, radius: 130, wait: 1700 },
      { id: 'arbusto', x: 790, y: 500, radius: 140, wait: 800 },
      { id: 'sandalias', x: 480, y: 700, radius: 85, wait: 0 },
    ];
    const spots = steps.map(({ id, x, y, radius, wait }, i) =>
      this.hotspot(x, y, radius, () => {
        if (step !== i) return;
        step += 1;
        spots[i].show(false);
        this.emit({ type: 'HOTSPOT_TAPPED', id });
        if (id === 'ovelhas') {
          walk(flock, 280);
          walk([moses, sandals], 370);
        }
        // As sandálias saem dos pés e ficam no chão, ao lado dele.
        if (id === 'sandalias') {
          const beside = { x: sandals.x + 130, y: 735 };
          if (this.calm) sandals.setPosition(beside.x, beside.y);
          else this.tweens.add({ targets: sandals, ...beside, duration: 700 });
        }
        // Espera o passo anterior ser visto antes de mostrar o próximo alvo.
        const next = spots[i + 1];
        if (next) this.time.delayedCall(wait, () => next.show(true));
      }),
    );
    spots[1].show(false);
    spots[2].show(false);
  }
}

export const SCENES: Record<
  MoisesSceneId,
  new (id: string, story: StoryId, emit: EmitGameEvent) => Phaser.Scene
> = {
  bebe: BabyScene,
  sarca: BushScene,
  farao: CouncilScene,
};
