/** O catálogo: a história que existe e até onde o perfil chegou. Só lê. */
import { useEffect, useState } from 'react';
import { noeStory, storyLine } from '../../content/noe';
import {
  loadProgress,
  loadState,
  PHASES,
  type StoryState,
} from '../../services/progressService';
import { storyState, storyWords } from '../../services/rewards';
import { useProfileStore } from '../../stores/profileStore';
import { initSound } from '../../stores/soundStore';
import { Art } from '../../ui/Art';
import { BackIcon, CheckIcon, PlayIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { EpisodeBar, Lines, SilentHint } from '../episode/parts';
import { SoundToggle } from '../episode/SoundToggle';
import { useNarration } from '../episode/useNarration';

interface Props {
  onExit: () => void;
  /** Vai para o mapa da história. */
  onPlay: () => void;
}

export function StoriesScreen({ onExit, onPlay }: Props) {
  const storage = useProfileStore((state) => state.storage);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const [state, setState] = useState<StoryState>();
  const narration = useNarration();
  const { play } = narration;

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    void Promise.all([
      loadState('noe', profileId),
      loadProgress('noe', profileId),
      initSound(),
    ]).then(([stored, completed]) => {
      if (cancelled) return;
      // Sem resposta do aparelho, vale o que foi jogado desde a abertura.
      setState({
        started: stored?.started ?? false,
        completed: Math.max(stored?.completed ?? 0, completed),
        activities: stored?.activities ?? [],
      });
      play([storyLine]);
    });
    return () => {
      cancelled = true;
    };
  }, [storage, profileId, play]);

  return (
    <main className="noe-screen">
      <EpisodeBar
        story="noe"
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
          <section className="story-card" aria-labelledby="story-title">
            <div className="story-art">
              <Art name="arcoirisSemNuvens" className="story-bow" />
              <Art name="arca" />
            </div>
            <div className="story-info">
              <h2 id="story-title">{noeStory.title}</h2>
              <Lines lines={[storyLine]} />
              <p className="noe-reference">
                {noeStory.biblicalReferences.join(', ')}
              </p>
              <SilentHint show={narration.unavailable} />
              {/* Os desenhos repetem o que as palavras dizem. */}
              <div className="story-marks" aria-hidden="true">
                {Array.from({ length: PHASES.noe }, (_, i) => (
                  <span key={i} data-done={i < state.completed}>
                    {i < state.completed && <CheckIcon />}
                  </span>
                ))}
              </div>
              <p className="story-state">{storyWords(state, PHASES.noe)}</p>
              <button type="button" className="button-primary" onClick={onPlay}>
                <PlayIcon />
                {storyState(state, PHASES.noe) === 'done'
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
