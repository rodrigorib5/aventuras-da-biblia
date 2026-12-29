/** A figura de uma pessoa, na grade de 100 x 100: os pés ficam em y = 92. */

const face = (skin: string) =>
  `<circle cx="50" cy="30" r="17" fill="${skin}"/><circle cx="44" cy="29" r="2.4" fill="#2b1d1a"/><circle cx="56" cy="29" r="2.4" fill="#2b1d1a"/><circle cx="39.5" cy="34" r="2.6" fill="#ec8468"/><circle cx="60.5" cy="34" r="2.6" fill="#ec8468"/><path d="M45 35Q50 40 55 35" fill="none" stroke="#2b1d1a" stroke-width="2" stroke-linecap="round"/>`;

export interface Look {
  robe: string;
  trim: string;
  hair: string;
  skin: string;
  style: 'short' | 'curly' | 'band' | 'scarf' | 'bun' | 'braid' | 'long';
}

export function person(look: Look): string {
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
