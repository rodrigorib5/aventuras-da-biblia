/** A cena de abertura: arco-íris, arca, Noé e alguns animais. */
import { Sprite } from '../episode/mapArt';

export function TitleArt() {
  return (
    <svg
      className="title-art"
      viewBox="0 0 400 270"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label="A arca sob o arco-íris, com Noé e alguns animais"
    >
      <Sprite name="arcoirisSemNuvens" x={200} y={250} size={640} ay={0.76} />
      {/* O gramado passa das bordas: os pés nunca ficam no ar. */}
      <path d="M-600 250Q200 205 1000 250V900H-600Z" fill="#7ed15a" />
      <Sprite name="arca" x={200} y={228} size={300} ay={0.92} />
      <Sprite name="girafa" x={352} y={244} size={142} ay={0.95} />
      <Sprite name="elefante" x={50} y={252} size={118} ay={0.94} />
      <Sprite name="leao" x={118} y={262} size={86} ay={0.94} />
      <Sprite name="ovelha" x={290} y={264} size={80} ay={0.94} />
      <g className="title-hop">
        <Sprite name="noe" x={205} y={268} size={124} ay={0.95} />
      </g>
      <g className="title-float">
        <Sprite name="pombaFolha" x={318} y={52} size={66} />
      </g>
    </svg>
  );
}

/** Céu com sol e nuvens, por trás de tudo. */
export function TitleSky() {
  return (
    <div className="title-sky" aria-hidden="true">
      <svg className="title-sun" viewBox="0 0 100 100">
        <Sprite name="sol" x={50} y={50} size={100} />
      </svg>
      {[1, 2, 3].map((n) => (
        <svg key={n} className={`cloud cloud-${n}`} viewBox="0 0 120 60">
          <path
            d="M20 52a18 18 0 0 1 2-35 26 26 0 0 1 48-6 20 20 0 0 1 30 14 14 14 0 0 1 0 27Z"
            fill="#ffffff"
          />
        </svg>
      ))}
    </div>
  );
}
