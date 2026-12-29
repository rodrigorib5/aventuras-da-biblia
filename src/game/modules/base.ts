import * as Phaser from 'phaser';
import type { StoryId } from '../../content/episode';
import type { EmitGameEvent, GameCommand } from '../gameEvents';
import { art, hill, loadArt } from './art';

// No quadrado do desenho "mao", de 0 a 1: a ponta do dedo e o meio da mão.
const TIP = { x: 0.23, y: 0.17 };
const PALM = { x: 0.66, y: 0.58 };

export abstract class SceneBase extends Phaser.Scene {
  protected readonly emit: EmitGameEvent;
  protected calm = false;
  private release?: () => void;
  private hand?: Phaser.GameObjects.Image;
  private taps: { visible: boolean; onTap: () => void }[] = [];

  private readonly story: StoryId;

  constructor(id: string, story: StoryId, emit: EmitGameEvent) {
    super(id);
    this.story = story;
    this.emit = emit;
  }

  preload(): void {
    this.release = loadArt(this, this.story);
  }

  create(): void {
    this.release?.();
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
      .setDepth(21);
    const act = () => {
      this.dropHand();
      onTap();
    };
    zone.on('pointerdown', act);
    // A mão fica no primeiro alvo da cena, com o meio dela dentro dele.
    if (this.taps.length === 0) {
      this.showHand(x + radius * 0.3, y + radius * 0.15, Math.min(radius, 130));
    }
    const tap = { visible: true, onTap: act };
    this.taps.push(tap);
    return {
      show: (visible: boolean) => {
        tap.visible = visible;
        ring.setVisible(visible);
        if (zone.input) zone.input.enabled = visible;
      },
    };
  }

  /**
   * Mão que faz o gesto de tocar em (x, y). Não recebe toques: o toque em cima
   * dela chega ao alvo de baixo.
   */
  protected showHand(x: number, y: number, size: number): void {
    const hand = art(this, x, y, 'mao', size, TIP.x, TIP.y).setDepth(1900);
    this.hand = hand;
    // O meio da mão, para o teste do navegador tocar nela.
    this.game.canvas.dataset.hand = JSON.stringify([
      Math.round(x + (PALM.x - TIP.x) * size),
      Math.round(y + (PALM.y - TIP.y) * size),
    ]);
    if (this.calm) return;
    this.tweens.add({
      targets: hand,
      x: x + size * 0.14,
      y: y + size * 0.14,
      duration: 420,
      hold: 250,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  /** Depois do primeiro toque certo, a criança já entendeu. */
  protected dropHand(): void {
    if (!this.hand) return;
    this.tweens.killTweensOf(this.hand);
    this.hand.destroy();
    this.hand = undefined;
    delete this.game.canvas.dataset.hand;
  }

  /** Gramado com morros, árvores e flores, como no design. */
  protected ground(color = 0x7ed15a, hills = 0x9fdd7a): void {
    const g = this.add.graphics();
    hill(g, 180, 640, 900, 300, hills);
    hill(g, 860, 650, 960, 340, hills);
    g.fillStyle(color).fillRect(0, 600, 1024, 168);
    art(this, 70, 600, 'arvore', 210, 0.5, 0.93);
    art(this, 965, 610, 'pinheiro', 190, 0.5, 0.94);
    for (const [x, y] of [
      [210, 640],
      [620, 745],
      [850, 625],
    ])
      art(this, x, y, 'flor', 54, 0.5, 0.96);
  }
}
