/** O catálogo: cada história e até onde o perfil chegou nela. Só lê. */
import { useEffect, useRef, useState } from 'react';
import type { StoryId } from '../../content/episode';
import { episodes } from '../../content/episodes';
import { STORY_IDS } from '../../content/storyIndex';
import {
  loadProgress,
  loadState,
  PHASES,
  type StoryState,
} from '../../services/progressService';
import { storyState, storyWords } from '../../services/rewards';
import { useProfileStore } from '../../stores/profileStore';
import { initSound } from '../../stores/soundStore';
import type { ArtName } from '../../art/art';
import { Art } from '../../ui/Art';
import { BackIcon, CheckIcon, PlayIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { EpisodeBar, Lines, SilentHint } from '../episode/parts';
import { SoundToggle } from '../episode/SoundToggle';
import { StoryPicker } from '../episode/StoryPicker';
import { useNarration } from '../episode/useNarration';

/** O desenho do cartão: o que fica atrás e o que fica na frente. */
const PICTURES: Record<StoryId, [ArtName, ArtName]> = {
  noe: ['arcoirisSemNuvens', 'arca'],
  moises: ['sol', 'mar'],
};

interface Props {
  /** A história em que a tela abre. */
  initial: StoryId;
  onExit: () => void;
  /** Vai para o mapa da história. */
  onPlay: (story: StoryId) => void;
}

export function StoriesScreen({ initial, onExit, onPlay }: Props) {
  const storage = useProfileStore((state) => state.storage);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const [story, setStory] = useState(initial);
  const [states, setStates] = useState<Record<string, StoryState>>();
  const narration = useNarration();
  const { play } = narration;
  // A abertura fala a história escolhida uma vez; trocar fala no próprio toque.
  const greeted = useRef(false);

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    const read = async (id: StoryId) => {
      const [stored, completed] = await Promise.all([
        loadState(id, profileId),
        loadProgress(id, profileId),
      ]);
      // Sem resposta do aparelho, vale o que foi jogado desde a abertura.
      const state: StoryState = {
        started: stored?.started ?? false,
        completed: Math.max(stored?.completed ?? 0, completed),
        activities: stored?.activities ?? [],
      };
      return [id, state] as const;
    };
    void Promise.all([Promise.all(STORY_IDS.map(read)), initSound()]).then(
      ([all]) => {
        if (cancelled) return;
        setStates(Object.fromEntries(all));
        if (!greeted.current) play([episodes[initial].storyLine]);
        greeted.current = true;
      },
    );
    return () => {
      cancelled = true;
    };
  }, [storage, profileId, initial, play]);

  const { story: info, storyLine } = episodes[story];
  const state = states?.[story];
  const [behind, front] = PICTURES[story];

  function pick(next: StoryId) {
    greeted.current = true;
    setStory(next);
    play([episodes[next].storyLine]);
  }

  return (
    <main className="noe-screen">
      <EpisodeBar
        story={story}
        title="Histórias"
        start={
          <IconButton label="Início" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
        end={<SoundToggle {...narration} onRepeat={() => play([storyLine])} />}
      />
      {!state ? (
        <p className="loading">Carregando…</p>
      ) : (
        <div className="library">
          <StoryPicker story={story} onPick={pick} />
          <section className="story-card" aria-labelledby="story-title">
            <div className="story-art" data-story={story}>
              <Art name={behind} className="story-back" />
              <Art name={front} />
            </div>
            <div className="story-info">
              <h2 id="story-title">{info.title}</h2>
              <Lines lines={[storyLine]} />
              <p className="noe-reference">
                {info.biblicalReferences.join(', ')}
              </p>
              <SilentHint show={narration.unavailable} />
              {/* Os desenhos repetem o que as palavras dizem. */}
              <div className="story-marks" aria-hidden="true">
                {Array.from({ length: PHASES[story] }, (_, i) => (
                  <span key={i} data-done={i < state.completed}>
                    {i < state.completed && <CheckIcon />}
                  </span>
                ))}
              </div>
              <p className="story-state">{storyWords(state, PHASES[story])}</p>
              <button
                type="button"
                className="button-primary"
                onClick={() => onPlay(story)}
              >
                <PlayIcon />
                {storyState(state, PHASES[story]) === 'done'
                  ? 'Jogar de novo'
                  : 'Jogar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
