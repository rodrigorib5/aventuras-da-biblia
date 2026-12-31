/** Trocar de história pelo desenho, em "Pessoas" e em "Presentes". */
import type { StoryId } from '../../content/episode';
import { STORIES, STORY_IDS } from '../../content/storyIndex';
import { Art } from '../../ui/Art';

const PICTURES = {
  noe: 'arca',
  moises: 'mar',
  davi: 'harpa',
  daniel: 'leao',
} as const;

export function StoryPicker({
  story,
  onPick,
}: {
  story: StoryId;
  onPick: (story: StoryId) => void;
}) {
  return (
    <div className="story-picker" role="group" aria-label="Escolher a história">
      {STORY_IDS.map((id) => (
        <button
          key={id}
          type="button"
          aria-label={STORIES[id].name}
          aria-pressed={id === story}
          onClick={() => onPick(id)}
        >
          <Art name={PICTURES[id]} />
        </button>
      ))}
    </div>
  );
}
