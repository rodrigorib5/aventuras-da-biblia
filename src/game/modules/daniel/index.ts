import type { DanielSceneId } from '../../../content/daniel';
import type { GameModule } from '../../adapters/gameAdapter';
import { CourtScene } from './court';
import { DreamScene, FurnaceScene } from './scenes';
import { WallScene } from './wall';

const SCENES = {
  babilonia: CourtScene,
  sonho: DreamScene,
  fornalha: FurnaceScene,
  parede: WallScene,
};

export function danielModule(sceneId: DanielSceneId): GameModule {
  return {
    id: `daniel-${sceneId}`,
    createScene: (emit) => new SCENES[sceneId](sceneId, 'daniel', emit),
  };
}
