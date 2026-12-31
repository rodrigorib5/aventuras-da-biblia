/**
 * As cenas dos desenhos do início e o céu. Os fundos passam muito das
 * bordas: o quadro pode ser alto ou largo sem sobrar faixa vazia.
 */
import type { ReactNode } from 'react';
import type { StoryId } from '../../content/episode';
import { Sprite } from '../episode/mapArt';

/** Só enfeite: o botão em volta dá o nome. */
const Frame = ({ children }: { children: ReactNode }) => (
  <svg
    className="title-art"
    viewBox="0 0 200 220"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    {children}
  </svg>
);

/** A arca sob o arco-íris, com Noé e alguns animais. */
function NoeArt() {
  return (
    <Frame>
      <rect x="-600" y="-600" width="1400" height="1420" fill="#9bdcff" />
      <Sprite name="arcoirisSemNuvens" x={100} y={156} size={262} ay={0.76} />
      <path d="M-600 166Q100 134 800 166V900H-600Z" fill="#7ed15a" />
      <Sprite name="arca" x={100} y={150} size={168} ay={0.92} />
      <Sprite name="girafa" x={176} y={184} size={84} ay={0.95} />
      <Sprite name="elefante" x={28} y={188} size={66} ay={0.94} />
      <Sprite name="leao" x={50} y={212} size={52} ay={0.94} />
      <Sprite name="ovelha" x={152} y={212} size={48} ay={0.94} />
      <g className="title-hop">
        <Sprite name="noe" x={101} y={214} size={86} ay={0.95} />
      </g>
      <g className="title-float">
        <Sprite name="pombaFolha" x={164} y={30} size={42} />
      </g>
    </Frame>
  );
}

/** Moisés com o cajado, no caminho aberto no mar, sob o sol. */
function MosesArt() {
  return (
    <Frame>
      <rect x="-600" y="-600" width="1400" height="1420" fill="#ffd9a0" />
      <g className="title-float">
        <Sprite name="sol" x={100} y={46} size={86} />
      </g>
      {/* O chão seco, do horizonte até a beira de baixo. */}
      <rect x="-600" y="98" width="1400" height="800" fill="#e6cf9a" />
      {/* As águas como um muro, dos dois lados. */}
      <path
        d="M-600 60H6Q34 40 44 70Q70 58 84 102L40 900H-600Z"
        fill="#2b86d9"
      />
      <path
        d="M800 60H194Q166 40 156 70Q130 58 116 102L160 900H800Z"
        fill="#2b86d9"
      />
      <path
        d="M10 96q14-9 26 2M8 140q12-8 24 0M4 184q12-8 24 0M164 98q14-11 26-2M168 140q12-8 24 0M172 184q12-8 24 0"
        fill="none"
        stroke="#c9ecff"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <Sprite name="colunaNuvem" x={100} y={108} size={52} ay={0.95} />
      <g className="title-hop">
        <Sprite name="moises" x={100} y={214} size={132} ay={0.95} />
      </g>
    </Frame>
  );
}

/** Davi menino no pasto, com uma ovelha e a harpa no céu. */
function DavidArt() {
  return (
    <Frame>
      <rect x="-600" y="-600" width="1400" height="1420" fill="#9bdcff" />
      <path d="M-600 150Q100 120 800 150V900H-600Z" fill="#7ed15a" />
      {/* O que se distingue de longe: nas outras duas não há harpa. */}
      <g className="title-float">
        <Sprite name="harpa" x={52} y={70} size={78} />
      </g>
      <Sprite name="ovelha" x={50} y={208} size={82} ay={0.94} />
      <g className="title-hop">
        <Sprite name="davi" x={124} y={214} size={156} ay={0.93} />
      </g>
    </Frame>
  );
}

/** Daniel ao lado do leão, diante do muro azul da Babilônia. */
function DanielArt() {
  return (
    <Frame>
      <rect x="-600" y="-600" width="1400" height="1420" fill="#ffd9a0" />
      {/* O muro, com as ameias. */}
      <path
        d="M-600 96H-2V82h24v14h26V82h24v14h26V82h24v14h26V82h24v14h26V82h24v14H800V900H-600Z"
        fill="#2b6fb5"
      />
      <path d="M-600 118H800M-600 136H800" stroke="#e8b84a" strokeWidth="5" />
      <path d="M-600 168Q100 150 800 168V900H-600Z" fill="#e6cf9a" />
      <Sprite name="leao" x={50} y={210} size={104} ay={0.94} />
      <g className="title-hop">
        <Sprite name="daniel" x={134} y={214} size={156} ay={0.93} />
      </g>
    </Frame>
  );
}

export const STORY_ART: Record<StoryId, () => ReactNode> = {
  noe: NoeArt,
  moises: MosesArt,
  davi: DavidArt,
  daniel: DanielArt,
};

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
