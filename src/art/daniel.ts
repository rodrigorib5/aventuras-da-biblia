/**
 * Objetos de "Daniel, fiel a Deus", no estilo dos demais: grade de 100 x 100.
 * As pessoas são WebP, feitos por scripts/make-art-daniel.ts.
 */
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

const leaf = (x: number, y: number, turn: number) =>
  `<path d="M${x} ${y}q-16 -12 -6 -30q18 4 14 26q-2 6 -8 4Z" transform="rotate(${turn} ${x} ${y})" fill="#4cb851" stroke="#24702f" stroke-width="3" ${ROUND}/>`;

/** As verduras (Daniel 1.12): folhas, uma cenoura e um pepino numa tigela. */
const verduras = `${leaf(30, 58, -38)}${leaf(46, 56, -8)}${leaf(60, 56, 24)}<path d="M62 58L82 16Q90 14 92 22L76 60Z" fill="#ff8a2b" stroke="#b4520c" stroke-width="3" ${ROUND}/><path d="M87 16Q84 4 90 3M88 17Q96 8 98 12" fill="none" stroke="#24702f" stroke-width="4" stroke-linecap="round"/><rect x="12" y="44" width="46" height="17" rx="8" transform="rotate(14 35 52)" fill="#7fbf3f" stroke="#3f6f1c" stroke-width="3"/><path d="M8 56H92Q90 92 50 92Q10 92 8 56Z" fill="#c8864a" stroke="#7d4520" stroke-width="4" ${ROUND}/><path d="M16 70H84" stroke="#e9b77a" stroke-width="5" stroke-linecap="round"/>`;

/** A comida do rei (Daniel 1.5): uma travessa com carne e uma taça. */
const banquete = `<ellipse cx="40" cy="78" rx="36" ry="12" fill="#f5b82e" stroke="#a8700a" stroke-width="3"/><path d="M14 66Q14 40 40 40Q62 42 60 62Q58 76 36 76Q16 78 14 66Z" fill="#b0612a" stroke="#6e3712" stroke-width="3.5" ${ROUND}/><path d="M56 50L68 38" stroke="#f6ead2" stroke-width="9" stroke-linecap="round"/><circle cx="71" cy="33" r="6" fill="#f6ead2"/><circle cx="76" cy="39" r="6" fill="#f6ead2"/><path d="M24 54Q30 46 40 48" fill="none" stroke="#d98a4a" stroke-width="5" stroke-linecap="round"/><path d="M70 46H94Q94 68 82 70V84H92V90H72V84H82V70Q70 68 70 46Z" fill="#ffc928" stroke="#a8700a" stroke-width="3" ${ROUND}/><circle cx="82" cy="56" r="4" fill="#e03131"/>`;

export const DANIEL_ART = { verduras, banquete };
