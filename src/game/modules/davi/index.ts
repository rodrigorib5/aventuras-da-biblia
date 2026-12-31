import type { DaviSceneId } from '../../../content/davi';
import type { GameModule } from '../../adapters/gameAdapter';
import { ProcessionScene } from './procession';
import { SCENES } from './scenes';

export function daviModule(sceneId: DaviSceneId): GameModule {
  return {
    id: `davi-${sceneId}`,
    createScene: (emit) => {
      const Scene = sceneId === 'rei' ? ProcessionScene : SCENES[sceneId];
      return new Scene(sceneId, 'davi', emit);
    },
  };
}
