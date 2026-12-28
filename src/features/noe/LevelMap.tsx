import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  celebrationLine,
  celebrations,
  gifts,
  levelMap,
  noeStory,
  phaseLine,
  type NarrationLine,
} from '../../content/noe';
import { LANDSCAPE, PORTRAIT, pathData, pointAt } from './levelPath';
import {
  ArkMark,
  Bush,
  Flower,
  GiftArt,
  GiftBox,
  NoahFigure,
  Pine,
  Rock,
  Tree,
} from './mapArt';
import { Audio, Lines } from './parts';
import { useNarration } from './useNarration';

interface LevelMapProps {
  completed: number;
  /** Índice da fase que acabou de ser concluída. */
  finished?: number;
  onExit: () => void;
  onPlay: (index: number) => void;
  onRestart: () => void;
}

const wide = '(orientation: landscape)';

function useLayout() {
  const landscape = useSyncExternalStore(
    (notify) => {
      const query = matchMedia(wide);
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => matchMedia(wide).matches,
  );
  return landscape ? LANDSCAPE : PORTRAIT;
}

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function LevelMap({
  completed,
  finished,
  onExit,
  onPlay,
  onRestart,
}: LevelMapProps) {
  const layout = useLayout();
  const last = noeStory.scenes.length - 1;
  const current = Math.min(completed, last);
  // Onde Noé está no caminho (0 = primeira fase).
  const [at, setAt] = useState(finished ?? current);
  const [walking, setWalking] = useState(false);
  const atRef = useRef(at);
  const frame = useRef(0);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const newGift = gifts.find(
    (gift) => finished !== undefined && gift.afterPhase === finished + 1,
  );
  const [shownGift, setShownGift] = useState(newGift);
  const [party, setParty] = useState(finished);
  const [lines, setLines] = useState<NarrationLine[]>(() =>
    finished === undefined
      ? [levelMap.instruction]
      : [celebrationLine(finished), ...(newGift ? [newGift.line] : [])],
  );
  const [adult, setAdult] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { play, stop, unavailable } = useNarration();
  const first = useRef(lines);

  function walk(target: number, done?: () => void) {
    cancelAnimationFrame(frame.current);
    const from = atRef.current;
    const duration = calm() ? 0 : Math.abs(target - from) * 800;
    let start: number | undefined;
    setWalking(duration > 0);
    const step = (time: number) => {
      start ??= time;
      const part = duration ? Math.min(1, (time - start) / duration) : 1;
      atRef.current = from + (target - from) * part;
      setAt(atRef.current);
      if (part < 1) frame.current = requestAnimationFrame(step);
      else {
        setWalking(false);
        done?.();
      }
    };
    frame.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    play(first.current);
    return () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
    };
  }, [play]);

  function say(next: NarrationLine[]) {
    setLines(next);
    play(next);
  }

  const dialog = party !== undefined || shownGift !== undefined;

  /** Fecha o cartão; depois de uma fase, Noé anda até o lugar que se abriu. */
  function proceed() {
    setParty(undefined);
    setShownGift(undefined);
    stop();
    setLines([levelMap.instruction]);
    if (atRef.current !== current) walk(current);
  }

  function choose(index: number) {
    if (busy.current) return;
    if (index > completed) return say([levelMap.locked]);
    busy.current = true;
    say([phaseLine(index)]);
    const name = new Promise<void>((resolve) => {
      timer.current = setTimeout(resolve, 2000);
    });
    // Abre quando Noé chega e o nome da fase já foi dito.
    walk(index, () => void name.then(() => onPlay(index)));
  }

  const [x, y] = pointAt(layout.points, at);
  const bob = walking ? -Math.abs(Math.sin(at * 18)) * 7 : 0;
  const percent = ([px, py]: [number, number]) => ({
    left: `${(px / layout.width) * 100}%`,
    top: `${(py / layout.height) * 100}%`,
  });
  const portrait = layout === PORTRAIT;
  const celebrate = party !== undefined && !celebrations[party].sober;

  return (
    <div className="level">
      {/* inert: com o cartão aberto, só ele recebe toques e o teclado. */}
      <header className="level-bar" inert={dialog}>
        <button type="button" onClick={onExit}>
          Início
        </button>
        <h1>Noé e a arca</h1>
        <Audio
          unavailable={unavailable}
          onRepeat={() => play(lines)}
          onStop={stop}
        />
        <button
          type="button"
          className="small-button"
          aria-expanded={adult}
          onClick={() => {
            setAdult(!adult);
            setConfirming(false);
          }}
        >
          Para o adulto
        </button>
      </header>

      <div className="level-caption" role="status">
        {!dialog && <Lines lines={lines} />}
      </div>

      <div className="level-area">
        <div
          inert={dialog}
          className="level-board"
          style={{ '--ratio': layout.width / layout.height } as object}
        >
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            aria-hidden="true"
          >
            <rect
              width={layout.width}
              height={layout.height}
              rx="18"
              fill="#86cf5c"
            />
            {(['#c9a75c', '#f2d98c'] as const).map((color, i) => (
              <path
                key={color}
                d={pathData(layout.points)}
                fill="none"
                stroke={color}
                strokeWidth={i ? 40 : 48}
                strokeLinecap="round"
              />
            ))}
            <path
              d={pathData(layout.points)}
              fill="none"
              stroke="#fff4df"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="0 18"
            />
            {(portrait
              ? [
                  [40, 60],
                  [360, 260],
                  [40, 290],
                  [200, 445],
                  [360, 600],
                ]
              : [
                  [60, 80],
                  [250, 60],
                  [420, 320],
                  [660, 320],
                  [865, 220],
                ]
            ).map(([px, py]) => (
              <Tree key={`${px}-${py}`} x={px} y={py} />
            ))}
            <Pine x={portrait ? 170 : 380} y={portrait ? 190 : 70} />
            <Pine x={portrait ? 45 : 130} y={portrait ? 440 : 90} />
            <Bush x={portrait ? 190 : 200} y={portrait ? 600 : 320} />
            <Bush x={portrait ? 350 : 690} y={portrait ? 320 : 60} />
            <Rock x={portrait ? 165 : 330} y={portrait ? 500 : 150} />
            <Rock x={portrait ? 240 : 520} y={portrait ? 35 : 45} />
            <Flower
              x={portrait ? 100 : 150}
              y={portrait ? 130 : 245}
              color="#ef7fa8"
            />
            <Flower
              x={portrait ? 350 : 500}
              y={portrait ? 460 : 70}
              color="#fff4df"
            />
            <Flower
              x={portrait ? 90 : 870}
              y={portrait ? 510 : 320}
              color="#ef7fa8"
            />
            <Flower
              x={portrait ? 300 : 300}
              y={portrait ? 280 : 40}
              color="#ef927c"
            />
            <ArkMark x={layout.points[6][0]} y={layout.points[6][1] - 20} />
          </svg>

          {noeStory.scenes.map((scene, i) => {
            const state =
              i > completed ? 'locked' : i < completed ? 'done' : 'current';
            const note = {
              locked: 'fechada',
              done: 'concluída',
              current: 'aberta',
            }[state];
            return (
              <button
                key={scene.id}
                type="button"
                className={`level-node level-${state}`}
                style={percent(layout.points[i])}
                aria-label={`Fase ${i + 1}: ${scene.title} (${note})`}
                aria-disabled={state === 'locked'}
                onClick={() => choose(i)}
                onFocus={(event) => {
                  // Só pelo teclado; no toque, choose() já fala.
                  if (event.target.matches(':focus-visible') && !busy.current) {
                    say([phaseLine(i)]);
                  }
                }}
              >
                {state === 'locked' ? (
                  <svg
                    viewBox="0 0 24 24"
                    width="28"
                    height="28"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 11V8a5 5 0 0 1 10 0v3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    />
                    <rect
                      x="5"
                      y="11"
                      width="14"
                      height="10"
                      rx="2"
                      fill="currentColor"
                    />
                  </svg>
                ) : (
                  <>
                    {i + 1}
                    {state === 'done' && <span aria-hidden="true">✓</span>}
                  </>
                )}
              </button>
            );
          })}

          {gifts.map((gift, i) => {
            const open = completed >= gift.afterPhase;
            return (
              <button
                key={gift.id}
                type="button"
                className="level-gift"
                style={percent(layout.gifts[i])}
                aria-label={
                  open ? `Presente: ${gift.name}` : 'Presente fechado'
                }
                onClick={() => {
                  setShownGift(open ? gift : undefined);
                  say([open ? gift.line : levelMap.giftLocked]);
                }}
              >
                <GiftBox open={open} />
              </button>
            );
          })}

          {/* Por cima dos botões, sem receber toques. */}
          <svg
            className="level-walker"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            aria-hidden="true"
          >
            <g transform={`translate(${x} ${y - 24 + bob})`}>
              {/* Parado, Noé dá pulinhos; o CSS respeita "reduzir movimento". */}
              <g className={walking ? undefined : 'level-idle'}>
                <NoahFigure />
              </g>
            </g>
          </svg>
        </div>

        {celebrate && (
          // Enfeite de festa, só nas fases alegres. Posições fixas.
          <div className="level-confetti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i}>★</span>
            ))}
          </div>
        )}

        {adult && (
          <section className="level-adult" aria-label="Para o adulto">
            <p>
              {noeStory.biblicalReferences.join(', ')} ·{' '}
              {noeStory.theologicalTheme}
            </p>
            {noeStory.parentNotes.map((note) => (
              <p key={note}>{note}</p>
            ))}
            {confirming ? (
              <>
                <p>Apagar o progresso deste perfil no mapa?</p>
                <button
                  type="button"
                  onClick={() => {
                    setAdult(false);
                    setConfirming(false);
                    setParty(undefined);
                    setShownGift(undefined);
                    onRestart();
                    say([levelMap.instruction]);
                  }}
                >
                  Sim, recomeçar
                </button>
                <button type="button" onClick={() => setConfirming(false)}>
                  Cancelar
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirming(true)}>
                Recomeçar o mapa
              </button>
            )}
          </section>
        )}
      </div>

      {dialog && (
        <div className="level-veil">
          <div
            className={celebrate ? 'level-card level-party' : 'level-card'}
            role="dialog"
            aria-modal="true"
            aria-label={shownGift ? shownGift.name : 'Fase concluída'}
          >
            {shownGift && <GiftArt id={shownGift.id} />}
            <div aria-live="polite">
              <Lines lines={lines} />
            </div>
            <button type="button" onClick={() => play(lines)}>
              ♪ Ouvir de novo
            </button>
            <button
              type="button"
              className="level-continue"
              autoFocus
              onClick={proceed}
            >
              Continuar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
