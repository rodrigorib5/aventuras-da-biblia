/**
 * Desenhos originais de "Moisés e o êxodo", no estilo dos demais: grade de
 * 100 x 100, sem contorno pesado. A aparência é ilustrativa, e Deus nunca é
 * desenhado.
 */
import { person } from './person';

const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

/** Moisés adulto: barba e cabelo escuros e o cajado curvo de pastor. */
const moises = `${person({
  robe: '#1f7a8c',
  trim: '#f2e2b3',
  hair: '#33211a',
  skin: '#c98e5e',
  style: 'short',
})}<path d="M40 52L60 92" stroke="#f2e2b3" stroke-width="6"/><path d="M33 31Q33 55 50 58Q67 55 67 31Q61 41 50 39Q39 41 33 31Z" fill="#33211a"/><path d="M45 42Q50 46 55 42" fill="none" stroke="#f2c9a4" stroke-width="2.5" stroke-linecap="round"/><path d="M84 94V30q0-9 7-9q6 0 6 7" fill="none" stroke="#7d4520" stroke-width="5" stroke-linecap="round"/>`;

/** Uma barba cheia, com a boca por cima. */
const beard = (color: string) =>
  `<path d="M33 31Q33 55 50 58Q67 55 67 31Q61 41 50 39Q39 41 33 31Z" fill="${color}"/><path d="M45 42Q50 46 55 42" fill="none" stroke="#f2c9a4" stroke-width="2.5" stroke-linecap="round"/>`;

const arao = `${person({
  robe: '#7a4fb0',
  trim: '#ffd02e',
  hair: '#4a3426',
  skin: '#c98e5e',
  style: 'band',
})}${beard('#4a3426')}`;

/** Os líderes do povo, diferentes pela roupa e pela barba. */
const lider1 = `${person({
  robe: '#8a5a33',
  trim: '#f6d9a8',
  hair: '#d9d4cc',
  skin: '#c98e5e',
  style: 'scarf',
})}${beard('#d9d4cc')}`;

const lider2 = `${person({
  robe: '#2f8a47',
  trim: '#fff0cf',
  hair: '#1f140f',
  skin: '#a9714a',
  style: 'curly',
})}${beard('#1f140f')}`;

const lider3 = `${person({
  robe: '#b5493b',
  trim: '#ffd9a0',
  hair: '#8a8078',
  skin: '#dba36f',
  style: 'short',
})}<path d="M39 40Q50 52 61 40Q56 45 50 43Q44 45 39 40Z" fill="#8a8078"/>`;

/** O rei, com o pano listrado na cabeça. */
const farao = `${person({
  robe: '#f6f1e3',
  trim: '#e8b100',
  hair: '#1c5f9e',
  skin: '#b47b52',
  style: 'short',
})}<path d="M31 27Q28 5 50 6Q72 5 69 27L80 56H66V24Q50 17 34 24V56H20Z" fill="#e8b100"/><path d="M34 12H66M31 20H36M64 20H69M27 34H34M66 34H73M23 45H34M66 45H77" stroke="#1c5f9e" stroke-width="3.5"/><path d="M45 47H55L53 58H47Z" fill="#1c5f9e"/><path d="M36 54Q50 66 64 54" fill="none" stroke="#e8b100" stroke-width="5" stroke-linecap="round"/>`;

const column = (x: number) =>
  `<rect x="${x}" y="36" width="9" height="56" fill="#f2dca8"/><path d="M${x - 2} 36q6.5-9 13 0Z" fill="#1c9ca8"/>`;

const palacio = `<path d="M4 92V34H96V92Z" fill="#d9ab55"/><path d="M1 24H99L96 34H4Z" fill="#c4863a"/><path d="M38 92V56a12 12 0 0 1 24 0V92Z" fill="#5b3215"/>${[8, 23, 68, 83].map(column).join('')}<path d="M1 92H99" stroke="#9a6a3a" stroke-width="5"/>`;

const joquebede = person({
  robe: '#a4533a',
  trim: '#f6d9a8',
  hair: '#2b1d16',
  skin: '#c98e5e',
  style: 'scarf',
});

/** A irmã é criança: a mesma figura, menor, com os pés no mesmo chão. */
const miria = `<g transform="translate(14 25.8) scale(.72)">${person({
  robe: '#e0a02e',
  trim: '#1c9ca8',
  hair: '#2b1d16',
  skin: '#c98e5e',
  style: 'braid',
})}</g>`;

