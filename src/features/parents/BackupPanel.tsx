import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  parseBackup,
  readDeviceBackup,
  type Backup,
  type NoeRecord,
} from '../../services/backupService';
import { loadNoeState } from '../../services/progressService';
import { openGifts, storyWords } from '../../services/rewards';
import { restoreBackup, useProfileStore } from '../../stores/profileStore';
import { ConfirmAction } from '../../ui/ConfirmAction';

const CREATED =
  'Cópia criada. Confira se ela está nos downloads antes de apagar qualquer coisa.';

const NOBODY = 'Sem perfil';

const focusOnMount = (element: HTMLElement | null) => element?.focus();

/** Há registro de quem jogou sem perfil. */
const played = ({ progress, activities }: NoeRecord) =>
  progress !== null || activities.length > 0;

/** Até onde chegou, com as palavras da tela. */
function reached({ progress, activities }: NoeRecord): string {
  const completed = progress ?? 0;
  const words = storyWords({
    started: progress !== null,
    completed,
    activities,
  });
  const gifts = openGifts({ completed, activities }).length;
  const count =
    gifts === 0
      ? 'Nenhum presente'
      : gifts === 1
        ? '1 presente'
        : `${gifts} presentes`;
  return `${words}. ${count}.`;
}

function download(text: string): void {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, '0');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([text], { type: 'application/json' }),
  );
  link.download = `aventuras-da-biblia-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`;
  link.click();
  // Na mesma hora, há navegador que ainda não leu o arquivo.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

/** Guardar os dados em um arquivo e trazê-los de volta. */
export function BackupPanel() {
  const profiles = useProfileStore((state) => state.profiles);
  // Onde o adulto tocou em guardar, e se deu certo.
  const [saved, setSaved] = useState<{ where: 'top' | 'summary' }>();
  // A cópia escolhida, à espera da confirmação.
  const [chosen, setChosen] = useState<{
    backup: Backup;
    hasNobody: boolean;
    turn: number;
  }>();
  const [restored, setRestored] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  // Se outro arquivo for escolhido durante a leitura, vale o último.
  const latest = useRef(0);

  useEffect(
    () => () => {
      latest.current++;
    },
    [],
  );

  async function save(where: 'top' | 'summary') {
    setSaved(undefined);
    setRestored(false);
    download(await readDeviceBackup());
    setSaved({ where });
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    // Sem isto, escolher o mesmo arquivo de novo não faz nada.
    input.value = '';
    if (!file) return;
    const turn = ++latest.current;
    setChosen(undefined);
    setSaved(undefined);
    setRestored(false);

    const result = parseBackup(await file.text());
    if (!('backup' in result)) return;
    const nobody = await loadNoeState(null);
    if (turn !== latest.current) return;
    setChosen({
      backup: result.backup,
      hasNobody: !!nobody && (nobody.started || nobody.activities.length > 0),
      turn,
    });
  }

  async function restore(backup: Backup) {
    const done = await restoreBackup(backup);
    if (done) {
      setChosen(undefined);
      setSaved(undefined);
      setRestored(true);
      title.current?.focus();
    }
    return done;
  }

  const status = (where: 'top' | 'summary') =>
    saved?.where === where && <p role="status">{CREATED}</p>;

  const erasedNames = [
    ...profiles.map(({ id, nickname }) => ({ id, name: nickname })),
    ...(chosen?.hasNobody ? [{ id: '', name: NOBODY }] : []),
  ];

  return (
    <section className="backup-panel">
      <h2 ref={title} tabIndex={-1}>
        Cópia dos dados
      </h2>
      {restored && <p role="status">Dados trocados pelos da cópia.</p>}
      <p>
        Guarde em um arquivo os perfis, o progresso e os sons deste aparelho. O
        arquivo mostra os apelidos: guarde em um lugar seu.
      </p>
      <button type="button" onClick={() => void save('top')}>
        Guardar uma cópia
      </button>
      {status('top')}

      <label htmlFor="backup-file">Restaurar uma cópia</label>
      <input
        id="backup-file"
        ref={field}
        type="file"
        accept=".json,application/json,application/octet-stream"
        onChange={(event) => void choose(event)}
      />

      {chosen && (
        // A key faz a confirmação começar de novo a cada arquivo.
        <div key={chosen.turn} className="backup-summary">
          <h3 ref={focusOnMount} tabIndex={-1}>
            Cópia de{' '}
            {new Date(chosen.backup.exportedAt).toLocaleDateString('pt-BR')}
          </h3>
          <p>Vai entrar:</p>
          {chosen.backup.profiles.length > 0 ||
          played(chosen.backup.withoutProfile) ? (
            <ul className="backup-incoming">
              {chosen.backup.profiles.map(({ id, nickname, noe }) => (
                <li key={id}>
                  <strong>{nickname}</strong>: {reached(noe)}
                </li>
              ))}
              {played(chosen.backup.withoutProfile) && (
                <li key="">
                  <strong>{NOBODY}</strong>:{' '}
                  {reached(chosen.backup.withoutProfile)}
                </li>
              )}
            </ul>
          ) : (
            <p>nenhum perfil</p>
          )}
          <p>Vai ser apagado deste aparelho:</p>
          {erasedNames.length > 0 ? (
            <ul className="backup-erased">
              {erasedNames.map(({ id, name }) => (
                <li key={id}>{name}</li>
              ))}
            </ul>
          ) : (
            <p>nenhum perfil</p>
          )}
          <button type="button" onClick={() => void save('summary')}>
            Guardar antes uma cópia do que está aqui
          </button>
          {status('summary')}
          <ConfirmAction
            label="Trocar os dados deste aparelho"
            question="Trocar tudo pelos dados da cópia? O que está neste aparelho será apagado. Não dá para desfazer."
            confirmLabel="Sim, trocar tudo"
            onConfirm={() => restore(chosen.backup)}
          />
          <button
            type="button"
            onClick={() => {
              setChosen(undefined);
              setSaved(undefined);
              field.current?.focus();
            }}
          >
            Desistir
          </button>
        </div>
      )}
    </section>
  );
}
