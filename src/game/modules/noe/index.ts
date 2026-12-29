import type { NoeSceneId } from '../../../content/noe';
import type { GameModule } from '../../adapters/gameAdapter';
import { SCENES } from './scenes';

export function noeModule(sceneId: NoeSceneId): GameModule {
  return {
    id: `noe-${sceneId}`,
    createScene: (emit) => new SCENES[sceneId](sceneId, 'noe', emit),
  };
}
