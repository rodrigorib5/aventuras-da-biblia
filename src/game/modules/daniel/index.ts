import type { DanielSceneId } from '../../../content/daniel';
import type { GameModule } from '../../adapters/gameAdapter';
import { CourtScene } from './court';
import { DenScene } from './den';
import { PrayerScene } from './prayer';
import { DreamScene, FurnaceScene } from './scenes';
import { WallScene } from './wall';

const SCENES = {
  babilonia: CourtScene,
  sonho: DreamScene,
  fornalha: FurnaceScene,
  parede: WallScene,
  oracao: PrayerScene,
  cova: DenScene,
};

export function danielModule(sceneId: DanielSceneId): GameModule {
  return {
    id: `daniel-${sceneId}`,
    createScene: (emit) => new SCENES[sceneId](sceneId, 'daniel', emit),
  };
}
