/**
 * Desenhos originais das pessoas de "Daniel, fiel a Deus", do SVG escrito aqui
 * ao WebP em public/art: node scripts/make-art-daniel.ts
 *
 * Quadro de 400 x 400, pés em y = 374, sem sombra (a cena põe a dela). Jovens
 * ocupam 0,82 da altura e reis 0,9. Para trocar um deles por uma ilustração,
 * basta substituir o WebP de mesmo nome. A aparência é ilustrativa.
 */
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LINE = '#4a2718';
const OUTLINE = `stroke="${LINE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const GOLD = '#f2b632';

/** Duas cores de um mesmo pano: a clara e a da dobra. */
type Cloth = [light: string, dark: string];

const path = (d: string, fill: string, extra = OUTLINE) =>
  `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d: string, color = LINE, width = 4) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const oval = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  extra = '',
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;

/** Um olho grande, com brilho. */
const eye = (x: number, y: number) =>
  oval(x, y, 12.5, 15, '#fff', `stroke="${LINE}" stroke-width="3"`) +
  circle(x + 1, y + 2, 9.5, '#6b3a1c') +
  circle(x + 1, y + 2, 5.5, '#22120a') +
  circle(x + 4.5, y - 2.5, 3.8, '#fff') +
  circle(x - 2.5, y + 6, 1.8, '#fff');

/** Olhos, sobrancelhas, nariz, bochechas e boca, com o meio do rosto em (200, y). */
function face(y: number, brows: string, smile = true): string {
  return [
    eye(177, y),
    eye(223, y),
    line(`M162 ${y - 23}Q176 ${y - 31} 190 ${y - 23}`, brows, 6),
    line(`M210 ${y - 23}Q224 ${y - 31} 238 ${y - 23}`, brows, 6),
    line(`M197 ${y + 13}Q192 ${y + 23} 202 ${y + 23}`, '#a9603a', 3.5),
    oval(157, y + 22, 12, 8, '#e8644a', 'opacity=".35"'),
    oval(243, y + 22, 12, 8, '#e8644a', 'opacity=".35"'),
    smile
      ? path(
          `M180 ${y + 31}Q200 ${y + 36} 220 ${y + 31}Q215 ${y + 49} 200 ${y + 49}Q185 ${y + 49} 180 ${y + 31}Z`,
          '#8a2f22',
          `stroke="${LINE}" stroke-width="3" stroke-linejoin="round"`,
        ) +
        path(
          `M190 ${y + 45}Q200 ${y + 39} 210 ${y + 45}Q200 ${y + 50} 190 ${y + 45}Z`,
          '#f08a7a',
          '',
        )
      : line(`M186 ${y + 36}Q200 ${y + 43} 214 ${y + 36}`, LINE, 4),
  ].join('');
}

const sandal = (x: number, skin: string) =>
  path(
    `M${x - 17} 366Q${x - 18} 352 ${x} 352Q${x + 18} 352 ${x + 17} 366Z`,
    skin,
  ) +
  path(
    `M${x - 21} 364H${x + 21}Q${x + 23} 374 ${x + 14} 374H${x - 14}Q${x - 23} 374 ${x - 21} 364Z`,
    '#8a5128',
  ) +
  line(`M${x - 14} 358L${x} 364L${x + 14} 358`, '#8a5128', 5);

/** Um braço com a manga; a mão fica em (hx, hy). */
function arm(
  side: -1 | 1,
  hx: number,
  hy: number,
  [light]: Cloth,
  skin: string,
  top = 192,
): string {
  const sx = 200 + side * 34;
  const elbow = [200 + side * 66, (top + hy) / 2 + 12];
  const sleeve = `M${sx} ${top + 14}Q${elbow[0]} ${elbow[1]} ${hx - side * 4} ${hy - 8}`;
  return (
    line(sleeve, LINE, 34) +
    line(sleeve, light, 26) +
    circle(hx, hy, 14, skin, `stroke="${LINE}" stroke-width="4"`)
  );
}

interface Youth {
  skin: string;
  brows: string;
  /** Atrás da cabeça (cabelo comprido). */
  back?: string;
  /** Por cima da cabeça: cabelo e o que vai nele. */
  head: string;
  robe: Cloth;
  belt: string;
  trim: string;
  /** Onde ficam as mãos. */
  left: [number, number];
  right: [number, number];
  /** O que ele segura, por cima de tudo. */
  held?: string;
}

