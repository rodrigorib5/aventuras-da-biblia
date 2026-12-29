/** O caminho sinuoso do mapa: uma curva suave que passa pelos pontos. */
import type { ArtName } from '../../art/art';

export type Point = [number, number];

export interface Layout {
  width: number;
  height: number;
  /** As fases e, por último, o fim do caminho. */
  points: Point[];
  gifts: Point[];
  /** Enfeites: x, y, desenho e tamanho. Não encostam no caminho. */
  deco: [number, number, ArtName, number][];
}

const SIX_PORTRAIT: Layout = {
  width: 400,
  height: 640,
  points: [
    [75, 575],
    [280, 520],
    [305, 395],
    [110, 350],
    [95, 225],
    [265, 205],
    [305, 105],
  ],
  gifts: [
    [215, 285],
    [160, 90],
  ],
  deco: [
    [48, 62, 'arvore', 74],
    [356, 262, 'arvore', 66],
    [44, 292, 'girafa', 76],
    [188, 440, 'pinheiro', 62],
    [360, 596, 'arbusto', 58],
    [196, 606, 'ovelha', 62],
    [352, 322, 'flor', 40],
    [168, 496, 'pedra', 40],
    [52, 448, 'flor', 40],
    [296, 290, 'leao', 58],
    [232, 36, 'flor', 34],
    [360, 465, 'elefante', 68],
  ],
};

const SIX_LANDSCAPE: Layout = {
  width: 900,
  height: 360,
  points: [
    [70, 285],
    [200, 180],
    [330, 285],
    [460, 180],
    [590, 290],
    [700, 170],
    [815, 105],
  ],
  gifts: [
    [575, 95],
    [775, 270],
  ],
  deco: [
    [62, 76, 'arvore', 86],
    [215, 66, 'girafa', 84],
    [405, 318, 'arvore', 74],
    [668, 318, 'elefante', 76],
    [866, 226, 'pinheiro', 74],
    [372, 72, 'pinheiro', 66],
    [126, 92, 'flor', 44],
    [196, 322, 'ovelha', 66],
    [690, 56, 'arbusto', 62],
    [330, 150, 'leao', 64],
    [520, 56, 'pedra', 44],
    [520, 322, 'flor', 40],
  ],
};

/** Sete fases e o fim, em pé: três curvas e meia de baixo para cima. */
const SEVEN_PORTRAIT: Layout = {
  width: 400,
  height: 640,
  points: [
    [75, 578],
    [255, 550],
    [318, 440],
    [170, 385],
    [80, 290],
    [215, 232],
    [315, 150],
    [150, 88],
  ],
  gifts: [
    [180, 500],
    [52, 100],
  ],
  deco: [
    [42, 204, 'palmeira', 78],
    [356, 318, 'piramide', 76],
    [48, 420, 'palmeira', 72],
    [170, 178, 'arbusto', 52],
    [362, 596, 'piramide', 68],
    [184, 610, 'ovelha', 62],
    [265, 340, 'flor', 40],
    [240, 470, 'pedra', 40],
    [66, 500, 'flor', 40],
    [258, 36, 'palmeira', 58],
    [356, 232, 'pedra', 38],
  ],
};

const SEVEN_LANDSCAPE: Layout = {
  width: 900,
  height: 360,
  points: [
    [65, 285],
    [165, 180],
    [280, 285],
    [395, 180],
    [505, 290],
    [615, 180],
    [715, 275],
    [825, 120],
  ],
  gifts: [
    [100, 72],
    [835, 285],
  ],
  deco: [
    [228, 66, 'palmeira', 84],
    [340, 80, 'piramide', 86],
    [180, 318, 'ovelha', 64],
    [390, 318, 'palmeira', 72],
    [498, 88, 'piramide', 68],
    [615, 318, 'arbusto', 58],
    [690, 70, 'palmeira', 78],
    [280, 168, 'flor', 40],
    [505, 180, 'pedra', 42],
    [42, 188, 'flor', 40],
    [768, 330, 'pedra', 38],
  ],
};

/** Um caminho por total de fases. */
export const LAYOUTS: Record<number, { portrait: Layout; landscape: Layout }> =
  {
    6: { portrait: SIX_PORTRAIT, landscape: SIX_LANDSCAPE },
    7: { portrait: SEVEN_PORTRAIT, landscape: SEVEN_LANDSCAPE },
  };

const clamp = (value: number) => Math.max(0.65, Math.min(1.4, value));

/**
 * Estica o caminho (não os desenhos) para o mapa preencher a área que sobrou.
 * `ratio` é largura/altura da área.
 */
export function fitLayout(base: Layout, ratio: number): Layout {
  const portrait = base.height > base.width;
  const sx = portrait ? 1 : clamp((base.height * ratio) / base.width);
  const sy = portrait ? clamp(base.width / ratio / base.height) : 1;
  const move = ([x, y]: Point): Point => [x * sx, y * sy];
  return {
    width: base.width * sx,
    height: base.height * sy,
    points: base.points.map(move),
    gifts: base.gifts.map(move),
    deco: base.deco.map(([x, y, name, size]) => [x * sx, y * sy, name, size]),
  };
}

/** Os dois pontos de controle do trecho i (Catmull-Rom em Bézier). */
function controls(points: Point[], i: number): [Point, Point, Point, Point] {
  const at = (k: number) => points[Math.max(0, Math.min(points.length - 1, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return [
    b,
    [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6],
    [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6],
    c,
  ];
}

export function pathData(points: Point[]): string {
  const curves = points.slice(1).map((_, i) => {
    const [, one, two, end] = controls(points, i);
    return `C ${one} ${two} ${end}`;
  });
  return `M ${points[0]} ${curves.join(' ')}`;
}

/** Posição ao longo do caminho: 1.5 é o meio do trecho entre as fases 2 e 3. */
export function pointAt(points: Point[], progress: number): Point {
  const i = Math.max(0, Math.min(points.length - 2, Math.floor(progress)));
  const t = progress - i;
  const [a, b, c, d] = controls(points, i);
  const mix = (k: 0 | 1) =>
    (1 - t) ** 3 * a[k] +
    3 * (1 - t) ** 2 * t * b[k] +
    3 * (1 - t) * t ** 2 * c[k] +
    t ** 3 * d[k];
  return [mix(0), mix(1)];
}
