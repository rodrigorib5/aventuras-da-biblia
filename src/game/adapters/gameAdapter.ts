import * as Phaser from 'phaser';
import type { EmitGameEvent } from '../gameEvents';

export interface GameModule {
  id: string;
  createScene: (emit: EmitGameEvent) => Phaser.Scene;
}

export interface GameHandle {
  destroy: () => void;
}

/** Cria o Phaser dentro de `parent` e devolve como encerrá-lo. */
export function startGame(
  parent: HTMLElement,
  module: GameModule,
  onEvent: EmitGameEvent,
): GameHandle {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: 1024,
    height: 768,
    backgroundColor: '#79C7E8',
    banner: false,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: module.createScene(onEvent),
  });

  return {
    destroy: () => game.destroy(true),
  };
}
