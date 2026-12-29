/** Peças do mapa de fases, em SVG, com os desenhos de src/art. */
import { artUrl, type ArtName } from '../../art/art';

/** (x, y) é o ponto de apoio; (ax, ay) onde ele fica dentro do desenho. */
export function Sprite({
  name,
  x,
  y,
  size,
  ax = 0.5,
  ay = 0.5,
}: {
  name: ArtName;
  x: number;
  y: number;
  size: number;
  ax?: number;
  ay?: number;
}) {
  return (
    <image
      href={artUrl(name)}
      x={x - size * ax}
      y={y - size * ay}
      width={size}
      height={size}
    />
  );
}
