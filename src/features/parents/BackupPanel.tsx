import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  BACKUP_LIMIT,
  BACKUP_STORIES,
  parseBackup,
  readDeviceBackup,
  type Backup,
  type BackupProblem,
  type BackupStory,
  type StoryRecord,
  type StoryRecords,
} from '../../services/backupService';
import { episodes } from '../../content/episodes';
import { STORIES } from '../../content/storyIndex';
import {
  loadState,
  PHASES,
  type StoryState,
} from '../../services/progressService';
import { openGifts, storyWords } from '../../services/rewards';
import { restoreBackup, useProfileStore } from '../../stores/profileStore';
import { ConfirmAction } from '../../ui/ConfirmAction';

const CREATED =
  'Cópia criada. Confira se ela está nos downloads antes de apagar qualquer coisa.';

const NOBODY = 'Sem perfil';

/** Como o aviso de cópia antiga chama cada história. */
const HEROES: Record<BackupStory, string> = {
  noe: 'Noé',
  moises: 'Moisés',
  davi: 'Davi',
  daniel: 'Daniel',
};

/** "de Daniel"; "de Davi e de Daniel"; "de Moisés, de Davi e de Daniel". */
const ofThem = (stories: BackupStory[]) => {
  const names = stories.map((story) => `de ${HEROES[story]}`);
  const last = names.pop();
  return names.length > 0 ? `${names.join(', ')} e ${last}` : last;
};

const PROBLEMS: Record<BackupProblem | 'too-big' | 'unreadable', string> = {
  'too-big': 'Este arquivo é grande demais para ser uma cópia deste app.',
  'not-backup': 'Este arquivo não é uma cópia do Aventuras da Bíblia.',
  newer:
    'Esta cópia foi feita por uma versão mais nova do app. Atualize o app e tente de novo.',
  damaged: 'Esta cópia está incompleta ou foi alterada.',
  unreadable: 'Não foi possível ler o arquivo.',
};

const focusOnMount = (element: HTMLElement | null) => element?.focus();

/** Há registro de quem jogou sem perfil. */
const played = (records: StoryRecords) =>
  BACKUP_STORIES.some(
    (story) =>
      records[story].progress !== null || records[story].activities.length > 0,
  );

/** O mesmo, do que está no aparelho. */
const onDevice = (state: StoryState | undefined) =>
  !!state && (state.started || state.activities.length > 0);

/** Até onde chegou, com as palavras da tela. */
function reached(
  story: BackupStory,
  { progress, activities }: StoryRecord,
): string {
  const completed = progress ?? 0;
  const words = storyWords(
    { started: progress !== null, completed, activities },
    PHASES[story],
  );
  const gifts = openGifts(episodes[story].gifts, {
    completed,
    activities,
  }).length;
  const count =
    gifts === 0
      ? 'Nenhum presente'
      : gifts === 1
        ? '1 presente'
        : `${gifts} presentes`;
  return `${words}. ${count}.`;
}

/** Uma pessoa do resumo, com uma linha por história. */
const Incoming = ({
  name,
  records,
}: {
  name: string;
  records: StoryRecords;
}) => (
  <li>
    <strong>{name}</strong>
    {BACKUP_STORIES.map((story) => (
      <span key={story} className="backup-story">
        {' '}
        {STORIES[story].name}: {reached(story, records[story])}
      </span>
    ))}
  </li>
);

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
  const storage = useProfileStore((state) => state.storage);
  const profiles = useProfileStore((state) => state.profiles);
  // Onde o adulto tocou em guardar, e se deu certo.
  const [saved, setSaved] = useState<{
    where: 'top' | 'summary';
    failed: boolean;
  }>();
  // turn faz o leitor de tela repetir o aviso a cada arquivo recusado.
  const [refused, setRefused] = useState<{
    problem: keyof typeof PROBLEMS;
    turn: number;
  }>();
  // A cópia escolhida, à espera da confirmação.
  const [chosen, setChosen] = useState<{
    backup: Backup;
    hasNobody: boolean;
    /** O aviso de um arquivo de formato anterior; undefined no atual. */
    older?: string;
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
    try {
      download(await readDeviceBackup());
      setSaved({ where, failed: false });
    } catch (error) {
      console.warn(error);
      setSaved({ where, failed: true });
    }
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
    setRefused(undefined);
    const refuse = (problem: keyof typeof PROBLEMS) => {
      if (turn === latest.current) setRefused({ problem, turn });
    };

    // O tamanho se confere antes de ler: um arquivo enorme travaria o aparelho.
    if (file.size > BACKUP_LIMIT) return refuse('too-big');
    let text: string;
    try {
      text = await file.text();
    } catch (error) {
      console.warn(error);
      return refuse('unreadable');
    }
    const result = parseBackup(text);
    if ('problem' in result) return refuse(result.problem);

    const nobody = await Promise.all(
      BACKUP_STORIES.map((story) => loadState(story, null)),
    );
    let older: string | undefined;
    const { missing } = result;
    if (missing.length > 0) {
      const owners = [...profiles.map(({ id }) => id), null];
      const lost = await Promise.all(
        missing.map(async (story) => {
          const states = await Promise.all(
            owners.map((id) => loadState(story, id)),
          );
          // Sem resposta do aparelho, o aviso vale: pode haver o que perder.
          return states.some((state) => !state || onDevice(state));
        }),
      );
      const erased = missing.filter((_, i) => lost[i]);
      const what = missing.length === 1 ? 'a história' : 'as histórias';
      older = `Esta cópia é de uma versão anterior e não traz ${what} ${ofThem(missing)}.`;
      if (erased.length > 0) {
        older += ` O progresso ${ofThem(erased)} neste aparelho será apagado.`;
      }
    }
    if (turn !== latest.current) return;
    setChosen({
      backup: result.backup,
      hasNobody: nobody.some(onDevice),
      older,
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
    saved?.where === where &&
    (saved.failed ? (
      <p role="alert" className="field-error">
        Não foi possível ler os dados deste aparelho. Nenhuma cópia foi feita.
      </p>
    ) : (
      <p role="status">{CREATED}</p>
    ));

  const erasedNames = [
    ...profiles.map(({ id, nickname }) => ({ id, name: nickname })),
    ...(chosen?.hasNobody ? [{ id: '', name: NOBODY }] : []),
  ];

  if (storage === 'unavailable') {
    return (
      <section className="backup-panel">
        <h2>Cópia dos dados</h2>
        <p>
          Este aparelho não está guardando dados: não há o que copiar nem onde
          restaurar.
        </p>
      </section>
    );
  }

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
      {refused && (
        <p key={refused.turn} role="alert" className="field-error">
          {PROBLEMS[refused.problem]} Nada foi mudado.
        </p>
      )}

      {chosen && (
        // A key faz a confirmação começar de novo a cada arquivo.
        <div key={chosen.turn} className="backup-summary">
          <h3 ref={focusOnMount} tabIndex={-1}>
            Cópia de{' '}
            {new Date(chosen.backup.exportedAt).toLocaleDateString('pt-BR')}
          </h3>
          {chosen.older && <p className="backup-older">{chosen.older}</p>}
          <p>Vai entrar:</p>
          {chosen.backup.profiles.length > 0 ||
          played(chosen.backup.withoutProfile) ? (
            <ul className="backup-incoming">
              {chosen.backup.profiles.map((profile) => (
                <Incoming
                  key={profile.id}
                  name={profile.nickname}
                  records={profile}
                />
              ))}
              {played(chosen.backup.withoutProfile) && (
                <Incoming
                  key=""
                  name={NOBODY}
                  records={chosen.backup.withoutProfile}
                />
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
