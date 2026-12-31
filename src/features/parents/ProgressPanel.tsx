/**
 * O que cada perfil já fez. Só lê, e não soma, ordena nem compara irmãos: as
 * linhas seguem a ordem em que os perfis foram criados.
 */
import { useEffect, useState } from 'react';
import type { StoryId } from '../../content/episode';
import { episodes } from '../../content/episodes';
import { STORIES, STORY_IDS } from '../../content/storyIndex';
import {
  loadState,
  PHASES,
  type StoryState,
} from '../../services/progressService';
import { openGifts, storyWords } from '../../services/rewards';
import { useProfileStore } from '../../stores/profileStore';
import { avatarOf } from '../profiles/avatars';

const ACTIVITIES: Record<string, string> = {
  'monte-arca': 'montar a arca',
  pares: 'achar os pares',
  'monte-arbusto': 'montar o desenho',
  'pares-saida': 'achar os pares',
  'monte-templo': 'montar o templo',
  'monte-estatua': 'montar a estátua',
};

/** A chave de quem jogou sem perfil; nenhum id de perfil é vazio. */
const NOBODY = '';

type States = Record<StoryId, StoryState | undefined>;

/** Há registro de alguma coisa em alguma das histórias. */
const played = (states: States) =>
  STORY_IDS.some((story) => {
    const state = states[story];
    return !!state && (state.started || state.activities.length > 0);
  });

function Details({
  story,
  state,
}: {
  story: StoryId;
  state: StoryState | undefined;
}) {
  // Sem resposta não é o mesmo que não ter começado.
  if (!state) return <p>Não foi possível ler o progresso.</p>;
  const done = state.activities.flatMap((id) => ACTIVITIES[id] ?? []);
  const gifts = openGifts(episodes[story].gifts, state).map(
    (gift) => gift.name,
  );
  return (
    <>
      <p>{storyWords(state, PHASES[story])}</p>
      <p>Atividades: {done.join(', ') || 'nenhuma ainda'}.</p>
      <p>Presentes: {gifts.join(', ') || 'nenhum ainda'}.</p>
    </>
  );
}

export function ProgressPanel() {
  const storage = useProfileStore((state) => state.storage);
  const profiles = useProfileStore((state) => state.profiles);
  const [states, setStates] = useState<Map<string, States>>();

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    const ids = [...profiles.map((profile) => profile.id), NOBODY];
    const load = async (id: string) => {
      const [noe, moises, davi, daniel] = await Promise.all([
        loadState('noe', id || null),
        loadState('moises', id || null),
        loadState('davi', id || null),
        loadState('daniel', id || null),
      ]);
      return [id, { noe, moises, davi, daniel }] as const;
    };
    void Promise.all(ids.map(load)).then((read) => {
      if (!cancelled) setStates(new Map(read));
    });
    return () => {
      cancelled = true;
    };
  }, [storage, profiles]);

  const nobody = states?.get(NOBODY);
  const rows = profiles.map((profile) => ({
    id: profile.id,
    name: profile.nickname,
    picture: avatarOf(profile.avatar).src,
  }));
  // Sem resposta sobre alguma história, não dá para dizer que ninguém jogou.
  const allRead = !!nobody && STORY_IDS.every((story) => nobody[story]);
  if (nobody && played(nobody)) {
    rows.push({ id: NOBODY, name: 'Sem perfil', picture: '' });
  }

  return (
    <section className="progress-panel">
      <h2>Progresso</h2>
      {!states ? (
        <p>Carregando…</p>
      ) : rows.length === 0 ? (
        <p>
          {allRead
            ? 'Ninguém jogou ainda.'
            : 'Não foi possível ler o progresso.'}
        </p>
      ) : (
        <ul className="progress-list">
          {rows.map(({ id, name, picture }) => (
            <li key={id}>
              <h3 className="progress-name">
                {picture && <img className="avatar" src={picture} alt="" />}
                {name}
              </h3>
              {STORY_IDS.map((story) => (
                <div key={story} className="progress-story" data-story={story}>
                  <h4>{STORIES[story].name}</h4>
                  <Details story={story} state={states.get(id)?.[story]} />
                </div>
              ))}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
