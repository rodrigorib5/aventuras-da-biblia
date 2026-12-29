/**
 * O que cada perfil já fez. Só lê, e não soma, ordena nem compara irmãos: as
 * linhas seguem a ordem em que os perfis foram criados.
 */
import { useEffect, useState } from 'react';
import { gifts as noeGifts } from '../../content/noe';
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
};

/** A chave de quem jogou sem perfil; nenhum id de perfil é vazio. */
const NOBODY = '';

function Details({ state }: { state: StoryState | undefined }) {
  // Sem resposta não é o mesmo que não ter começado.
  if (!state) return <p>Não foi possível ler o progresso.</p>;
  const done = state.activities.flatMap((id) => ACTIVITIES[id] ?? []);
  const gifts = openGifts(noeGifts, state).map((gift) => gift.name);
  return (
    <>
      <p>{storyWords(state, PHASES.noe)}</p>
      <p>Atividades: {done.join(', ') || 'nenhuma ainda'}.</p>
      <p>Presentes: {gifts.join(', ') || 'nenhum ainda'}.</p>
    </>
  );
}

export function ProgressPanel() {
  const storage = useProfileStore((state) => state.storage);
  const profiles = useProfileStore((state) => state.profiles);
  const [states, setStates] = useState<Map<string, StoryState | undefined>>();

  useEffect(() => {
    if (storage === 'loading') return;
    let cancelled = false;
    const ids = [...profiles.map((profile) => profile.id), NOBODY];
    void Promise.all(
      ids.map(async (id) => [id, await loadState('noe', id || null)] as const),
    ).then((read) => {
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
  if (nobody && (nobody.started || nobody.activities.length > 0)) {
    rows.push({ id: NOBODY, name: 'Sem perfil', picture: '' });
  }

  return (
    <section className="progress-panel">
      <h2>Progresso</h2>
      {!states ? (
        <p>Carregando…</p>
      ) : rows.length === 0 ? (
        <p>
          {nobody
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
              <Details state={states.get(id)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