const filhaFarao = `${person({
  robe: '#f6f1e3',
  trim: '#e8b100',
  hair: '#161018',
  skin: '#b47b52',
  style: 'long',
})}<path d="M32 21Q50 14 68 21" fill="none" stroke="#e8b100" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="16" r="4" fill="#1c9ca8"/><path d="M36 53Q50 66 64 53" fill="none" stroke="#e8b100" stroke-width="6" stroke-linecap="round"/><path d="M41 56Q50 63 59 56" fill="none" stroke="#1c9ca8" stroke-width="3" stroke-linecap="round"/>`;

const weave = `<path d="M14 56H86L76 88Q50 94 24 88Z" fill="#c9924f" stroke="#7d4520" stroke-width="4" ${ROUND}/><path d="M18 68H82M21 79H79M32 58L37 90M50 58V92M68 58L63 90" fill="none" stroke="#7d4520" stroke-width="3"/>`;

/** O cesto vazio, escuro por dentro: passado com betume (Êxodo 2.3). */
const cesto = `<ellipse cx="50" cy="56" rx="37" ry="12" fill="#3a2a20" stroke="#7d4520" stroke-width="4"/>${weave}`;

const cestoBebe = `<ellipse cx="50" cy="56" rx="37" ry="12" fill="#3a2a20" stroke="#7d4520" stroke-width="4"/><path d="M26 58Q32 38 56 42Q76 44 76 58Z" fill="#f6f1e3" stroke="#c9bfa4" stroke-width="2"/><circle cx="38" cy="42" r="14" fill="#d9a273"/><path d="M34 29q6-4 9 2" fill="none" stroke="#33211a" stroke-width="3" stroke-linecap="round"/><path d="M31 41q3 3 6 0M42 41q3 3 6 0" fill="none" stroke="#2b1d1a" stroke-width="2" stroke-linecap="round"/><path d="M36 49q3 2 6 0" fill="none" stroke="#2b1d1a" stroke-width="2" stroke-linecap="round"/>${weave}`;

const reed = (x: number, top: number, lean: number) =>
  `<path d="M${x} 96Q${x + lean / 3} 60 ${x + lean} ${top}" fill="none" stroke="#2f8a47" stroke-width="5" stroke-linecap="round"/>`;
const cattail = (x: number, y: number) =>
  `<rect x="${x - 4}" y="${y}" width="8" height="20" rx="4" fill="#8a5a33"/>`;

const juncos = `${reed(24, 24, -8)}${reed(40, 10, -2)}${reed(58, 18, 4)}${reed(74, 30, 9)}${reed(32, 48, -18)}${reed(66, 52, 20)}${cattail(16, 24)}${cattail(38, 10)}${cattail(62, 18)}${cattail(83, 30)}`;

const palmeira = `<ellipse cx="50" cy="94" rx="24" ry="4" fill="#0b3d1a" opacity=".22"/><path d="M46 94Q44 62 54 34" fill="none" stroke="#9a6a3a" stroke-width="10" stroke-linecap="round"/><path d="M45 78h9M46 64h9M48 50h9" stroke="#7a4a2a" stroke-width="3"/><g fill="#2f9e44"><path d="M54 34Q30 14 8 34Q34 28 54 34Z"/><path d="M54 34Q78 10 96 32Q72 27 54 34Z"/><path d="M54 34Q36 36 24 58Q44 40 54 34Z"/><path d="M54 34Q76 36 84 58Q68 40 54 34Z"/><path d="M54 34Q40 8 54 4Q62 16 54 34Z"/></g><circle cx="50" cy="38" r="5" fill="#a8622f"/><circle cx="60" cy="38" r="5" fill="#a8622f"/>`;

const piramide = `<ellipse cx="50" cy="88" rx="47" ry="5" fill="#7a5a20" opacity=".25"/><path d="M50 14L94 86H6Z" fill="#e6c069"/><path d="M50 14L94 86H62Z" fill="#c99d48"/><path d="M28 50H65M17 68H69" stroke="#b9893a" stroke-width="2.5"/>`;

const jarro = `<path d="M38 20H62L58 34Q82 46 80 66Q76 92 50 92Q24 92 20 66Q18 46 42 34Z" fill="#c46a3c" stroke="#7d3a1c" stroke-width="4" ${ROUND}/><path d="M38 20H62" stroke="#7d3a1c" stroke-width="7" stroke-linecap="round"/><path d="M39 30Q22 26 24 46M61 30Q78 26 76 46" fill="none" stroke="#7d3a1c" stroke-width="5" stroke-linecap="round"/><path d="M26 62H74" stroke="#f2d3a0" stroke-width="5"/>`;

