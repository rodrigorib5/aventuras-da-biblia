/**
 * Objetos de "Davi, pastor e rei", no estilo dos demais: grade de 100 x 100.
 * Provisórios (D-07): para trocar um deles por uma ilustração, ponha o WebP em
 * public/art e mude o nome daqui para PICTURES.davi, em art.ts.
 */
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

/** O chifre com o óleo de ungir (1 Samuel 16.13), deitado, com a boca à direita. */
const chifre = `<path d="M8 22Q10 70 52 82Q78 88 90 72L68 40Q42 58 8 22Z" fill="#e8d5ae" stroke="#7d4520" stroke-width="4" ${ROUND}/><path d="M24 48Q26 60 34 68M44 57Q46 70 54 79" fill="none" stroke="#c9a96e" stroke-width="4" stroke-linecap="round"/><ellipse cx="79" cy="56" rx="10" ry="20" transform="rotate(-34 79 56)" fill="#ffc928" stroke="#7d4520" stroke-width="4"/>`;

const coracao = `<path d="M50 88C14 64 6 46 12 30C20 10 43 12 50 30C57 12 80 10 88 30C94 46 86 64 50 88Z" fill="#e8483f" stroke="#9c241f" stroke-width="4" ${ROUND}/><path d="M22 34Q26 24 36 23" fill="none" stroke="#ff9d8f" stroke-width="6" stroke-linecap="round"/>`;

/** A funda (1 Samuel 17.40): duas tiras de couro e a bolsa com a pedra. */
const funda = `<path d="M50 6Q26 40 30 70M50 6Q74 40 70 70" fill="none" stroke="#7d4520" stroke-width="6" ${ROUND}/><circle cx="50" cy="72" r="12" fill="#8d8aa3"/><path d="M26 68Q50 108 74 68Q50 84 26 68Z" fill="#b3743f" stroke="#7d4520" stroke-width="4" ${ROUND}/><circle cx="50" cy="8" r="6" fill="#7d4520"/>`;

const pebble = (x: number, y: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="17" ry="13" fill="#8d8aa3" stroke="#5f5873" stroke-width="3"/><path d="M${x - 9} ${y - 4}Q${x - 3} ${y - 8} ${x + 5} ${y - 7}" fill="none" stroke="#c4c2d4" stroke-width="3" stroke-linecap="round"/>`;

/** As cinco pedras lisas. */
const pedras = [
  [30, 40],
  [68, 38],
  [20, 68],
  [50, 62],
  [78, 70],
]
  .map(([x, y]) => pebble(x, y))
  .join('');

/**
 * A harpa (1 Samuel 16.23), com três cordas. A cena de Saul acende cada uma por
 * cima do desenho: ver HARP_STRINGS.
 */
export const HARP_STRINGS: [x: number, top: number, bottom: number][] = [
  [32, 8, 77],
  [48, 11, 62],
  [64, 22, 47],
];

const harpa = `<path d="${HARP_STRINGS.map(([x, top, bottom]) => `M${x} ${top}V${bottom}`).join('')}" stroke="#fff3bf" stroke-width="2.5" stroke-linecap="round"/><path d="M16 12V92" stroke="#b3743f" stroke-width="10" stroke-linecap="round"/><path d="M16 92L88 24" stroke="#8a5a33" stroke-width="11" stroke-linecap="round"/><path d="M16 12Q40 2 52 14Q66 28 88 24" fill="none" stroke="#d99a3f" stroke-width="9" ${ROUND}/><circle cx="16" cy="11" r="7" fill="#ffc928" stroke="#e08e0b" stroke-width="3"/>`;

/** Um monte de pedra com a boca da caverna (1 Samuel 24). */
const caverna = `<path d="M1 92Q3 46 26 24Q48 2 73 18Q97 36 99 92Z" fill="#a08c78" stroke="#6f5e4e" stroke-width="2" ${ROUND}/><path d="M23 92Q22 46 50 42Q78 46 77 92Z" fill="#3a2f33" stroke="#6f5e4e" stroke-width="2.5" ${ROUND}/><path d="M12 56l9-9 8 4M64 22l10 10M80 52l10 6M34 22l8 8 10-3" fill="none" stroke="#c4b4a0" stroke-width="3" ${ROUND}/>`;

/** O rei visto de costas: só a coroa, o cabelo e a capa vermelho-escura. */
const saulCostas = `<path d="M30 86L36 93H46L44 86M56 86L54 93H64L70 86" fill="#7d4520"/><path d="M34 40Q50 32 66 40L80 88Q50 96 20 88Z" fill="#7a1c26" stroke="#4d0f17" stroke-width="3" ${ROUND}/><path d="M20 88Q50 96 80 88" fill="none" stroke="#e0a02e" stroke-width="5" stroke-linecap="round"/><path d="M50 46V88" stroke="#4d0f17" stroke-width="2.5"/><circle cx="50" cy="28" r="17" fill="#4a2c18"/><path d="M34 30Q32 46 40 46Q50 52 60 46Q68 46 66 30Z" fill="#4a2c18"/><path d="M34 17L33 4L42 10L50 2L58 10L67 4L66 17Z" fill="#ffc928" stroke="#e08e0b" stroke-width="3" ${ROUND}/>`;

/**
 * A arca da aliança (Êxodo 25.10–20): coberta de ouro, com duas asas sobre a
 * tampa e as varas, que os levitas punham nos ombros (1 Crônicas 15.15).
 */
const arcaAlianca = `<path d="M46 34Q30 30 24 14Q42 14 49 30ZM54 34Q70 30 76 14Q58 14 51 30Z" fill="#ffe27a" stroke="#c98a0c" stroke-width="2.5" ${ROUND}/><rect x="22" y="40" width="56" height="34" rx="3" fill="#f5b82e" stroke="#a8700a" stroke-width="3"/><rect x="19" y="33" width="62" height="9" rx="3" fill="#ffd24a" stroke="#a8700a" stroke-width="3"/><path d="M30 48H70V66H30Z" fill="none" stroke="#ffe27a" stroke-width="3"/><path d="M3 72H97" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><g fill="none" stroke="#a8700a" stroke-width="3"><circle cx="27" cy="72" r="5"/><circle cx="73" cy="72" r="5"/></g>`;

/** O tamborim: um aro com couro e chapinhas. */
const tamborim = `<circle cx="50" cy="50" r="38" fill="#f6e3bd" stroke="#8a5a33" stroke-width="10"/><g fill="#ffc928" stroke="#a8700a" stroke-width="3"><circle cx="50" cy="12" r="8"/><circle cx="83" cy="69" r="8"/><circle cx="17" cy="69" r="8"/></g><path d="M30 42Q36 30 48 27" fill="none" stroke="#fff6e0" stroke-width="6" stroke-linecap="round"/>`;

const cymbal = (x: number, y: number, turn: number) =>
  `<g transform="rotate(${turn} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="17" ry="34" fill="#f5b82e" stroke="#a8700a" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="7" ry="12" fill="#ffe27a" stroke="#a8700a" stroke-width="3"/></g>`;

/** Os címbalos: dois pratos de bronze, um de frente para o outro. */
const cimbalos = `${cymbal(29, 54, -18)}${cymbal(71, 54, 18)}<path d="M50 8V22M36 14L42 26M64 14L58 26" stroke="#a8700a" stroke-width="4" stroke-linecap="round"/>`;

export const DAVI_ART = {
  arcaAlianca,
  tamborim,
  cimbalos,
  chifre,
  coracao,
  funda,
  pedras,
  harpa,
  caverna,
  saulCostas,
};