/** Um rapaz de pé, de frente: cabeça grande e corpo inteiro. */
function youth(y: Youth): string {
  const [light, dark] = y.robe;
  return [
    y.back ?? '',
    // Pernas e sandálias.
    path('M170 312H192V360H170Z', y.skin),
    path('M208 312H230V360H208Z', y.skin),
    sandal(180, y.skin),
    sandal(220, y.skin),
    // Pescoço.
    path('M185 164H215V196Q200 206 185 196Z', y.skin),
    // A túnica, com a sombra de um lado.
    path('M165 190Q200 178 235 190L256 326Q200 344 144 326Z', light),
    path('M222 190L235 190L256 326Q240 332 226 334Z', dark, ''),
    line('M168 290L160 325M232 290L241 325', dark, 5),
    line('M148 317Q200 334 252 317', y.trim, 8),
    path('M187 188L200 214L213 188', y.skin),
    line('M183 190L200 220L217 190', y.trim, 7),
    // O cinto, com as pontas caídas.
    path('M157 248Q200 262 243 248L246 266Q200 280 154 266Z', y.belt),
    path('M168 268L178 270L176 304L162 300Z', y.belt),
    arm(-1, ...y.left, y.robe, y.skin),
    arm(1, ...y.right, y.robe, y.skin),
    // Cabeça e rosto.
    oval(140, 126, 11, 15, y.skin, `stroke="${LINE}" stroke-width="4"`),
    oval(260, 126, 11, 15, y.skin, `stroke="${LINE}" stroke-width="4"`),
    path(
      'M141 110Q143 58 200 58Q257 58 259 110Q262 150 236 168Q218 180 200 180Q182 180 164 168Q138 150 141 110Z',
      y.skin,
    ),
    face(120, y.brows),
    y.head,
    y.held ?? '',
  ].join('');
}

const curls = (color: string, spots: [number, number, number][]) =>
  spots
    .map(([x, y, r]) =>
      circle(x, y, r, color, `stroke="${LINE}" stroke-width="3.5"`),
    )
    .join('');

const DANIEL: Youth = {
  skin: '#f0b47e',
  brows: '#4a2a14',
  head:
    path(
      'M139 122Q128 66 168 54Q190 40 222 50Q266 56 262 122Q256 108 250 92Q232 98 214 84Q206 96 184 94Q196 84 196 76Q178 94 152 96Q144 106 139 122Z',
      '#5a3018',
    ) + line('M168 66Q186 56 204 60M222 62Q240 70 246 84', '#8a5530', 5),
  robe: ['#2f7fd6', '#1f5ea8'],
  belt: GOLD,
  trim: GOLD,
  left: [142, 268],
  right: [266, 232],
};

const WHITE = '#f1eee8';

/** Daniel em Daniel 5 e 6, já velho: o mesmo manto azul. */
const DANIEL_OLD: Youth = {
  ...DANIEL,
  brows: '#9b958c',
  head:
    path(
      'M139 122Q128 66 168 54Q190 40 222 50Q266 56 262 122Q256 108 250 92Q232 98 214 84Q206 96 184 94Q196 84 196 76Q178 94 152 96Q144 106 139 122Z',
      WHITE,
    ) +
    line('M168 66Q186 56 204 60M222 62Q240 70 246 84', '#c9c3b8', 5) +
    // A barba, em volta da boca, e o bigode.
    path(
      'M144 130Q146 196 200 212Q254 196 256 130Q246 164 226 168Q214 178 200 178Q186 178 174 168Q154 164 144 130Z',
      WHITE,
    ) +
    path(
      'M172 154Q188 140 200 148Q212 140 228 154Q214 160 200 152Q186 160 172 154Z',
      WHITE,
    ) +
    line('M182 196q10 6 18 2M206 194q8 2 14-6', '#c9c3b8', 4),
};

const SADRAQUE: Youth = {
  skin: '#c98554',
  brows: '#1e120c',
  head:
    curls('#2b1a12', [
      [145, 100, 16],
      [150, 78, 18],
      [168, 62, 19],
      [192, 55, 20],
      [218, 57, 20],
      [240, 68, 19],
      [253, 86, 17],
      [257, 108, 15],
      [172, 78, 13],
      [198, 74, 13],
      [225, 78, 13],
    ]) +
    // A faixa na testa, amarrada de lado.
    path('M141 92Q200 70 259 92L260 106Q200 86 140 106Z', '#e8642c') +
    path('M256 96L282 108L272 118L254 106Z', '#e8642c') +
    circle(200, 85, 6, '#ffe27a', `stroke="${LINE}" stroke-width="3"`),
  robe: ['#3f9e4d', '#2a7436'],
  belt: '#e8642c',
  trim: '#ffe27a',
  left: [138, 264],
  right: [262, 264],
};