/** As pessoas da saída: a mesma figura, com outra roupa e o que levam. */
const miriaAdulta = person({
  robe: '#e0a02e',
  trim: '#1c9ca8',
  hair: '#2b1d16',
  skin: '#c98e5e',
  style: 'braid',
});

const maeBebe = `${person({
  robe: '#5c6bc0',
  trim: '#f6d9a8',
  hair: '#2b1d16',
  skin: '#b47b52',
  style: 'scarf',
})}<g transform="rotate(-18 50 66)"><ellipse cx="50" cy="66" rx="22" ry="11" fill="#f6f1e3" stroke="#c9bfa4" stroke-width="2"/><circle cx="33" cy="64" r="9" fill="#d9a273"/><path d="M29 63q2 2 4 0M36 63q2 2 4 0" fill="none" stroke="#2b1d1a" stroke-width="1.5"/></g>`;

const avo = `${person({
  robe: '#6d7a3a',
  trim: '#fff0cf',
  hair: '#ecebe6',
  skin: '#c98e5e',
  style: 'short',
})}${beard('#ecebe6')}<path d="M82 94V42q0-9 7-8" fill="none" stroke="#7d4520" stroke-width="5" stroke-linecap="round"/>`;

/** Alguém de outro povo que saiu junto (Êxodo 12.38). */
const outroPovo = `${person({
  robe: '#c2416b',
  trim: '#ffd02e',
  hair: '#161018',
  skin: '#7a4a32',
  style: 'band',
})}<circle cx="82" cy="70" r="12" fill="#d8b98a" stroke="#7d4520" stroke-width="3"/>`;

/** Boi e cabra olham para a esquerda, como os outros bichos. */
const legs = (xs: number[], color: string) =>
  `<path d="${xs.map((x) => `M${x} 68V90`).join('')}" stroke="${color}" stroke-width="8" stroke-linecap="round"/>`;

const boi = `${legs([38, 50, 72, 84], '#7a4a2a')}<rect x="28" y="40" width="64" height="36" rx="18" fill="#a8622f"/><path d="M90 50q8 8 4 24" fill="none" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/><path d="M16 30Q4 26 8 14M40 30Q52 26 48 14" fill="none" stroke="#f2e2b3" stroke-width="6" stroke-linecap="round"/><ellipse cx="28" cy="44" rx="18" ry="20" fill="#b3743f"/><ellipse cx="28" cy="56" rx="13" ry="9" fill="#f2c9a4"/><circle cx="21" cy="40" r="3" fill="#2b1d1a"/><circle cx="35" cy="40" r="3" fill="#2b1d1a"/><circle cx="23" cy="56" r="2" fill="#7a4a2a"/><circle cx="33" cy="56" r="2" fill="#7a4a2a"/>`;

const cabra = `${legs([40, 52, 70, 80], '#8a8078')}<rect x="32" y="46" width="56" height="30" rx="15" fill="#e8e2d6" stroke="#a89f90" stroke-width="3"/><path d="M84 50l10-10" stroke="#e8e2d6" stroke-width="7" stroke-linecap="round"/><path d="M26 28Q22 10 40 8M36 30Q40 18 52 18" fill="none" stroke="#7d4520" stroke-width="5" stroke-linecap="round"/><path d="M14 36Q24 22 40 34L44 56Q30 66 16 54Z" fill="#e8e2d6" stroke="#a89f90" stroke-width="3"/><circle cx="26" cy="40" r="3" fill="#2b1d1a"/><path d="M22 60l4 14 6-13Z" fill="#a89f90"/>`;

/** Roupas dobradas, uma sobre a outra. */
const roupa = [
  [66, '#2f74d0'],
  [46, '#e0a02e'],
  [26, '#b5493b'],
]
  .map(
    ([y, color]) =>
      `<rect x="14" y="${y}" width="72" height="20" rx="8" fill="${color}"/><path d="M22 ${Number(y) + 10}H78" stroke="#fff0cf" stroke-width="3" stroke-dasharray="6 5"/>`,
  )
  .join('');

