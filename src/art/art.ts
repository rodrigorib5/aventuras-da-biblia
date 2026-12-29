/**
 * Todos os desenhos do episódio, no mesmo estilo: os do canvas de design
 * (symbols.ts) e os complementos feitos aqui. Sem React nem Phaser.
 */
import { SYMBOLS } from './symbols';

const INK = '#1d2050';
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

const face = (skin: string) =>
  `<circle cx="50" cy="30" r="17" fill="${skin}"/><circle cx="44" cy="29" r="2.4" fill="#2b1d1a"/><circle cx="56" cy="29" r="2.4" fill="#2b1d1a"/><circle cx="39.5" cy="34" r="2.6" fill="#ec8468"/><circle cx="60.5" cy="34" r="2.6" fill="#ec8468"/><path d="M45 35Q50 40 55 35" fill="none" stroke="#2b1d1a" stroke-width="2" stroke-linecap="round"/>`;

export interface Look {
  robe: string;
  trim: string;
  hair: string;
  skin: string;
  style: 'short' | 'curly' | 'band' | 'scarf' | 'bun' | 'braid' | 'long';
}

function person(look: Look): string {
  const { robe, trim, hair, skin, style } = look;
  const behind = {
    long: `<path d="M30 30Q30 6 50 7Q70 6 70 30L74 68H26Z" fill="${hair}"/>`,
    scarf: `<path d="M27 34Q27 5 50 6Q73 5 73 34L78 70H22Z" fill="${trim}"/>`,
    bun: `<circle cx="50" cy="8" r="9" fill="${hair}"/>`,
    braid: `<g fill="${hair}"><circle cx="70" cy="36" r="7"/><circle cx="72" cy="47" r="6"/><circle cx="72" cy="57" r="5"/></g>`,
    short: '',
    curly: '',
    band: '',
  }[style];
  const top =
    style === 'curly'
      ? `<g fill="${hair}"><circle cx="35" cy="21" r="8"/><circle cx="44" cy="13" r="9"/><circle cx="57" cy="13" r="9"/><circle cx="65" cy="21" r="8"/></g>`
      : `<path d="M32 28Q30 8 50 9Q70 8 68 28Q62 17 50 18Q38 17 32 28Z" fill="${style === 'scarf' ? trim : hair}"/>`;
  const band =
    style === 'band'
      ? `<path d="M33 20H67" stroke="${trim}" stroke-width="5"/>`
      : '';
  return `${behind}<path d="M32 52Q50 42 68 52L77 92H23Z" fill="${robe}"/><path d="M29 70H71" stroke="${trim}" stroke-width="5"/><path d="M34 56L20 70M66 56L80 70" stroke="${robe}" stroke-width="9" stroke-linecap="round"/><circle cx="19" cy="72" r="4.5" fill="${skin}"/><circle cx="81" cy="72" r="4.5" fill="${skin}"/>${face(skin)}${top}${band}`;
}

/** A família de Noé. A aparência é ilustrativa. */
export const FAMILY = {
  esposa: {
    robe: '#8a3fc0',
    trim: '#f3c6e8',
    hair: '#b9b2a8',
    skin: '#dba36f',
    style: 'scarf',
  },
  sem: {
    robe: '#2f74d0',
    trim: '#ffd02e',
    hair: '#2b1d16',
    skin: '#dba36f',
    style: 'short',
  },
  'esposa-sem': {
    robe: '#1c9ca8',
    trim: '#fff0cf',
    hair: '#3b2418',
    skin: '#dba36f',
    style: 'bun',
  },
  cam: {
    robe: '#e8590c',
    trim: '#ffd9a0',
    hair: '#1f140f',
    skin: '#b47b52',
    style: 'curly',
  },
  'esposa-cam': {
    robe: '#e0a02e',
    trim: '#a4243b',
    hair: '#24170f',
    skin: '#b47b52',
    style: 'braid',
  },
  jafe: {
    robe: '#2f9e58',
    trim: '#ffd02e',
    hair: '#7a3d1a',
    skin: '#e8b98a',
    style: 'band',
  },
  'esposa-jafe': {
    robe: '#d6336c',
    trim: '#ffe3ee',
    hair: '#6b3a1c',
    skin: '#e8b98a',
    style: 'long',
  },
} satisfies Record<string, Look>;

// A pomba do design traz um ramo; o texto (Gn 8.11) fala de uma folha.
const dove = SYMBOLS.pomba.slice(
  0,
  SYMBOLS.pomba.indexOf('<path d="M8 46Q4 58'),
);
const leaf = `<path d="M10 45L12 52" stroke="#2b8a3e" stroke-width="2.5" stroke-linecap="round"/><path d="M12 50Q24 56 18 74Q4 70 12 50Z" fill="#40b85a" stroke="#1f6b32" stroke-width="1.5"/>`;

const head = (x: number, y: number, robe: string) =>
  `<path d="M${x - 9} ${y + 8}Q${x} ${y + 3} ${x + 9} ${y + 8}L${x + 12} ${y + 26}H${x - 12}Z" fill="${robe}"/><circle cx="${x}" cy="${y}" r="8" fill="#dba36f"/><circle cx="${x - 3}" cy="${y - 1}" r="1.4" fill="#2b1d1a"/><circle cx="${x + 3}" cy="${y - 1}" r="1.4" fill="#2b1d1a"/><path d="M${x - 3} ${y + 3}q3 3 6 0" fill="none" stroke="#2b1d1a" stroke-width="1.2"/>`;

const ROBES = ['#b5493b', '#2f74d0', '#2f9e58', '#8a3fc0'];
const crowd = (places: [number, number][]) =>
  places.map(([x, y], i) => head(x, y, ROBES[i % 4])).join('');

