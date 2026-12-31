/**
 * Todos os desenhos das histórias: os ilustrados (public/art) e, para o que
 * ainda não tem ilustração, os SVG (symbols.ts e os complementos). Sem React
 * nem Phaser. Deus nunca é desenhado, e não há imagem de Jesus.
 */
import { DANIEL_ART } from './daniel';
import { DAVI_ART } from './davi';
import { MOISES_ART } from './moises';
import { SYMBOLS } from './symbols';

/**
 * Cada ilustração é um quadrado com o enquadramento de um desenho: quem a usa
 * trata as duas do mesmo jeito. A aparência é ilustrativa.
 */
export const PICTURES = {
  /** As que todas as histórias usam. */
  comuns: ['ovelha', 'maeBebe', 'avo', 'miria'],
  noe: [
    'noe',
    'esposa',
    'sem',
    'esposa-sem',
    'cam',
    'esposa-cam',
    'jafe',
    'esposa-jafe',
    'leao',
    'elefante',
    'girafa',
    'pomba',
    'pombaFolha',
  ],
  moises: [
    'moises',
    'moisesDescalco',
    'arao',
    'lider1',
    'lider2',
    'lider3',
    'farao',
    'joquebede',
    'miriaAdulta',
    'filhaFarao',
    'mae',
    'pai',
    'paiDescalco',
    'filho',
    'outroPovo',
    'cestoBebe',
    'boi',
  ],
  /**
   * Trocar um desenho é substituir o arquivo de mesmo nome. Ainda são
   * provisórios (D-07): jesse, samuel, os irmãos, soldado, jonatas, levita,
   * nata e daviIdoso.
   */
  davi: [
    'davi',
    'daviOvelha',
    'daviFunda',
    'jesse',
    'samuel',
    'irmao1',
    'irmao2',
    'irmao3',
    'golias',
    'soldado',
    'saul',
    'jonatas',
    'daviRei',
    'levita',
    'nata',
    'daviTriste',
    'daviOrando',
    'daviIdoso',
    'salomao',
    'templo',
  ],
  /** Desenhos originais, feitos em código por scripts/make-art-daniel.ts. */
  daniel: [
    'daniel',
    'danielOrando',
    'sadraque',
    'mesaque',
    'abedenego',
    'nabucodonosor',
    'curvado',
    'belsazar',
    'danielIdoso',
    'danielIdosoOrando',
    'dario',
  ],
  /** Só nas telas: as cenas não as carregam. */
  telas: [
    'animais',
    'esposas',
    'pessoas1',
    'pessoas3',
    'pessoas8',
    'logo',
    'mar',
    'tresAmigos',
  ],
} as const;

export type PictureName = (typeof PICTURES)[keyof typeof PICTURES][number];

const INK = '#1d2050';
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
// Uma mão apontando para cima e para a esquerda, que mostra onde tocar.
const hand = `<g transform="rotate(-35 50 50)" fill="#f2c08f" stroke="${INK}" stroke-width="4" ${ROUND}><path d="M40 14a7 7 0 0 1 14 0V44q4-6 10-3q3 2 3 5q6-4 10 1q2 2 2 5q7-2 7 6V68q-2 14-12 16H48Q40 80 34 70L24 58q-2-8 6-8q5 0 10 8Z"/><path d="M54 44V56M67 46V57M79 52V59" fill="none"/><rect x="42" y="82" width="36" height="13" rx="5" fill="#ffc928"/></g>`;