/** O mar aberto: um caminho seco entre duas paredes de água. */
const mar = `<path d="M36 34H64L82 94H18Z" fill="#e6cf9a"/><path d="M2 22Q14 10 24 20Q32 12 40 32L22 94H2Z" fill="#2b86d9"/><path d="M98 22Q86 10 76 20Q68 12 60 32L78 94H98Z" fill="#2b86d9"/><path d="M8 34Q16 30 22 36M6 54Q15 50 24 56M6 74Q12 70 20 76M92 34Q84 30 78 36M94 54Q85 50 76 56M94 74Q88 70 80 76" fill="none" stroke="#c9ecff" stroke-width="4" stroke-linecap="round"/><path d="M42 50h6M54 64h7M40 78h8" stroke="#c4a86c" stroke-width="3" stroke-linecap="round"/>`;

/** Um monte de pedra: o Horebe (Êxodo 3.1). */
const monte = `<path d="M2 92L36 30Q50 6 64 30L98 92Z" fill="#a9805f" ${ROUND}/><path d="M50 16Q58 18 64 30L98 92H68Z" fill="#8a6348"/><path d="M36 30Q50 6 64 30Q57 38 50 31Q43 38 36 30Z" fill="#d3b598"/>`;

/** Só o fogo: sem rosto, mão ou figura (Deus não é desenhado). */
const chamas = `<path d="M50 3Q63 18 61 31Q72 24 76 13Q87 31 80 46Q91 43 96 33Q99 63 83 79Q69 93 50 93Q31 93 17 79Q1 63 4 33Q9 43 20 46Q13 31 24 13Q28 24 39 31Q37 18 50 3Z" fill="#f76707"/><path d="M50 21Q61 36 58 47Q68 41 70 33Q83 56 71 74Q62 87 50 87Q38 87 29 74Q17 56 30 33Q32 41 42 47Q39 36 50 21Z" fill="#ffc928"/>`;

/** O arbusto que pegava fogo: as folhas continuam verdes. */
const sarca = `${chamas}<path d="M50 92V70" stroke="#7d4520" stroke-width="5" stroke-linecap="round"/><circle cx="31" cy="68" r="17" fill="#2b8a3e"/><circle cx="69" cy="69" r="17" fill="#2b8a3e"/><circle cx="50" cy="56" r="21" fill="#40b85a"/><circle cx="41" cy="50" r="6" fill="#5cc76b"/>`;

const sandal = (x: number, turn: number) =>
  `<g transform="rotate(${turn} ${x} 55)"><ellipse cx="${x}" cy="55" rx="17" ry="34" fill="#b3743f" stroke="#7d4520" stroke-width="4"/><path d="M${x - 16} 48L${x} 30L${x + 16} 48M${x - 15} 70L${x + 15} 62" fill="none" stroke="#5f3518" stroke-width="5" ${ROUND}/></g>`;

const sandalias = `${sandal(30, -10)}${sandal(70, 10)}`;

const cajado = `<path d="M38 94L54 30Q58 8 74 12Q88 18 80 34" fill="none" stroke="#7d4520" stroke-width="10" ${ROUND}/><path d="M42 80L53 36" stroke="#b3743f" stroke-width="3" stroke-linecap="round"/>`;

const rio = `<path d="M2 34Q26 24 50 36T98 34V72Q74 84 50 72T2 74Z" fill="#3d9bd9"/><path d="M2 34Q26 24 50 36T98 34M2 74Q26 62 50 72T98 72" fill="none" stroke="#2f8a47" stroke-width="7" ${ROUND}/><path d="M16 50h14M56 56h16M34 62h10M72 48h10" stroke="#c9ecff" stroke-width="4" stroke-linecap="round"/>`;

/** Uma lamparina de barro acesa. */
const luz = `<circle cx="66" cy="34" r="28" fill="#ffd43b" opacity=".3"/><path d="M66 12Q82 34 76 46Q70 56 60 50Q50 40 66 12Z" fill="#f76707"/><path d="M66 28Q74 42 66 50Q58 42 66 28Z" fill="#ffc928"/><path d="M10 58Q40 48 76 56Q72 82 42 82Q14 80 10 58Z" fill="#c46a3c" stroke="#7d3a1c" stroke-width="4" ${ROUND}/><path d="M36 82L30 92H58L50 82" fill="#a4533a"/>`;

/** Pão chato e redondo, sem fermento. */
const pao = `<ellipse cx="50" cy="60" rx="44" ry="24" fill="#c99348"/><ellipse cx="50" cy="55" rx="44" ry="22" fill="#e8bd6e" stroke="#a8722f" stroke-width="3"/><path d="M28 50h4M46 44h4M64 48h4M36 62h4M56 60h4M74 58h4" stroke="#a8722f" stroke-width="5" stroke-linecap="round"/>`;

