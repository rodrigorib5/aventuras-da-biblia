import * as Phaser from 'phaser';
import type { StoryId } from '../../content/episode';
import type { EmitGameEvent, GameCommand } from '../gameEvents';
import { SCENE_HEIGHT, SCENE_WIDTH, type View } from '../view';
import { art, band, hill, loadArt } from './art';

// No quadrado do desenho "mao", de 0 a 1: a ponta do dedo e o meio da mão.
const TIP = { x: 0.23, y: 0.17 };
const PALM = { x: 0.66, y: 0.58 };
// Os desenhos soltos, que balançam quando a criança toca neles.
const TOYS = [
  'arvore',
  'pinheiro',
  'palmeira',
  'flor',
  'pedra',
  'ovelha',
  'sol',
];

export abstract class SceneBase extends Phaser.Scene {
  protected readonly emit: EmitGameEvent;
  protected calm = false;
  /** Partes sobre o juízo: fora dos alvos, o desenho não responde. */
  protected readonly serious: boolean = false;
  /** A altura do anel dos alvos; acima das pessoas quando o alvo é o povo. */
  protected readonly ringDepth: number = 20;
  /** Cena que se ouve: cada alvo só aparece quando o app manda 'RELEASE'. */
  protected readonly waitsForVoice: boolean = false;
  /** O que o próximo 'RELEASE' mostra. */
  private awaited?: () => void;
  /** Área de andar: tocar nela conta como tocar no desenho. */
  protected floor?: Phaser.GameObjects.Zone;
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

  /** O que a tela mostra, em unidades da cena: vai além de 1024 x 768. */
  protected get view(): Pick<View, 'left' | 'top' | 'right' | 'bottom'> {
    return (
      (this.registry.get('view') as View | undefined) ?? {
        left: 0,
        top: 0,
        right: SCENE_WIDTH,
        bottom: SCENE_HEIGHT,
      }
    );
  }

  /** Põe a câmera no enquadramento que o adaptador mediu. */
  private frame(): void {
    const view = this.registry.get('view') as View | undefined;
    if (!view) return;
    this.cameras.main
      .setSize(view.width, view.height)
      .setZoom(view.zoom)
      .centerOn(view.centerX, view.centerY);
  }

  create(): void {
    this.release?.();
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.taps = [];
    this.frame();
    this.registry.events.on('changedata-view', this.frame, this);
    this.draw();
    if (!this.serious) this.input.on('pointerdown', this.reply, this);
    // O botão "Ajudar" do app faz o toque por quem usa o teclado.
    this.game.events.on('command', (command: GameCommand) => {
      if (command.type === 'TAP_NEXT') {
        this.taps.find((tap) => tap.visible)?.onTap();
      }
      if (command.type === 'RELEASE') {
        const show = this.awaited;
        this.awaited = undefined;
        show?.();
      }
    });
    this.emit({ type: 'SCENE_READY' });
  }

  protected abstract draw(): void;

  /**
   * Um alvo por vez, na ordem da história: avisa o app com `id` e chama `run`.
   * `wait` é quanto esperar (ms) antes de mostrar o próximo alvo.
   */
  protected sequence(
    steps: {
      id: string;
      x: number;
      y: number;
      radius: number;
      run: () => void;
      wait?: number;
      /** Ver `hotspot`. */
      ringAfter?: number;
    }[],
  ): void {
    const spots = steps.map((step, i) => {
      const { id, x, y, radius, run, wait = 800, ringAfter } = step;
      const tap = () => {
        spots[i].show(false);
        const next = spots[i + 1];
        // Guardado antes de avisar o app: a soltura só vem depois.
        if (this.waitsForVoice && next) this.awaited = () => next.show(true);
        this.emit({ type: 'HOTSPOT_TAPPED', id });
        run();
        if (next && !this.waitsForVoice) {
          this.time.delayedCall(wait, () => next.show(true));
        }
      };
      return this.hotspot(x, y, radius, tap, ringAfter);
    });
    spots.slice(1).forEach((spot) => spot.show(false));
    if (!this.waitsForVoice) return;
    // Nem o primeiro alvo, nem a mão: a história começa a ser ouvida.
    const [{ x, y, radius }] = steps;
    spots[0].show(false);
    this.dropHand();
    this.awaited = () => {
      spots[0].show(true);
      this.handOn(x, y, radius);
    };
  }

