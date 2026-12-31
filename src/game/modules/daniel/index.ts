import type { DanielSceneId } from '../../../content/daniel';
import type { GameModule } from '../../adapters/gameAdapter';
import { CourtScene } from './court';

export function danielModule(sceneId: DanielSceneId): GameModule {
  return {
    id: `daniel-${sceneId}`,
    createScene: (emit) => new CourtScene(sceneId, 'daniel', emit),
  };
}