const house = (wall: string, roof: string, window: string) =>
  `<path d="M14 92V30H86V92Z" fill="${wall}"/><path d="M8 22H92V34H8Z" fill="${roof}"/><path d="M56 92V60H74V92Z" fill="#5b3215"/><rect x="24" y="46" width="22" height="22" rx="3" fill="${window}"/><path d="M35 46V68M24 57H46" stroke="${roof}" stroke-width="3"/>`;

const casaAcesa = house('#c9a873', '#8a5a33', '#ffd43b');
const casaApagada = house('#5f5873', '#3f3a55', '#232038');

/** A família da Páscoa; a saída usa as mesmas figuras. */
const mae = person({
  robe: '#1c7f6b',
  trim: '#f6d9a8',
  hair: '#2b1d16',
  skin: '#b47b52',
  style: 'scarf',
});

const pai = `${person({
  robe: '#9c5b2e',
  trim: '#ffd9a0',
  hair: '#24170f',
  skin: '#b47b52',
  style: 'short',
})}${beard('#24170f')}`;

const filho = `<g transform="translate(16 30) scale(.68)">${person({
  robe: '#2f74d0',
  trim: '#ffd02e',
  hair: '#24170f',
  skin: '#b47b52',
  style: 'curly',
})}</g>`;

/** O jarro, na cor da prata. */
const jarroPrata = jarro
  .replace('#c46a3c', '#d5dce3')
  .replaceAll('#7d3a1c', '#6b7785')
  .replace('#f2d3a0', '#ffffff');

/** A coluna que guia: só nuvem e só fogo, sem rosto nem forma de gente. */
const puffs = (color: string, places: number[][]) =>
  `<g fill="${color}">${places
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
    .join('')}</g>`;

const colunaNuvem = `${puffs('#cfdcf0', [
  [38, 88, 12],
  [61, 87, 13],
  [50, 82, 14],
  [40, 72, 11],
  [60, 69, 12],
  [50, 62, 13],
  [39, 53, 11],
  [59, 49, 12],
  [48, 42, 13],
  [61, 33, 11],
  [41, 27, 11],
  [53, 21, 13],
  [45, 13, 10],
  [58, 11, 9],
])}${puffs('#fff', [
  [44, 84, 9],
  [56, 75, 9],
  [45, 65, 9],
  [54, 55, 8],
  [44, 46, 9],
  [54, 36, 9],
  [47, 25, 9],
  [54, 15, 7],
])}`;

const colunaFogo = `<path d="M50 2Q66 16 60 30Q76 34 68 50Q80 66 70 80Q68 97 50 98Q32 97 30 80Q20 66 32 50Q24 34 40 30Q34 16 50 2Z" fill="#f76707"/><path d="M50 24Q62 36 56 48Q68 62 60 76Q60 93 50 94Q40 93 40 76Q32 62 44 48Q38 36 50 24Z" fill="#ffc928"/><path d="M50 56Q58 68 54 80Q54 90 50 90Q46 90 46 80Q42 68 50 56Z" fill="#fff3bf"/>`;

/** O chão do mar, seco e rachado. */
const terraSeca = `<path d="M4 66Q50 42 96 66Q90 90 50 90Q10 90 4 66Z" fill="#e6cf9a" stroke="#b9934f" stroke-width="4" ${ROUND}/><path d="M28 62l10 8-5 9M66 58l-8 11 10 8M46 76h10" fill="none" stroke="#b9934f" stroke-width="3" ${ROUND}/>`;

const agua = `<rect x="6" y="26" width="88" height="66" rx="16" fill="#2b86d9"/><path d="M14 44q9-9 18 0t18 0t18 0t18 0M14 61q9-9 18 0t18 0t18 0t18 0M14 78q9-9 18 0t18 0t18 0t18 0" fill="none" stroke="#c9ecff" stroke-width="5" stroke-linecap="round"/>`;

export const MOISES_ART = {
  rio,
  luz,
  pao,
  casaAcesa,
  casaApagada,
  mae,
  pai,
  filho,
  arao,
  lider1,
  lider2,
  lider3,
  farao,
  palacio,
  monte,
  chamas,
  sarca,
  sandalias,
  cajado,
  moises,
  joquebede,
  miria,
  filhaFarao,
  cesto,
  cestoBebe,
  juncos,
  palmeira,
  piramide,
  jarro,
  mar,
  miriaAdulta,
  maeBebe,
  avo,
  outroPovo,
  boi,
  cabra,
  roupa,
  jarroPrata,
  colunaNuvem,
  colunaFogo,
  terraSeca,
  agua,
};
