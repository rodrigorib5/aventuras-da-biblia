import type { DaviSceneId } from '../../../content/davi';
import type { GameModule } from '../../adapters/gameAdapter';
import { SCENES } from './scenes';

export function daviModule(sceneId: DaviSceneId): GameModule {
  return {
    id: `davi-${sceneId}`,
    createScene: (emit) => new SCENES[sceneId](sceneId, 'davi', emit),
  };
}
