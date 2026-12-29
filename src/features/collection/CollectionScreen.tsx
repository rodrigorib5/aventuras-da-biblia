/** Os presentes da história, do perfil escolhido. Só lê: nada é gravado aqui. */
import { useEffect, useState } from 'react';
import {
  closedGiftLine,
  collectionLine,
  gifts,
  type Gift,
  type NarrationLine,
} from '../../content/noe';
import { loadActivities, loadProgress } from '../../services/progressService';
import { openGifts, type Progress } from '../../services/rewards';
import { useProfileStore } from '../../stores/profileStore';
import { initSound } from '../../stores/soundStore';
import type { ArtName } from '../../art/art';
import { Art } from '../../ui/Art';
import { BackIcon, CheckIcon, LockIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { EpisodeBar, Lines, SilentHint } from '../episode/parts';
import { SoundToggle } from '../episode/SoundToggle';
import { useNarration } from '../episode/useNarration';

const GIFT_ART: Record<Gift['id'], ArtName> = {
  arca: 'arca',
  folha: 'folha',
  arco: 'arcoiris',
  animais: 'animais',
};

/** Na ordem da história: por fase, e a atividade antes do fim da fase. */
const inOrder = [...gifts].sort(
  (a, b) =>
    a.phase - b.phase ||
    Number(a.afterGame === undefined) - Number(b.afterGame === undefined),
);

export function CollectionScreen({ onExit }: { onExit: () => void }) {
  const storage = useProfileStore((state) => state.storage);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const [progress, setProgress] = useState<Progress>();
  const [picked, setPicked] = useState<Gift['id']>();
  const [line, setLine] = useState<NarrationLine>(collectionLine);
  const narration = useNarration();
  const { play } = narration;

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    void Promise.all([
      loadProgress('noe', profileId),
      loadActivities('noe', profileId),
      initSound(),
    ]).then(([completed, activities]) => {
      if (cancelled) return;
      setProgress({ completed, activities });
      play([collectionLine]);
    });
    return () => {
      cancelled = true;
    };
  }, [storage, profileId, play]);

  const open = progress ? openGifts(gifts, progress) : [];

  function choose(gift: Gift) {
    const next = open.includes(gift) ? gift.line : closedGiftLine(gift);
    setPicked(gift.id);
    setLine(next);
    play([next]);
  }

  return (
    <main className="noe-screen">
      <EpisodeBar
        story="noe"
        title="Meus presentes"
        start={
          <IconButton label="Início" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
        end={<SoundToggle {...narration} onRepeat={() => play([line])} />}
      />
      {!progress ? (
        <p className="loading">Carregando…</p>
      ) : (
        <>
          <div className="level-caption" role="status">
            <Lines lines={[line]} />
            <SilentHint show={narration.unavailable} />
          </div>
          <div className="gift-grid" role="group" aria-label="Presentes">
            {inOrder.map((gift) => {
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
                  <Art name={has ? GIFT_ART[gift.id] : 'presente'} />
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
