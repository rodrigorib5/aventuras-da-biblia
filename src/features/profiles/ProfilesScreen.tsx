import { BackIcon } from '../../ui/icons';
import { IconButton, TopBar } from '../../ui/TopBar';
import {
  addProfile,
  chooseProfile,
  useProfileStore,
} from '../../stores/profileStore';
import { avatarOf } from './avatars';
import { ProfileForm } from './ProfileForm';
import { StorageWarning } from './StorageWarning';

/** Só escolher e criar. Editar e remover ficam na área dos responsáveis. */
export function ProfilesScreen({ onDone }: { onDone: () => void }) {
  const profiles = useProfileStore((state) => state.profiles);
  const activeId = useProfileStore((state) => state.activeProfileId);

  function choose(id: string) {
    void chooseProfile(id);
    onDone();
  }

  return (
    <main className="profiles-screen">
      <TopBar
        title="Quem vai jogar?"
        start={
          <IconButton label="Voltar" onClick={onDone}>
            <BackIcon />
          </IconButton>
        }
      />
      <div className="page">
        <StorageWarning>
          <p>
            Saia da navegação anônima ou libere espaço e abra o app de novo.
          </p>
        </StorageWarning>

        {profiles.length > 0 && (
          <ul className="profile-list">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <button
                  type="button"
                  className="profile-button"
                  aria-pressed={profile.id === activeId}
                  onClick={() => choose(profile.id)}
                >
                  <img
                    className="avatar"
                    src={avatarOf(profile.avatar).src}
                    alt=""
                  />
                  <span>{profile.nickname}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <ProfileForm
          title="Novo perfil"
          onSave={(input) => {
            void addProfile(input);
            onDone();
          }}
        />
      </div>
    </main>
  );
}
