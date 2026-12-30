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

export const DAVI_ART = { chifre, coracao, funda, pedras };
