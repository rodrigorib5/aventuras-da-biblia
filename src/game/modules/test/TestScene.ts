import * as Phaser from 'phaser';
import type { EmitGameEvent } from '../../gameEvents';

/** Cena de teste: uma estrela que conta os toques. */
export class TestScene extends Phaser.Scene {
  private readonly emit: EmitGameEvent;
  private total = 0;

  constructor(emit: EmitGameEvent) {
    super('test');
    this.emit = emit;
  }

  create(): void {
    const { centerX, centerY } = this.cameras.main;

    this.add
      .star(centerX, centerY, 5, 90, 190, 0xf6cf65)
      // Sem hitArea, valeria o quadrado em volta da estrela, com os cantos vazios.
      // O círculo usa o raio externo (190), em coordenadas do próprio desenho.
      .setInteractive({
        hitArea: new Phaser.Geom.Circle(190, 190, 190),
        hitAreaCallback: Phaser.Geom.Circle.Contains,
        useHandCursor: true,
      })
      .on('pointerdown', () => {
        this.total += 1;
        this.emit({ type: 'STAR_TAPPED', total: this.total });
      });

    this.emit({ type: 'SCENE_READY' });
  }
}
