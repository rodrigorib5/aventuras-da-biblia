/** Eventos que as cenas Phaser enviam ao app React. */
export type GameEvent =
  | { type: 'SCENE_READY' }
  | { type: 'SCENE_FAILED' }
  | { type: 'STAR_TAPPED'; total: number }
  | { type: 'HOTSPOT_TAPPED'; id: string }
  /** A última animação da cena terminou. */
  | { type: 'SCENE_ENDED' };

export type EmitGameEvent = (event: GameEvent) => void;

/** Pedidos do app React à cena (botões que também funcionam pelo teclado). */
export type GameCommand =
  | { type: 'TAP_NEXT' }
  | { type: 'GATHER_NEXT' }
  | { type: 'CALL'; id: string }
  /** A voz terminou: a cena que a espera pode mostrar o próximo alvo. */
  | { type: 'RELEASE' };
