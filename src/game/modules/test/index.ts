import type { GameModule } from '../../adapters/gameAdapter';
import { TestScene } from './TestScene';

export const testModule: GameModule = {
  id: 'test',
  createScene: (emit) => new TestScene(emit),
};
