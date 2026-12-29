import { BackIcon } from '../../ui/icons';
import { IconButton, TopBar } from '../../ui/TopBar';
import { useState, type FormEvent } from 'react';
import {
  AVATAR_IDS,
  NICKNAME_MAX,
  normalizeNickname,
  type AvatarId,
} from '../../services/profileService';
import {
  addProfile,
  chooseProfile,
  useProfileStore,
} from '../../stores/profileStore';
import { AVATARS, avatarOf } from './avatars';
import { StorageWarning } from './StorageWarning';

/** Escolher ou criar perfil. Editar e remover ficam para a Phase 3. */
export function ProfilesScreen({ onDone }: { onDone: () => void }) {
  const profiles = useProfileStore((state) => state.profiles);
  const activeId = useProfileStore((state) => state.activeProfileId);
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>(AVATAR_IDS[0]);
  const [invalid, setInvalid] = useState(false);

  function choose(id: string) {
    void chooseProfile(id);
    onDone();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const valid = normalizeNickname(nickname);
    if (!valid) {
      setInvalid(true);
      return;
    }
    void addProfile({ nickname: valid, avatar });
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

        <form onSubmit={submit} noValidate>
          <h2>Novo perfil</h2>
          <label htmlFor="nickname">Apelido</label>
          <input
            id="nickname"
            type="text"
            autoComplete="off"
            maxLength={NICKNAME_MAX}
            value={nickname}
            aria-invalid={invalid}
            aria-describedby={
              invalid ? 'nickname-help nickname-error' : 'nickname-help'
            }
            onChange={(event) => {
              setNickname(event.target.value);
              setInvalid(false);
            }}
          />
          <p id="nickname-help">Não use o nome completo</p>
          {invalid && (
            <p id="nickname-error" className="field-error">
              Digite um apelido de até {NICKNAME_MAX} letras.
            </p>
          )}

          <fieldset>
            <legend>Avatar</legend>
            <div className="avatar-options">
              {AVATAR_IDS.map((id) => (
                <label key={id} className="avatar-option">
                  <img className="avatar" src={AVATARS[id].src} alt="" />
                  <span>{AVATARS[id].name}</span>
                  <input
                    type="radio"
                    name="avatar"
                    value={id}
                    checked={avatar === id}
                    onChange={() => setAvatar(id)}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" className="button-primary">
            Salvar
          </button>
        </form>
      </div>
    </main>
  );
}
