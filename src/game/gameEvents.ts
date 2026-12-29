/** Eventos que as cenas Phaser enviam ao app React. */
export type GameEvent =
  | { type: 'SCENE_READY' }
  | { type: 'SCENE_FAILED' }
  | { type: 'STAR_TAPPED'; total: number }
  | { type: 'HOTSPOT_TAPPED'; id: string }
  | { type: 'DOOR_CLOSED' };

export type EmitGameEvent = (event: GameEvent) => void;

/** Pedidos do app React à cena (botões que também funcionam pelo teclado). */
export type GameCommand =
  | { type: 'TAP_NEXT' }
  | { type: 'GATHER_NEXT' }
  | { type: 'CALL_ANIMAL'; id: string };
