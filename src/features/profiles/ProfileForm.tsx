import { useState, type FormEvent } from 'react';
import {
  AVATAR_IDS,
  NICKNAME_MAX,
  normalizeNickname,
  type ProfileInput,
} from '../../services/profileService';
import { AVATARS, avatarOf } from './avatars';

interface ProfileFormProps {
  title: string;
  /** O perfil que está sendo editado; sem ele, é um perfil novo. */
  initial?: ProfileInput;
  onSave: (input: ProfileInput) => void;
  onCancel?: () => void;
}

const focusOnMount = (element: HTMLElement | null) => element?.focus();

/** Apelido e avatar. Só um formulário por vez na tela. */
export function ProfileForm({
  title,
  initial,
  onSave,
  onCancel,
}: ProfileFormProps) {
  const [nickname, setNickname] = useState(initial?.nickname ?? '');
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATAR_IDS[0]);
  const [invalid, setInvalid] = useState(false);
  // Na edição o formulário fica dentro de uma seção, e o foco vem para o título:
  // focar o campo abriria o teclado do celular sobre os avatares.
  const Heading = initial ? 'h3' : 'h2';

  function submit(event: FormEvent) {
    event.preventDefault();
    const valid = normalizeNickname(nickname);
    if (!valid) {
      setInvalid(true);
      return;
    }
    onSave({ nickname: valid, avatar });
  }

  return (
    <form className="profile-form" onSubmit={submit} noValidate>
      <Heading
        tabIndex={initial ? -1 : undefined}
        ref={initial ? focusOnMount : undefined}
      >
        {title}
      </Heading>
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
                // Um avatar de outra versão aparece como o padrão, e só muda no
                // dado se a pessoa escolher outro.
                checked={avatarOf(avatar) === AVATARS[id]}
                onChange={() => setAvatar(id)}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" className="button-primary">
        Salvar
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel}>
          Cancelar
        </button>
      )}
    </form>
  );
}