const MESAQUE: Youth = {
  skin: '#e3a06c',
  brows: '#7a3a18',
  head:
    curls('#8a4520', [
      [146, 108, 12],
      [144, 124, 9],
      [254, 108, 12],
      [256, 124, 9],
    ]) +
    // O turbante, enrolado.
    path(
      'M138 100Q130 48 184 36Q238 24 262 62Q272 82 262 100Q232 82 200 82Q166 82 138 100Z',
      '#8e3f9e',
    ) +
    line('M146 78Q196 40 256 68M158 90Q206 58 262 82', '#c57ad4', 6) +
    path('M189 58L200 46L211 58L200 72Z', '#4fd0d8'),
  robe: ['#e6a526', '#b57c12'],
  belt: '#8e3f9e',
  trim: '#8e3f9e',
  left: [160, 250],
  right: [262, 268],
};

const ABEDENEGO: Youth = {
  skin: '#eab080',
  brows: '#2a1a10',
  back: path(
    'M144 90Q126 126 134 158Q148 170 164 156L236 156Q252 170 266 158Q274 126 256 90Z',
    '#33231a',
  ),
  head:
    path(
      'M141 118Q138 80 160 70L240 70Q262 80 259 118Q250 100 244 90Q220 96 200 88Q180 96 156 90Q148 102 141 118Z',
      '#33231a',
    ) +
    // O barrete chato, com a borda.
    path('M152 76L158 42Q200 30 242 42L248 76Q200 62 152 76Z', '#1f9a94') +
    path('M148 72Q200 56 252 72L252 86Q200 70 148 86Z', '#f6e3bd') +
    line('M170 46Q200 40 230 46', '#7fd6d0', 5),
  robe: ['#c65535', '#963a22'],
  belt: '#1f9a94',
  trim: '#f6e3bd',
  left: [142, 268],
  right: [236, 240],
};

/** Daniel orando: de joelhos, de mãos juntas e olhos fechados. */
function praying(y: Youth): string {
  const [light, dark] = y.robe;
  const closed = (x: number) => line(`M${x - 11} 122Q${x} 132 ${x + 11} 122`);
  // A cabeça de Daniel, com os olhos fechados no lugar dos abertos.
  const head = youth(y)
    .split(oval(140, 126, 11, 15, y.skin, `stroke="${LINE}" stroke-width="4"`))
    .at(-1)!
    // Orando, a boca fica fechada.
    .replace(face(120, y.brows), face(120, y.brows, false))
    .replace(eye(177, 120), closed(177))
    .replace(eye(223, 120), closed(223));
  return [
    // Os pés, atrás, e a túnica espalhada em volta dos joelhos.
    path('M252 356Q290 350 292 368Q286 376 258 374Z', y.skin),
    path('M284 352Q298 360 292 374H276Q270 362 284 352Z', '#8a5128'),
    path(
      'M165 250Q200 238 235 250L252 316Q286 330 282 360Q270 374 200 374Q122 374 118 358Q116 326 148 316Z',
      light,
    ),
    path('M222 250L235 250L252 316Q282 330 280 352Q252 368 236 368Z', dark, ''),
    line('M134 362Q200 372 268 362', y.trim, 8),
    line('M150 324Q196 312 204 344', dark, 5),
    path('M157 308Q200 320 243 308L246 324Q200 336 154 324Z', y.belt),
    path('M185 224H215V256Q200 266 185 256Z', y.skin),
    line('M183 250L200 280L217 250', y.trim, 7),
    // Os braços, com as mãos juntas no peito.
    ...[-1, 1].flatMap((side) => {
      const sleeve = `M${200 + side * 33} 264Q${200 + side * 68} 316 ${200 + side * 14} 300`;
      return [line(sleeve, LINE, 34), line(sleeve, light, 26)];
    }),
    path(
      'M200 260Q214 268 214 300Q208 310 200 306Q192 310 186 300Q186 268 200 260Z',
      y.skin,
    ),
    line('M200 266V304', LINE, 3),
    `<g transform="translate(0 60)">${oval(140, 126, 11, 15, y.skin, `stroke="${LINE}" stroke-width="4"`)}${head}</g>`,
  ].join('');
}

