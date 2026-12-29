import { useRef, useState } from 'react';
import { editProfile, useProfileStore } from '../../stores/profileStore';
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

  function close() {
    returnTo.current = editing;
    setEditing(undefined);
  }

  return (
    <section className="profiles-panel">
      <h2>Perfis</h2>
      <StorageWarning />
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
