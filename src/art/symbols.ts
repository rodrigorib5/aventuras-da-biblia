/**
 * Desenhos do canvas de design do usuário ("Aventuras da Mel"), em SVG.
 * Grade de 100 x 100. Servem à interface (React) e às cenas (Phaser).
 */
export const SYMBOLS = {
  arca: '<path d="M24 34L50 14L76 34Z" fill="#c9402e"/><rect x="28" y="34" width="44" height="26" fill="#d9964f"/><rect x="34" y="40" width="11" height="12" rx="5" fill="#5b3215"/><rect x="55" y="40" width="11" height="12" rx="5" fill="#5b3215"/><path d="M2 54Q14 60 20 60H80Q86 60 98 54Q94 92 72 92H28Q6 92 2 54Z" fill="#a8622f"/><path d="M9 71H91M15 82H85" stroke="#7d4520" stroke-width="3"/><circle cx="50" cy="71" r="7" fill="#5b3215"/>',
  arcoiris:
    '<g fill="none" stroke-width="7"><path d="M12 76A38 38 0 0 1 88 76" stroke="#f03e3e"/><path d="M19 76A31 31 0 0 1 81 76" stroke="#ff922b"/><path d="M26 76A24 24 0 0 1 74 76" stroke="#ffd43b"/><path d="M33 76A17 17 0 0 1 67 76" stroke="#40c057"/><path d="M40 76A10 10 0 0 1 60 76" stroke="#4c6ef5"/></g><g fill="#fff" stroke="#cbd8ee" stroke-width="1.500"><ellipse cx="22" cy="80" rx="19" ry="11"/><ellipse cx="78" cy="80" rx="19" ry="11"/></g>',
  elefante:
    '<rect x="38" y="64" width="13" height="30" rx="5" fill="#7488a6"/><rect x="72" y="64" width="13" height="30" rx="5" fill="#7488a6"/><ellipse cx="62" cy="54" rx="32" ry="25" fill="#93a6c4"/><path d="M20 46Q8 70 14 88" fill="none" stroke="#93a6c4" stroke-width="12" stroke-linecap="round"/><circle cx="32" cy="40" r="22" fill="#93a6c4"/><ellipse cx="48" cy="40" rx="14" ry="19" fill="#b9c7dd"/><circle cx="25" cy="36" r="3" fill="#1d2050"/><path d="M22 56Q28 60 32 56" fill="none" stroke="#4d5f7d" stroke-width="2.500" stroke-linecap="round"/>',
  girafa:
    '<path d="M38 66V95M50 66V95M66 66V95M76 64V95" stroke="#e3a62f" stroke-width="7" stroke-linecap="round"/><path d="M34 22L48 60" stroke="#ffcf5c" stroke-width="16" stroke-linecap="round"/><ellipse cx="58" cy="60" rx="25" ry="15" fill="#ffcf5c"/><path d="M34 12V3M42 12V4" stroke="#a8621a" stroke-width="4" stroke-linecap="round"/><ellipse cx="30" cy="20" rx="17" ry="11" fill="#ffcf5c"/><circle cx="32" cy="17" r="2.800" fill="#2b1d1a"/><path d="M18 24Q22 28 27 26" fill="none" stroke="#8a4d12" stroke-width="2.300" stroke-linecap="round"/><circle cx="42" cy="40" r="4" fill="#c57a22"/><circle cx="50" cy="58" r="5" fill="#c57a22"/><circle cx="64" cy="54" r="5" fill="#c57a22"/><circle cx="72" cy="65" r="4" fill="#c57a22"/>',
  arvore:
    '<ellipse cx="50" cy="93" rx="26" ry="5" fill="#0b3d1a" opacity=".22"/><rect x="43" y="58" width="14" height="35" rx="4" fill="#8a5a33"/><circle cx="50" cy="38" r="33" fill="#2f9e44"/><circle cx="37" cy="27" r="13" fill="#5cc76b"/><circle cx="62" cy="38" r="5" fill="#f03e3e"/><circle cx="45" cy="52" r="5" fill="#f03e3e"/>',
  pinheiro:
    '<ellipse cx="50" cy="94" rx="24" ry="4" fill="#0b3d1a" opacity=".22"/><rect x="44" y="76" width="12" height="18" fill="#7a4a2a"/><path d="M50 26L82 80H18Z" fill="#1f7a3f"/><path d="M50 4L74 50H26Z" fill="#2f9e58"/>',
  arbusto:
    '<circle cx="28" cy="66" r="22" fill="#2b8a3e"/><circle cx="73" cy="67" r="21" fill="#2b8a3e"/><circle cx="50" cy="50" r="26" fill="#40b85a"/>',
  flor: '<path d="M50 55V96" stroke="#2b8a3e" stroke-width="6" stroke-linecap="round"/><path d="M50 82Q66 66 74 76Q66 88 50 86Z" fill="#40b85a"/><circle cx="50" cy="18" r="14" fill="#ff7eb6"/><circle cx="70" cy="33" r="14" fill="#ff7eb6"/><circle cx="62" cy="55" r="14" fill="#ff7eb6"/><circle cx="38" cy="55" r="14" fill="#ff7eb6"/><circle cx="30" cy="33" r="14" fill="#ff7eb6"/><circle cx="50" cy="38" r="12" fill="#ffd02e"/>',
  pedra:
    '<path d="M12 72Q10 42 38 32Q72 22 88 54Q94 76 74 80H26Q14 80 12 72Z" fill="#8d8aa3"/><path d="M28 50Q36 38 54 38" fill="none" stroke="#c4c2d4" stroke-width="7" stroke-linecap="round"/>',
  nuvem:
    '<path d="M26 58Q6 58 8 42Q12 28 28 32Q36 12 56 18Q70 22 72 34Q92 32 92 46Q90 58 76 58Z" fill="#7f93b5"/><path d="M28 68L23 80M46 68L41 80M64 68L59 80M80 68L75 80M38 84L34 94M56 84L52 94" stroke="#228be6" stroke-width="5" stroke-linecap="round"/>',
  sol: '<path d="M50 3v18M50 79v18M3 50h18M79 50h18M17 17l12 12M71 71l12 12M83 17L71 29M29 71L17 83" stroke="#ff9f1c" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="50" r="27" fill="#ffd02e"/><circle cx="41" cy="46" r="3.500" fill="#5b3a00"/><circle cx="59" cy="46" r="3.500" fill="#5b3a00"/><path d="M40 56Q50 65 60 56" fill="none" stroke="#5b3a00" stroke-width="3" stroke-linecap="round"/>',
  lua: '<path d="M64 8A43 43 0 1 0 92 66A36 36 0 0 1 64 8Z" fill="#ffe89a"/><circle cx="36" cy="50" r="3.500" fill="#6b5a1c"/><circle cx="52" cy="55" r="3.500" fill="#6b5a1c"/><path d="M36 64Q43 71 51 67" fill="none" stroke="#6b5a1c" stroke-width="3" stroke-linecap="round"/>',
  estrela:
    '<path d="M50 6L63 36L95 39L71 60L78 92L50 75L22 92L29 60L5 39L37 36Z" fill="#ffc928" stroke="#f09a00" stroke-width="5" stroke-linejoin="round"/>',
  presente:
    '<path d="M50 30Q28 28 28 16Q34 4 50 30Q66 4 72 16Q72 28 50 30Z" fill="#ffc928" stroke="#e08e0b" stroke-width="3"/><rect x="16" y="46" width="68" height="46" rx="5" fill="#9c36b5"/><rect x="10" y="30" width="80" height="19" rx="5" fill="#be4bdb"/><rect x="43" y="30" width="14" height="62" fill="#ffc928"/>',
  peixe:
    '<path d="M70 50L95 28V72Z" fill="#f76707"/><ellipse cx="44" cy="50" rx="35" ry="25" fill="#ff922b"/><path d="M44 26Q56 50 44 74" fill="none" stroke="#fff3e0" stroke-width="7"/><circle cx="26" cy="44" r="5" fill="#fff"/><circle cx="25" cy="44" r="2.800" fill="#1d2050"/><path d="M12 56Q18 61 24 58" fill="none" stroke="#7a2e00" stroke-width="3" stroke-linecap="round"/>',
  coroa:
    '<path d="M12 78L8 30L32 50L50 18L68 50L92 30L88 78Z" fill="#ffc928" stroke="#e08e0b" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="62" r="7" fill="#e03131"/><circle cx="28" cy="64" r="5" fill="#1c7ed6"/><circle cx="72" cy="64" r="5" fill="#1c7ed6"/>',
  onda: '<path d="M6 44Q20 28 34 44T62 44T92 44M20 64Q34 50 48 64T78 64" fill="none" stroke="#c9ecff" stroke-width="7" stroke-linecap="round"/>',
};
