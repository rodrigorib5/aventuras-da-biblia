import type { MoisesSceneId } from '../../../content/moises';
import type { GameModule } from '../../adapters/gameAdapter';
import { SCENES } from './scenes';

export function moisesModule(sceneId: MoisesSceneId): GameModule {
  return {
    id: `moises-${sceneId}`,
    createScene: (emit) => new SCENES[sceneId](sceneId, 'moises', emit),
  };
}