  /** Leva até `to`; com "reduzir movimento", muda de uma vez. */
  protected slide(
    targets: object | object[],
    to: object,
    duration: number,
  ): void {
    if (this.calm) {
      for (const target of [targets].flat()) Object.assign(target, to);
    } else this.tweens.add({ targets, ...to, duration });
  }

  /**
   * Fora dos alvos, o desenho responde: um círculo se abre no ponto tocado e o
   * que estiver solto ali balança. Não avisa o app nem mexe na mão ou na voz.
   */
  private reply(
    { worldX: x, worldY: y }: Phaser.Input.Pointer,
    over: Phaser.GameObjects.GameObject[],
  ): void {
    // Nos alvos, quem responde é o alvo.
    if (over.some((item) => item !== this.floor)) return;
    const circle = this.add
      .circle(x, y, 30)
      .setStrokeStyle(8, 0xffffff)
      .setDepth(1800);
    // Com "reduzir movimento", o círculo fica parado e só some.
    if (!this.calm) this.slide(circle, { scale: 2.2, alpha: 0 }, 600);
    this.time.delayedCall(600, () => circle.destroy());
    // O de cima, se estiver parado.
    const toy = this.children.list.findLast(
      (child): child is Phaser.GameObjects.Image =>
        child instanceof Phaser.GameObjects.Image &&
        TOYS.includes(child.texture.key) &&
        !this.tweens.isTweening(child) &&
        child.getBounds().contains(x, y),
    );
    this.game.canvas.dataset.reply = toy?.texture.key ?? 'toque';
    if (toy && !this.calm) {
      this.tweens.add({ targets: toy, angle: 9, duration: 160, yoyo: true });
    }
  }

  /**
   * Alvo redondo e grande, com um anel que chama atenção. Com `ringAfter`, o
   * alvo responde desde o começo (também a "Ajudar"), mas o anel só aparece
   * depois desse tempo (ms): antes disso, achar é procurar.
   */
  protected hotspot(
    x: number,
    y: number,
    radius: number,
    onTap: () => void,
    ringAfter = 0,
  ) {
    const ring = this.add
      .circle(x, y, radius)
      .setStrokeStyle(10, 0xffffff)
      .setDepth(this.ringDepth);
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
      .setDepth(this.ringDepth + 1);
    const act = () => {
      this.dropHand();
      onTap();
    };
    zone.on('pointerdown', act);
    // A mão fica no primeiro alvo da cena, com o meio dela dentro dele.
    if (this.taps.length === 0) this.handOn(x, y, radius);
    const tap = { visible: true, onTap: act };
    this.taps.push(tap);
    let waiting: Phaser.Time.TimerEvent | undefined;
    const show = (visible: boolean) => {
      // Um alvo escondido e mostrado de novo começa a espera do zero.
      waiting?.remove();
      tap.visible = visible;
      ring.setVisible(visible && !ringAfter);
      if (zone.input) zone.input.enabled = visible;
      if (visible && ringAfter) {
        waiting = this.time.delayedCall(ringAfter, () => ring.setVisible(true));
      }
    };
    if (ringAfter) show(true);
    return { show };
  }

  /** A mão sobre um alvo redondo. */
  private handOn(x: number, y: number, radius: number): void {
    this.showHand(x + radius * 0.3, y + radius * 0.15, Math.min(radius, 130));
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
    hill(g, -520, 650, 900, 280, hills);
    hill(g, 180, 640, 900, 300, hills);
    hill(g, 860, 650, 960, 340, hills);
    hill(g, 1580, 650, 900, 300, hills);
    band(g, color, 600);
    art(this, 70, 600, 'arvore', 210, 0.5, 0.93);
    art(this, 965, 610, 'pinheiro', 190, 0.5, 0.94);
    // Os de fora do quadro só aparecem onde a tela é mais larga ou mais alta.
    art(this, -260, 610, 'pinheiro', 180, 0.5, 0.94);
    art(this, 1270, 600, 'arvore', 200, 0.5, 0.93);
    for (const [x, y] of [
      [210, 640],
      [620, 745],
      [850, 625],
      [-130, 700],
      [1180, 720],
      [140, 900],
      [800, 880],
      [470, 1040],
      [950, 1180],
      [260, 1250],
    ])
      art(this, x, y, 'flor', 54, 0.5, 0.96);
  }
}