// Uma mão apontando para cima e para a esquerda, que mostra onde tocar.
const hand = `<g transform="rotate(-35 50 50)" fill="#f2c08f" stroke="${INK}" stroke-width="4" ${ROUND}><path d="M40 14a7 7 0 0 1 14 0V44q4-6 10-3q3 2 3 5q6-4 10 1q2 2 2 5q7-2 7 6V68q-2 14-12 16H48Q40 80 34 70L24 58q-2-8 6-8q5 0 10 8Z"/><path d="M54 44V56M67 46V57M79 52V59" fill="none"/><rect x="42" y="82" width="36" height="13" rx="5" fill="#ffc928"/></g>`;

/** O presente da memória: três bichos que já existem, juntos. */
const together = (
  [
    ['girafa', 34, 0, 0.68],
    ['elefante', 0, 28, 0.64],
    ['leao', 42, 50, 0.5],
  ] as const
)
  .map(
    ([name, x, y, scale]) =>
      `<g transform="translate(${x} ${y}) scale(${scale})">${SYMBOLS[name]}</g>`,
  )
  .join('');

export const ART = {
  ...SYMBOLS,
  mao: hand,
  animais: together,
  arcoirisSemNuvens: SYMBOLS.arcoiris.slice(
    0,
    SYMBOLS.arcoiris.indexOf('<g fill="#fff"'),
  ),
  pomba: dove,
  pombaFolha: dove + leaf,
  folha: `<path d="M16 88L30 72" stroke="#2b8a3e" stroke-width="7" ${ROUND}/><path d="M28 74C20 38 56 14 90 10C90 52 66 84 28 74Z" fill="#40b85a" stroke="#1f6b32" stroke-width="4" ${ROUND}/><path d="M30 72Q56 50 84 18" fill="none" stroke="#1f6b32" stroke-width="3"/>`,
  corvo: `<path d="M68 58L97 46L92 72Z" fill="#232038"/><path d="M20 38Q34 20 48 40Q74 42 78 62Q66 82 42 76Q22 70 20 38Z" fill="#35324f"/><path d="M44 54Q52 14 82 14Q82 48 60 62Z" fill="#4a4668"/><path d="M22 36L4 46L22 49Z" fill="#f2b84b"/><circle cx="31" cy="38" r="4" fill="#fff"/><circle cx="30" cy="38" r="2.2" fill="${INK}"/>`,
  casal: person(FAMILY.esposa),
  madeira: `<g stroke="#7d4520" stroke-width="3"><rect x="6" y="62" width="52" height="24" rx="12" fill="#c18a52"/><rect x="44" y="62" width="50" height="24" rx="12" fill="#b3743f"/><rect x="24" y="38" width="54" height="24" rx="12" fill="#d29b60"/></g><g fill="#f0c98e"><circle cx="18" cy="74" r="7"/><circle cx="56" cy="74" r="7"/><circle cx="36" cy="50" r="7"/></g>`,
  betume: `<path d="M22 40Q14 92 50 92Q86 92 78 40Z" fill="#8a5a33" stroke="#5f3518" stroke-width="4"/><ellipse cx="50" cy="40" rx="30" ry="11" fill="#241a17" stroke="#5f3518" stroke-width="4"/><path d="M62 40L82 10" stroke="#c18a52" stroke-width="8" stroke-linecap="round"/>`,
  comida: `<circle cx="34" cy="44" r="15" fill="#f03e3e"/><circle cx="56" cy="36" r="16" fill="#ffc928"/><circle cx="72" cy="48" r="13" fill="#9c36b5"/><path d="M10 52H90L80 90H20Z" fill="#d79a55" stroke="#7d4520" stroke-width="4" ${ROUND}/><path d="M16 66H84M19 78H81" stroke="#7d4520" stroke-width="3"/>`,
  porta: `<rect x="22" y="8" width="56" height="86" rx="6" fill="#7d4520"/><rect x="29" y="15" width="42" height="79" fill="#b3743f"/><path d="M43 15V94M57 15V94" stroke="#7d4520" stroke-width="3"/><circle cx="64" cy="56" r="4.5" fill="#ffc928"/>`,
  janela: `<rect x="16" y="20" width="68" height="62" rx="12" fill="#7d4520"/><rect x="24" y="28" width="52" height="46" rx="6" fill="#9adcff"/><path d="M50 28V74M24 51H76" stroke="#7d4520" stroke-width="5"/>`,
  casa: `<rect x="20" y="46" width="60" height="44" fill="#e6cfa0"/><path d="M10 50L50 16L90 50Z" fill="#a8622f"/><path d="M42 90V70a8 8 0 0 1 16 0V90Z" fill="#5b3215"/><rect x="26" y="58" width="11" height="11" rx="3" fill="#9adcff"/>`,
  pessoas1: crowd([[50, 40]]),
  pessoas3: crowd([
    [22, 40],
    [50, 40],
    [78, 40],
  ]),
  pessoas8: crowd(
    [20, 62].flatMap((y) =>
      [14, 38, 62, 86].map((x): [number, number] => [x, y]),
    ),
  ),
};

export type ArtName = keyof typeof ART;
export type MemberName = keyof typeof FAMILY;

export const memberArt = (name: MemberName) => person(FAMILY[name]);

/** Um arquivo SVG completo, no tamanho pedido em pixels. */
export const svgFile = (inner: string, size = 100) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${inner}</svg>`;

export const artUrl = (name: ArtName) =>
  `data:image/svg+xml,${encodeURIComponent(svgFile(ART[name]))}`;
