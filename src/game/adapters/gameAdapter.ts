import * as Phaser from 'phaser';
import type { EmitGameEvent, GameCommand } from '../gameEvents';

export interface GameModule {
  id: string;
  createScene: (emit: EmitGameEvent) => Phaser.Scene;
}

export interface GameHandle {
  destroy: () => void;
  /** A cena ouve em this.game.events, no evento 'command'. */
  send: (command: GameCommand) => void;
}

type SceneHooks = Partial<
  Record<'init' | 'preload' | 'create', (data?: object) => void>
>;

/**
 * Uma exceção em init, preload ou create interrompe o boot antes de o laço do
 * Phaser começar, e sem o laço destroy() não faz nada: o jogo e o contexto
 * WebGL ficam vivos. Capturando aqui, o boot termina e o erro vira um evento.
 */
function guardScene(scene: Phaser.Scene, emit: EmitGameEvent): Phaser.Scene {
  const hooks = scene as Phaser.Scene & SceneHooks;
  let failed = false;

  for (const name of ['init', 'preload', 'create'] as const) {
    const hook = hooks[name];
    if (!hook) continue;
    hooks[name] = (data) => {
      // Depois de uma falha, o resto não roda: não há cena pronta a avisar.
      if (failed) return;
      try {
        hook.call(scene, data);
      } catch (error) {
        failed = true;
        console.error(error);
        emit({ type: 'SCENE_FAILED' });
      }
    };
  }

  return scene;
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
    scene: guardScene(module.createScene(onEvent), onEvent),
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
    send: (command) => void game.events.emit('command', command),
    destroy: () => {
      observer.disconnect();
      game.destroy(true);
    },
  };
}
