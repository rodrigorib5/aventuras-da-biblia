import { useRef, useState } from 'react';
import {
  editProfile,
  removeProfile,
  useProfileStore,
} from '../../stores/profileStore';
import { ConfirmAction } from '../../ui/ConfirmAction';
import { avatarOf } from '../profiles/avatars';
import { ProfileForm } from '../profiles/ProfileForm';
import { StorageWarning } from '../profiles/StorageWarning';

/** Cuidar dos perfis: só existe dentro da área protegida. */
export function ProfilesPanel() {
  const loading = useProfileStore((state) => state.storage === 'loading');
  const profiles = useProfileStore((state) => state.profiles);
  const [editing, setEditing] = useState<string>();
  // A linha que volta a ter o foco quando o formulário fecha.
  const returnTo = useRef<string>(undefined);
  const [removed, setRemoved] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);

  async function remove(id: string) {
    setRemoved(false);
    const done = await removeProfile(id);
    if (done) {
      setRemoved(true);
      // A linha sumiu com o botão que tinha o foco.
      title.current?.focus();
    }
    return done;
  }

  function close() {
    returnTo.current = editing;
    setEditing(undefined);
  }

  return (
    <section className="profiles-panel">
      <h2 ref={title} tabIndex={-1}>
        Perfis
      </h2>
      <StorageWarning />
      {removed && <p role="status">Perfil removido.</p>}
      {profiles.length === 0 ? (
        <p>{loading ? 'Carregando…' : 'Nenhum perfil neste aparelho.'}</p>
      ) : (
        <ul className="managed-profiles">
          {profiles.map((profile) => (
            <li key={profile.id}>
              {profile.id === editing ? (
                <ProfileForm
                  title={`Editar ${profile.nickname}`}
                  initial={profile}
                  onSave={(input) => {
                    void editProfile(profile.id, input);
                    close();
                  }}
                  onCancel={close}
                />
              ) : (
                <>
                  <img
                    className="avatar"
                    src={avatarOf(profile.avatar).src}
                    alt=""
                  />
                  <span className="managed-name">{profile.nickname}</span>
                  <div className="managed-actions">
                    <button
                      type="button"
                      aria-label={`Editar ${profile.nickname}`}
                      ref={(element) => {
                        if (element && returnTo.current === profile.id) {
                          returnTo.current = undefined;
                          element.focus();
                        }
                      }}
                      onClick={() => setEditing(profile.id)}
                    >
                      Editar
                    </button>
                    <ConfirmAction
                      label="Remover"
                      name={`Remover ${profile.nickname}`}
                      question={`Remover ${profile.nickname}? O perfil e o progresso dele serão apagados deste aparelho. Não dá para desfazer.`}
                      confirmLabel="Sim, remover"
                      onConfirm={() => remove(profile.id)}
                    />
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