/** Alguém curvado até o chão, de lado. */
function bowed(): string {
  const skin = '#d99a68';
  return [
    path('M92 350Q70 352 72 374H110Z', '#8a5128'),
    // As costas dobradas sobre os joelhos.
    path(
      'M88 374Q78 290 150 268Q226 250 268 316Q282 340 270 362L262 374Z',
      '#a58a63',
    ),
    path('M96 374Q96 330 140 322Q190 340 200 374Z', '#8a7050', ''),
    line('M168 268Q196 310 190 372', '#c96b3a', 14),
    // A cabeça, com o pano, quase no chão.
    circle(294, 342, 31, skin, `stroke="${LINE}" stroke-width="4"`),
    path(
      'M262 336Q262 300 302 304Q332 310 326 340Q302 322 282 330Q278 350 284 372Q262 366 262 336Z',
      '#7d5a3a',
    ),
    line('M305 345q8 5 14 0', LINE, 4),
    // O braço estendido no chão.
    line('M232 316Q262 372 344 362', LINE, 30),
    line('M232 316Q262 372 344 362', '#a58a63', 22),
    circle(354, 361, 13, skin, `stroke="${LINE}" stroke-width="4"`),
  ].join('');
}

interface King {
  skin: string;
  hair: string;
  robe: Cloth;
  cape: string;
  /** Cabelo atrás das orelhas e junto delas. */
  sides: [number, number, number][];
  /** A barba, por cima do rosto, com o bigode e a boca. */
  beard: string;
  /** A coroa ou a faixa. */
  head: string;
  /** O que ele segura, atrás do braço. */
  held?: string;
  /** Onde fica a mão direita (a do cetro). */
  right: [number, number];
}

/** Um rei de pé: capa, manto com a faixa de ouro e sandálias. */
function ruler(k: King): string {
  const { skin, robe, cape, hair } = k;
  return [
    // A capa, atrás.
    path('M160 186Q110 220 100 348Q200 372 300 348Q290 220 240 186Z', cape),
    line('M104 340Q200 362 296 340', GOLD, 9),
    sandal(176, skin),
    sandal(224, skin),
    path('M162 190Q200 178 238 190L262 354Q200 370 138 354Z', robe[0]),
    path('M224 190L238 190L262 354Q246 359 232 361Z', robe[1], ''),
    path('M187 212H213L220 362H180Z', GOLD),
    ...[244, 280, 316, 348].map((y) =>
      path(`M200 ${y - 11}L209 ${y}L200 ${y + 11}L191 ${y}Z`, cape),
    ),
    line('M140 344Q200 362 260 344', GOLD, 9),
    path('M154 250Q200 264 246 250L248 268Q200 282 152 268Z', cape),
    k.held ?? '',
    arm(-1, 146, 262, robe, skin),
    arm(1, ...k.right, robe, skin),
    // Cabelo atrás, orelhas e rosto.
    curls(hair, k.sides),
    path(
      'M149 100Q151 72 200 72Q249 72 251 100Q254 146 232 166Q218 178 200 178Q182 178 168 166Q146 146 149 100Z',
      skin,
    ),
    face(120, hair, false),
    k.beard,
    k.head,
  ].join('');
}

const SIDES: [number, number, number][] = [
  [146, 118, 16],
  [142, 142, 16],
  [254, 118, 16],
  [258, 142, 16],
];

/** O bigode, a boca e os fios de uma barba curta. */
const shortBeard = (color: string, strands: string) =>
  path(
    'M149 128Q152 188 200 196Q248 188 251 128Q242 156 224 154Q200 146 176 154Q158 156 149 128Z',
    color,
  ) +
  path(
    'M170 156Q186 144 200 154Q214 144 230 156Q216 166 200 158Q184 166 170 156Z',
    color,
  ) +
  line('M189 167Q200 173 211 167', '#e58a74', 4) +
  line('M170 176q6 5 12 0M218 176q6 5 12 0M192 186q8 5 16 0', strands, 3);

