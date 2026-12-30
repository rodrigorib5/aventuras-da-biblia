import * as Phaser from 'phaser';
import type { EmitGameEvent, GameCommand } from '../gameEvents';
import { SCENE_HEIGHT, SCENE_WIDTH, fitView, type View } from '../view';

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

/**
 * Cria o Phaser dentro de `parent` e devolve como encerrá-lo. Com `area`, o
 * canvas cobre `parent` inteiro e o desenho se enquadra nela (ver view.ts);
 * sem ela, o canvas de 4:3 cabe em `parent`.
 */
export function startGame(
  parent: HTMLElement,
  module: GameModule,
  onEvent: EmitGameEvent,
  area?: HTMLElement,
): GameHandle {
  const measure = (): View | undefined => {
    if (!area) return;
    const screen = parent.getBoundingClientRect();
    const free = area.getBoundingClientRect();
    if (!screen.width || !free.width || !free.height) return;
    return fitView(screen, free, devicePixelRatio);
  };
  const first = measure();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: first?.width ?? SCENE_WIDTH,
    height: first?.height ?? SCENE_HEIGHT,
    backgroundColor: '#79C7E8',
    banner: false,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    // Antes de a cena existir: ela já se enquadra ao ser criada.
    callbacks: {
      preBoot: (booting) => void booting.registry.set('view', first),
    },
    scene: guardScene(module.createScene(onEvent), onEvent),
  });

  // Ao girar o aparelho, o Phaser 3.90 atualiza com o tamanho antigo do pai
  // (orientationchange) e não corrige depois. Medimos de novo e só então
  // atualizamos. A área livre muda quando o texto abre ou um botão aparece.
  const observer = new ResizeObserver(() => {
    if (!game.isBooted) return;
    game.scale.getParentBounds();
    const view = measure();
    if (view) game.scale.setGameSize(view.width, view.height);
    game.scale.refresh();
    // Depois do novo tamanho: a câmera se centra com ele.
    if (view) game.registry.set('view', view);
  });
  observer.observe(parent);
  if (area) observer.observe(area);

  return {
    send: (command) => void game.events.emit('command', command),
    destroy: () => {
      observer.disconnect();
      game.destroy(true);
    },
  };
}
