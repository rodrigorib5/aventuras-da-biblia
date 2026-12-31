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

const EDGE = (color: string) => `stroke="${color}" stroke-width="2" ${ROUND}`;

/**
 * A estátua do sonho (Daniel 2.31–33). Cada parte tem forma e textura próprias,
 * e não só cor: cabeça de ouro (com brilho), peito de prata (em escamas), ventre
 * de bronze (em faixas), pernas de ferro (com rebites) e pés de ferro com barro
 * (rachados).
 */
const estatuaSonho = [
  // Os pés: metade ferro, metade barro, com rachaduras.
  `<path d="M30 96V89Q30 85 36 85H47V96Z" fill="#6f7b8c" ${EDGE('#3c4653')}/><path d="M53 85H64Q70 85 70 89V96H53Z" fill="#c4683a" ${EDGE('#7a3514')}/><path d="M37 85l3 5-2 6M57 86l5 4-2 3 4 3" fill="none" ${EDGE('#7a3514')}/>`,
  // As pernas de ferro.
  `<path d="M37 56H48L47 86H38ZM52 56H63L62 86H53Z" fill="#6f7b8c" ${EDGE('#3c4653')}/><g fill="#c3ccd8"><circle cx="42.500" cy="62" r="1.600"/><circle cx="42.500" cy="72" r="1.600"/><circle cx="42.500" cy="81" r="1.600"/><circle cx="57.500" cy="62" r="1.600"/><circle cx="57.500" cy="72" r="1.600"/><circle cx="57.500" cy="81" r="1.600"/></g>`,
  // O ventre de bronze.
  `<path d="M36 42H64L66 57H34Z" fill="#b8742f" ${EDGE('#6e3f10')}/><path d="M36 47H64M35 52H65" fill="none" stroke="#e8ac62" stroke-width="2"/>`,
  // O peito e os braços de prata.
  `<path d="M36 24L24 30L20 52H27L33 36ZM64 24L76 30L80 52H73L67 36Z" fill="#d5dbe6" ${EDGE('#697389')}/><path d="M34 23H66L64 42H36Z" fill="#d5dbe6" ${EDGE('#697389')}/><path d="M38 29q4 4 8 0q4 4 8 0q4 4 8 0M40 35q5 4 10 0q5 4 10 0" fill="none" stroke="#8d97ab" stroke-width="1.500"/>`,
  // A cabeça de ouro.
  `<circle cx="50" cy="13" r="10" fill="#ffc928" ${EDGE('#a8700a')}/><path d="M40 10Q50 -1 60 10Z" fill="#f09a00" ${EDGE('#a8700a')}/><path d="M45 9Q47 6 51 6" fill="none" stroke="#fff5c0" stroke-width="2.500" stroke-linecap="round"/><path d="M46 14h0.100M54 14h0.100" stroke="#8a5a06" stroke-width="3" stroke-linecap="round"/><path d="M46 19h8" stroke="#8a5a06" stroke-width="1.500" stroke-linecap="round"/>`,
].join('');

/** A estátua que o rei fez (Daniel 3.1): lisa, toda de ouro, num pedestal. */
const estatuaOuro = `<path d="M24 98V86H76V98ZM30 86V80H70V86Z" fill="#c9a26a" ${EDGE('#7d5a2a')}/><g fill="#ffc928" ${EDGE('#a8700a')}><path d="M40 80L43 48H49V80ZM51 80V48H57L60 80Z"/><path d="M38 26Q50 20 62 26L58 52H42Z"/><path d="M38 27L31 30L29 54H35L40 36ZM62 27L69 30L71 54H65L60 36Z"/><circle cx="50" cy="14" r="9"/><path d="M41 11L43 1H57L59 11Z"/></g><path d="M44 30Q43 40 45 48" fill="none" stroke="#fff5c0" stroke-width="3" stroke-linecap="round"/>`;

/** A fornalha de tijolos, com a boca cheia de fogo. */
const fornalha = `<path d="M6 94V44Q8 8 50 8Q92 8 94 44V94Z" fill="#b5563a" stroke="#6e2a17" stroke-width="3" ${ROUND}/><path d="M9 34H30M70 34H91M7 52H20M80 52H93M7 70H20M80 70H93M31 18V34M69 18V34M50 9V24" fill="none" stroke="#d98a68" stroke-width="2.500" stroke-linecap="round"/><path d="M22 94V54Q22 28 50 28Q78 28 78 54V94Z" fill="#3a1a12" stroke="#6e2a17" stroke-width="3"/><path d="M26 92Q24 70 34 58Q36 70 42 72Q40 52 54 38Q54 58 64 66Q68 62 68 54Q80 72 74 92Z" fill="#ff7a1f"/><path d="M36 92Q34 76 44 68Q46 78 50 78Q50 66 58 60Q58 72 64 78Q68 86 62 92Z" fill="#ffd23f"/>`;

/** Um copo de ouro da casa de Deus (Daniel 5.2–3). */
const copoOuro = `<g fill="#ffc928" ${EDGE('#a8700a')}><path d="M22 14H78Q78 54 50 56Q22 54 22 14Z"/><path d="M45 54H55L57 76H43Z"/><path d="M30 90Q30 76 50 76Q70 76 70 90Z"/></g><ellipse cx="50" cy="14" rx="28" ry="6" fill="#e59b0c" stroke="#a8700a" stroke-width="2"/><circle cx="50" cy="35" r="7" fill="#1c7ed6" stroke="#a8700a" stroke-width="2"/><circle cx="34" cy="32" r="3.500" fill="#e03131"/><circle cx="66" cy="32" r="3.500" fill="#e03131"/><path d="M30 22Q30 36 38 44" fill="none" stroke="#fff5c0" stroke-width="3" stroke-linecap="round"/>`;

export const DANIEL_ART = {
  copoOuro,
  verduras,
  banquete,
  estatuaSonho,
  estatuaOuro,
  fornalha,
};