/** O rei Nabucodonosor: coroa alta, barba longa em cachos, manto e cetro. */
function nabucodonosor(): string {
  const beard = '#2e1d14';
  const beardCurls: [number, number, number][] = [
    [157, 150, 13],
    [243, 150, 13],
    [160, 170, 14],
    [240, 170, 14],
    [176, 178, 14],
    [224, 178, 14],
    [170, 196, 14],
    [200, 188, 15],
    [230, 196, 14],
    [186, 208, 15],
    [214, 208, 15],
    [200, 224, 15],
  ];
  return ruler({
    skin: '#d2915f',
    hair: beard,
    robe: ['#a5293a', '#7a1a28'],
    cape: '#2d3f8f',
    sides: SIDES,
    right: [288, 232],
    held: [
      // O cetro, na mão dele.
      line('M290 132V356', LINE, 13),
      line('M290 132V356', GOLD, 7),
      circle(290, 122, 14, '#ffd24a', `stroke="${LINE}" stroke-width="4"`),
      circle(290, 122, 5, '#4fd0d8'),
    ].join(''),
    beard: [
      curls(beard, beardCurls),
      // O bigode e a boca, por cima da barba.
      path(
        'M170 152Q186 140 200 150Q214 140 230 152Q216 164 200 156Q184 164 170 152Z',
        beard,
      ),
      line('M189 166Q200 171 211 166', '#e58a74', 4),
      line('M168 176q6 5 12 0M220 176q6 5 12 0M192 204q8 6 16 0', '#6b4a34', 3),
    ].join(''),
    head: [
      // A coroa alta, em andares.
      path('M152 90L162 22Q200 8 238 22L248 90Q200 74 152 90Z', '#ffc928'),
      line('M160 44Q200 30 240 44M157 66Q200 52 243 66', '#b5790a', 5),
      path('M148 82Q200 66 252 82L252 96Q200 80 148 96Z', GOLD),
      ...[174, 200, 226].map((x, i) =>
        circle(
          x,
          i === 1 ? 54 : 57,
          6.5,
          i === 1 ? '#e03131' : '#1c7ed6',
          `stroke="${LINE}" stroke-width="2.5"`,
        ),
      ),
    ].join(''),
  });
}

/** O rei Belsazar: faixa de ouro na cabeça e barba curta, sem cetro. */
function belsazar(): string {
  const hair = '#3a2418';
  return ruler({
    skin: '#e0a472',
    hair,
    robe: ['#7b3fa0', '#572a74'],
    cape: '#1d7a74',
    sides: SIDES,
    right: [254, 262],
    beard: shortBeard(hair, '#7a5238'),
    head: [
      path(
        'M147 108Q140 58 200 56Q260 58 253 108Q240 82 200 82Q160 82 147 108Z',
        hair,
      ),
      path('M147 84Q200 62 253 84L254 102Q200 80 146 102Z', '#ffc928'),
      circle(200, 82, 8, '#e03131', `stroke="${LINE}" stroke-width="3"`),
    ].join(''),
  });
}

/** O rei Dario: coroa baixa de pontas e barba grisalha. */
function dario(): string {
  const hair = '#8d8780';
  return ruler({
    skin: '#d9a06e',
    hair,
    robe: ['#2e8b57', '#1f6440'],
    cape: '#8e2f3c',
    sides: SIDES,
    right: [254, 262],
    beard: shortBeard(hair, '#e8e4dc'),
    head: [
      path(
        'M149 100Q148 66 200 64Q252 66 251 100Q238 82 200 82Q162 82 149 100Z',
        hair,
      ),
      path(
        'M146 86L142 38L172 60L200 30L228 60L258 38L254 86Q200 70 146 86Z',
        '#ffc928',
      ),
      line('M150 76Q200 62 250 76', '#b5790a', 5),
      ...[
        [142, 36],
        [200, 28],
        [258, 36],
      ].map(([x, y]) =>
        circle(x, y, 7, '#4fd0d8', `stroke="${LINE}" stroke-width="3"`),
      ),
    ].join(''),
  });
}

/** Um rapaz menor, com os pés em (x, y): para o grupo. */
const at = (x: number, y: number, scale: number, drawing: string) =>
  `<g transform="translate(${x} ${y}) scale(${scale}) translate(-200 -374)">${drawing}</g>`;

const drawings: Record<string, string> = {
  daniel: youth(DANIEL),
  danielOrando: praying(DANIEL),
  danielIdoso: youth(DANIEL_OLD),
  danielIdosoOrando: praying(DANIEL_OLD),
  curvado: bowed(),
  sadraque: youth(SADRAQUE),
  mesaque: youth(MESAQUE),
  abedenego: youth(ABEDENEGO),
  nabucodonosor: nabucodonosor(),
  belsazar: belsazar(),
  dario: dario(),
  tresAmigos:
    at(88, 352, 0.66, youth(SADRAQUE)) +
    at(312, 352, 0.66, youth(ABEDENEGO)) +
    at(200, 374, 0.7, youth(MESAQUE)),
};

const art = new URL('../public/art/', import.meta.url);
// Sem nomes: faz todos. Com nomes, só os pedidos.
const wanted = process.argv.slice(2);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const [name, drawing] of Object.entries(drawings)) {
    if (wanted.length && !wanted.includes(name)) continue;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${drawing}</svg>`;
    const data = await page.evaluate(async (source) => {
      const image = new Image();
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 400;
      canvas.getContext('2d')!.drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', 0.9);
    }, svg);
    const file = fileURLToPath(new URL(`${name}.webp`, art));
    writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
    console.log(file);
  }
} finally {
  await browser.close();
}
