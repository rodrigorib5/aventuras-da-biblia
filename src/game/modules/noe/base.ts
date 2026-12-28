import * as Phaser from 'phaser';
import type { NoeSceneId } from '../../../content/noe';
import type { EmitGameEvent, GameCommand } from '../../gameEvents';
import { hill } from './art';

export abstract class NoeBase extends Phaser.Scene {
  protected readonly emit: EmitGameEvent;
  protected calm = false;
  private taps: { visible: boolean; onTap: () => void }[] = [];

  constructor(id: NoeSceneId, emit: EmitGameEvent) {
    super(id);
    this.emit = emit;
  }

  create(): void {
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.taps = [];
    this.draw();
    // O botão "Ajudar" do app faz o toque por quem usa o teclado.
    this.game.events.on('command', (command: GameCommand) => {
      if (command.type === 'TAP_NEXT') {
        this.taps.find((tap) => tap.visible)?.onTap();
      }
    });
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
    const tap = { visible: true, onTap };
    this.taps.push(tap);
    return {
      show: (visible: boolean) => {
        tap.visible = visible;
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
