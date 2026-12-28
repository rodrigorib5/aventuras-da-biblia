/** Eventos que as cenas Phaser enviam ao app React. */
export type GameEvent =
  | { type: 'SCENE_READY' }
  | { type: 'SCENE_FAILED' }
  | { type: 'STAR_TAPPED'; total: number }
  | { type: 'HOTSPOT_TAPPED'; id: string };

export type EmitGameEvent = (event: GameEvent) => void;