export const ART = {
  ...SYMBOLS,
  ...MOISES_ART,
  ...DAVI_ART,
  ...DANIEL_ART,
  mao: hand,
  arcoirisSemNuvens: SYMBOLS.arcoiris.slice(
    0,
    SYMBOLS.arcoiris.indexOf('<g fill="#fff"'),
  ),
  folha: `<path d="M16 88L30 72" stroke="#2b8a3e" stroke-width="7" ${ROUND}/><path d="M28 74C20 38 56 14 90 10C90 52 66 84 28 74Z" fill="#40b85a" stroke="#1f6b32" stroke-width="4" ${ROUND}/><path d="M30 72Q56 50 84 18" fill="none" stroke="#1f6b32" stroke-width="3"/>`,
  corvo: `<path d="M68 58L97 46L92 72Z" fill="#232038"/><path d="M20 38Q34 20 48 40Q74 42 78 62Q66 82 42 76Q22 70 20 38Z" fill="#35324f"/><path d="M44 54Q52 14 82 14Q82 48 60 62Z" fill="#4a4668"/><path d="M22 36L4 46L22 49Z" fill="#f2b84b"/><circle cx="31" cy="38" r="4" fill="#fff"/><circle cx="30" cy="38" r="2.2" fill="${INK}"/>`,
  madeira: `<g stroke="#7d4520" stroke-width="3"><rect x="6" y="62" width="52" height="24" rx="12" fill="#c18a52"/><rect x="44" y="62" width="50" height="24" rx="12" fill="#b3743f"/><rect x="24" y="38" width="54" height="24" rx="12" fill="#d29b60"/></g><g fill="#f0c98e"><circle cx="18" cy="74" r="7"/><circle cx="56" cy="74" r="7"/><circle cx="36" cy="50" r="7"/></g>`,
  betume: `<path d="M22 40Q14 92 50 92Q86 92 78 40Z" fill="#8a5a33" stroke="#5f3518" stroke-width="4"/><ellipse cx="50" cy="40" rx="30" ry="11" fill="#241a17" stroke="#5f3518" stroke-width="4"/><path d="M62 40L82 10" stroke="#c18a52" stroke-width="8" stroke-linecap="round"/>`,
  comida: `<circle cx="34" cy="44" r="15" fill="#f03e3e"/><circle cx="56" cy="36" r="16" fill="#ffc928"/><circle cx="72" cy="48" r="13" fill="#9c36b5"/><path d="M10 52H90L80 90H20Z" fill="#d79a55" stroke="#7d4520" stroke-width="4" ${ROUND}/><path d="M16 66H84M19 78H81" stroke="#7d4520" stroke-width="3"/>`,
  porta: `<rect x="22" y="8" width="56" height="86" rx="6" fill="#7d4520"/><rect x="29" y="15" width="42" height="79" fill="#b3743f"/><path d="M43 15V94M57 15V94" stroke="#7d4520" stroke-width="3"/><circle cx="64" cy="56" r="4.5" fill="#ffc928"/>`,
  janela: `<rect x="16" y="20" width="68" height="62" rx="12" fill="#7d4520"/><rect x="24" y="28" width="52" height="46" rx="6" fill="#9adcff"/><path d="M50 28V74M24 51H76" stroke="#7d4520" stroke-width="5"/>`,
  casa: `<rect x="20" y="46" width="60" height="44" fill="#e6cfa0"/><path d="M10 50L50 16L90 50Z" fill="#a8622f"/><path d="M42 90V70a8 8 0 0 1 16 0V90Z" fill="#5b3215"/><rect x="26" y="58" width="11" height="11" rx="3" fill="#9adcff"/>`,
};

export type ArtName = keyof typeof ART | PictureName;

const ILLUSTRATED = new Set<string>(Object.values(PICTURES).flat());

export const isPicture = (name: ArtName): name is PictureName =>
  ILLUSTRATED.has(name);

/** O arquivo vai no precache: abre sem internet. */
export const pictureUrl = (name: PictureName) =>
  `${import.meta.env.BASE_URL}art/${name}.webp`;

/** Um arquivo SVG completo, no tamanho pedido em pixels. */
export const svgFile = (inner: string, size = 100) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${inner}</svg>`;

export const artUrl = (name: ArtName) =>
  isPicture(name)
    ? pictureUrl(name)
    : `data:image/svg+xml,${encodeURIComponent(svgFile(ART[name]))}`;
