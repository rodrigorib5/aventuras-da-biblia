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

  // Ao girar o aparelho, o Phaser 3.90 atualiza com o tamanho antigo do pai
  // (orientationchange) e não corrige depois. Medimos de novo e só então atualizamos.
  const observer = new ResizeObserver(() => {
    if (!game.isBooted) return;
    game.scale.getParentBounds();
    game.scale.refresh();
  });
  observer.observe(parent);

  return {
    destroy: () => {
      observer.disconnect();
      game.destroy(true);
    },
  };
}
