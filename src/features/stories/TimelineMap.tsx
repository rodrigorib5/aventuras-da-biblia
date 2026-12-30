/**
 * O mapa da cronologia: o mundo visto de cima, um caminho e as paradas. Escolhe
 * a história; as que ainda não existem só aparecem.
 */
import type { CSSProperties } from 'react';
import { artUrl } from '../../art/art';
import type { StoryId } from '../../content/episode';
import { STORIES } from '../../content/storyIndex';
import { Art } from '../../ui/Art';
import { LockIcon } from '../../ui/icons';
import { SCENERY, TIMELINE } from './timeline';

// Passa pelos centros das paradas de TIMELINE.
const PATH =
  'M17 27C28 27 39 23 50 23S72 27 83 27C103 29 103 73 83 75S61 71 50 71S28 75 17 75';
const RIVER = 'M-5 55C15 42 30 58 50 49S80 40 105 56';

const at = (x: number, y: number): CSSProperties => ({
  left: `${x}%`,
  top: `${y}%`,
});

/** Estica com o mapa; a grossura dos traços não muda. */
function Ground() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g fill="#93db68">
        <ellipse cx="6" cy="34" rx="26" ry="20" />
        <ellipse cx="90" cy="82" rx="30" ry="24" />
        <ellipse cx="28" cy="96" rx="30" ry="18" />
      </g>
      {/* O deserto. */}
      <path
        d="M27 0H74C71 14 80 27 68 38S44 43 35 35S31 14 27 0Z"
        fill="#f6de93"
      />
      <g fill="none" strokeLinecap="round">
        <path d={RIVER} stroke="#f6e3a8" strokeWidth="24" />
        <path d={RIVER} stroke="#3eaaea" strokeWidth="16" />
        <path d={RIVER} stroke="#a5e0ff" strokeWidth="3" />
        <path d={PATH} stroke="#c2954f" strokeWidth="20" />
        <path d={PATH} stroke="#f4d794" strokeWidth="14" />
        <path
          d={PATH}
          stroke="#fffaf0"
          strokeWidth="3"
          strokeDasharray="6 10"
        />
      </g>
    </svg>
  );
}

export function TimelineMap({
  story,
  onPick,
}: {
  story: StoryId;
  onPick: (story: StoryId) => void;
}) {
  return (
    <div className="timeline" role="group" aria-label="Escolher a história">
      <Ground />
      {SCENERY.map(([name, x, y]) => (
        <img
          key={`${x}-${y}`}
          className="timeline-scenery"
          style={at(x, y)}
          src={artUrl(name)}
          alt=""
          draggable={false}
        />
      ))}
      <ol>
        {TIMELINE.map(({ name, story: id, x, y }) => (
          <li key={name} style={at(x, y)}>
            {id ? (
              <button
                type="button"
                aria-label={STORIES[id].name}
                aria-pressed={id === story}
                onClick={() => onPick(id)}
              >
                <span className="timeline-disc">
                  <Art name={id} />
                </span>
                <span className="timeline-name">{name}</span>
              </button>
            ) : (
              <div>
                <span className="timeline-disc">
                  <LockIcon />
                </span>
                <span className="timeline-name">
                  {name} <small>Em breve</small>
                </span>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
