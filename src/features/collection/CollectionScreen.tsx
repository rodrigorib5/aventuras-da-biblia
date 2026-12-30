/** Os presentes de cada história, do perfil escolhido. Só lê: nada é gravado. */
import { useEffect, useRef, useState } from 'react';
import {
  collectionLine,
  type Gift,
  type NarrationLine,
  type StoryId,
} from '../../content/episode';
import { episodes } from '../../content/episodes';
import { STORY_IDS } from '../../content/storyIndex';
import { loadActivities, loadProgress } from '../../services/progressService';
import { openGifts, type Progress } from '../../services/rewards';
import { useProfileStore } from '../../stores/profileStore';
import { initSound } from '../../stores/soundStore';
import { Art } from '../../ui/Art';
import { BackIcon, CheckIcon, LockIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { EpisodeBar, Lines, SilentHint } from '../episode/parts';
import { SoundToggle } from '../episode/SoundToggle';
import { StoryPicker } from '../episode/StoryPicker';
import { useNarration } from '../episode/useNarration';

/** Na ordem da história: por fase, e a atividade antes do fim da fase. */
const inOrder = (gifts: Gift[]) =>
  [...gifts].sort(
    (a, b) =>
      a.phase - b.phase ||
      Number(a.afterGame === undefined) - Number(b.afterGame === undefined),
  );

export function CollectionScreen({
  initial,
  onExit,
}: {
  /** A história em que a tela abre. */
  initial: StoryId;
  onExit: () => void;
}) {
  const storage = useProfileStore((state) => state.storage);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const [story, setStory] = useState(initial);
  const [progress, setProgress] = useState<Record<string, Progress>>();
  const [picked, setPicked] = useState<Gift['id']>();
  const [line, setLine] = useState<NarrationLine>(collectionLine);
  const narration = useNarration();
  const { play } = narration;
  // A abertura fala a instrução uma vez; trocar fala no próprio toque.
  const greeted = useRef(false);

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    const read = async (id: StoryId) => {
      const [completed, activities] = await Promise.all([
        loadProgress(id, profileId),
        loadActivities(id, profileId),
      ]);
      return [id, { completed, activities }] as const;
    };
    void Promise.all([Promise.all(STORY_IDS.map(read)), initSound()]).then(
      ([all]) => {
        if (cancelled) return;
        setProgress(Object.fromEntries(all));
        if (!greeted.current) play([collectionLine]);
        greeted.current = true;
      },
    );
    return () => {
      cancelled = true;
    };
  }, [storage, profileId, play]);

  const { gifts, look, closedGiftLine } = episodes[story];
  const mine = progress?.[story];
  const open = mine ? openGifts(gifts, mine) : [];

  function choose(gift: Gift) {
    const next = open.includes(gift) ? gift.line : closedGiftLine(gift);
    setPicked(gift.id);
    setLine(next);
    play([next]);
  }

  function pick(next: StoryId) {
    greeted.current = true;
    setStory(next);
    setPicked(undefined);
    setLine(collectionLine);
    play([episodes[next].nameLine, collectionLine]);
  }

  return (
    <main className="noe-screen">
      <EpisodeBar
        story={story}
        title="Meus presentes"
        start={
          <IconButton label="Início" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
        end={<SoundToggle {...narration} onRepeat={() => play([line])} />}
      />
      {!mine ? (
        <p className="loading">Carregando…</p>
      ) : (
        <>
          <StoryPicker story={story} onPick={pick} />
          <div className="level-caption" role="status">
            <Lines lines={[line]} />
            <SilentHint show={narration.unavailable} />
          </div>
          <div className="gift-grid" role="group" aria-label="Presentes">
            {inOrder(gifts).map((gift) => {
              const has = open.includes(gift);
              return (
                <button
                  key={gift.id}
                  type="button"
                  className="gift-card"
                  data-open={has}
                  data-picked={picked === gift.id}
                  aria-label={
                    has
                      ? `Presente: ${gift.name}`
                      : `Presente fechado, abre na fase ${gift.phase}`
                  }
                  onClick={() => choose(gift)}
                >
                  {/* Fechado não revela o que há dentro. */}
                  <Art name={has ? look.gifts[gift.id] : 'presente'} />
                  <span>{has ? gift.name : `Fase ${gift.phase}`}</span>
                  <span className="gift-mark" aria-hidden="true">
                    {has ? <CheckIcon /> : <LockIcon />}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
