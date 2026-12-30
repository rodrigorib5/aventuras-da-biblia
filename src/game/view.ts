/**
 * A cena ocupa a tela inteira: o desenho de 1024 x 768, com as pessoas e os
 * alvos, vai no maior tamanho que couber na área livre dos botões; céu e chão
 * continuam até as bordas.
 */
export const SCENE_WIDTH = 1024;
export const SCENE_HEIGHT = 768;

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface View {
  /** O tamanho do canvas, em pixels. */
  width: number;
  height: number;
  zoom: number;
  /** O ponto da cena que fica no meio do canvas. */
  centerX: number;
  centerY: number;
  /** Até onde a tela mostra, em unidades da cena. */
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Nitidez: acima disto o canvas só pesaria mais. */
const SHARPEST = 2;
/** O canvas cobre a tela: em tablet, a densidade cheia travaria o desenho. */
const MOST_PIXELS = 1_200_000;
/** O maior lado de textura que um celular simples aceita. */
const LARGEST = 4096;

/** `screen` é o que a cena cobre; `area`, a parte dele sem botão por cima. */
export function fitView(screen: Box, area: Box, density: number): View {
  const scale = Math.min(area.width / SCENE_WIDTH, area.height / SCENE_HEIGHT);
  const sharp = Math.min(
    density || 1,
    SHARPEST,
    Math.sqrt(MOST_PIXELS / (screen.width * screen.height)),
    LARGEST / Math.max(screen.width, screen.height),
  );
  // Do meio da área livre ao meio da tela, em unidades da cena.
  const dx =
    (screen.left + screen.width / 2 - (area.left + area.width / 2)) / scale;
  const dy =
    (screen.top + screen.height / 2 - (area.top + area.height / 2)) / scale;
  const centerX = SCENE_WIDTH / 2 + dx;
  const centerY = SCENE_HEIGHT / 2 + dy;
  const halfWidth = screen.width / 2 / scale;
  const halfHeight = screen.height / 2 / scale;
  return {
    width: Math.round(screen.width * sharp),
    height: Math.round(screen.height * sharp),
    zoom: scale * sharp,
    centerX,
    centerY,
    left: centerX - halfWidth,
    top: centerY - halfHeight,
    right: centerX + halfWidth,
    bottom: centerY + halfHeight,
  };
}
