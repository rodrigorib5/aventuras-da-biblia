/** Desenhos originais do mapa de fases, em SVG. */

export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="24" rx="16" ry="5" fill="#000000" opacity="0.15" />
      <rect x="-4" y="6" width="8" height="18" fill="#8a5a33" />
      <circle r="18" fill="#3f8f4a" />
      <circle cx="-6" cy="-6" r="6" fill="#6cc06f" />
    </g>
  );
}

export function Pine({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="24" rx="14" ry="5" fill="#000000" opacity="0.15" />
      <rect x="-3" y="10" width="6" height="14" fill="#8a5a33" />
      <path d="M0-24 13 0H6l11 16H-17L-6 0h-7Z" fill="#2f7a4a" />
    </g>
  );
}

export function Flower({
  x,
  y,
  color,
}: {
  x: number;
  y: number;
  color: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`} fill={color}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle key={angle} cy="-6" r="5" transform={`rotate(${angle})`} />
      ))}
      <circle r="4" fill="#f6cf65" />
    </g>
  );
}

export function Bush({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#4ea85a">
      <circle cx="-13" cy="4" r="11" />
      <circle cx="13" cy="4" r="11" />
      <circle cy="-3" r="14" fill="#62bd66" />
    </g>
  );
}

export function Rock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="13" ry="9" fill="#8f9096" />
      <ellipse cx="-3" cy="-3" rx="6" ry="3" fill="#bfc0c6" />
    </g>
  );
}

/** A arca no fim do caminho. (x, y) é o meio do casco. */
export function ArkMark({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="#59483d"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <rect x="-42" y="-44" width="84" height="30" fill="#c18a52" />
      <path d="M-52-42 0-68 52-42Z" fill="#7a4d2a" />
      <path d="M-70-16H70L52 28H-52Z" fill="#a8703f" />
      <rect x="-9" y="-36" width="18" height="15" fill="#f6cf65" />
      <path d="M-61 6H61" fill="none" />
    </g>
  );
}

/** Noé no mapa. (0, 0) são os pés. */
export function NoahFigure() {
  return (
    <g stroke="#59483d" strokeWidth="2.5" strokeLinejoin="round">
      <ellipse rx="20" ry="5" fill="#000000" opacity="0.2" stroke="none" />
      <ellipse cx="-8" cy="-2" rx="8" ry="4" fill="#59483d" />
      <ellipse cx="8" cy="-2" rx="8" ry="4" fill="#59483d" />
      <path d="M-13-38H13L20-4H-20Z" fill="#9c6b4e" />
      <path d="M-17-18H17" stroke="#f6cf65" strokeWidth="5" />
      <circle cy="-52" r="19" fill="#c68e63" />
      <path d="M-19-54a19 19 0 0 1 38 0Z" fill="#d9d4cc" />
      <ellipse cy="-37" rx="14" ry="11" fill="#d9d4cc" />
      <circle cx="-7" cy="-52" r="4" fill="#ffffff" stroke="none" />
      <circle cx="7" cy="-52" r="4" fill="#ffffff" stroke="none" />
      <circle cx="-7" cy="-51" r="2.5" fill="#59483d" stroke="none" />
      <circle cx="7" cy="-51" r="2.5" fill="#59483d" stroke="none" />
      <path d="M-5-40q5 4 10 0" fill="none" />
    </g>
  );
}

export function GiftBox({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
      <g stroke="#59483d" strokeWidth="2.5" strokeLinejoin="round">
        <rect
          x="8"
          y="22"
          width="32"
          height="20"
          fill={open ? '#ef927c' : '#c9c9cc'}
        />
        <rect
          x="5"
          y={open ? 4 : 15}
          width="38"
          height="8"
          rx="2"
          fill={open ? '#ef927c' : '#c9c9cc'}
          transform={open ? 'rotate(-14 24 8)' : undefined}
        />
        <path d="M24 22V42" stroke={open ? '#f6cf65' : '#59483d'} />
      </g>
      {open && <path d="M24 12l3 7h-6Z" fill="#f6cf65" />}
    </svg>
  );
}

export function GiftArt({ id }: { id: 'folha' | 'arco' }) {
  return (
    <svg viewBox="0 0 100 80" width="100" height="80" aria-hidden="true">
      {id === 'folha' ? (
        <g stroke="#2f5d2a" strokeWidth="3">
          <path d="M10 68Q50 55 90 12" fill="none" stroke="#8a5a33" />
          <path
            d="M22 62C20 30 62 14 90 12 86 46 56 70 22 62Z"
            fill="#6f9f4a"
          />
          <path d="M22 62Q56 44 90 12" fill="none" />
        </g>
      ) : (
        <g fill="none" strokeWidth="6">
          {[
            '#d8543f',
            '#ee8a3c',
            '#f6cf65',
            '#70b77e',
            '#4aa3d8',
            '#3f5fa8',
            '#7d55a0',
          ].map((color, i) => (
            <path
              key={color}
              stroke={color}
              d={`M${6 + i * 6} 70a${44 - i * 6} ${44 - i * 6} 0 0 1 ${88 - i * 12} 0`}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
