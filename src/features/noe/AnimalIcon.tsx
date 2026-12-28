import type { NoeCall } from '../../content/noe';

const eyes = (
  <>
    <circle cx="18" cy="22" r="3" fill="#59483d" />
    <circle cx="30" cy="22" r="3" fill="#59483d" />
    <path d="M19 31q5 4 10 0" stroke="#59483d" strokeWidth="2.5" fill="none" />
  </>
);

/** Carinhas desenhadas para os botões. */
export function AnimalIcon({ id }: { id: NoeCall['id'] }) {
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      {id === 'leao' && (
        <>
          <circle cx="24" cy="24" r="23" fill="#9c5a2c" />
          <circle cx="24" cy="25" r="16" fill="#e0a04a" />
        </>
      )}
      {id === 'elefante' && (
        <>
          <ellipse cx="8" cy="22" rx="8" ry="14" fill="#7f8d9b" />
          <ellipse cx="40" cy="22" rx="8" ry="14" fill="#7f8d9b" />
          <circle cx="24" cy="22" r="16" fill="#9aa7b4" />
          <rect x="20" y="33" width="8" height="15" rx="4" fill="#9aa7b4" />
        </>
      )}
      {id === 'girafa' && (
        <>
          <path d="M17 12V2M31 12V2" stroke="#9c6b4e" strokeWidth="4" />
          <ellipse cx="24" cy="26" rx="15" ry="20" fill="#f0c25a" />
          <circle cx="24" cy="13" r="3" fill="#9c6b4e" />
          <circle cx="15" cy="34" r="3" fill="#9c6b4e" />
        </>
      )}
      {id === 'ovelha' && (
        <>
          {[
            [12, 14],
            [24, 9],
            [36, 14],
            [40, 28],
            [8, 28],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="#e9e2d4" />
          ))}
          <circle cx="24" cy="26" r="15" fill="#fff4df" />
        </>
      )}
      {id === 'passaro' && (
        <>
          <circle cx="24" cy="24" r="19" fill="#4aa3d8" />
          <path d="M19 27h10l-5 8z" fill="#f6a13c" />
          <circle cx="18" cy="20" r="3" fill="#59483d" />
          <circle cx="30" cy="20" r="3" fill="#59483d" />
        </>
      )}
      {id !== 'passaro' && eyes}
    </svg>
  );
}
