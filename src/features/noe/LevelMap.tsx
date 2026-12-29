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
import { fitLayout, LANDSCAPE, PORTRAIT, pathData, pointAt } from './levelPath';
import {
  AdultIcon,
  BackIcon,
  CheckIcon,
  LockIcon,
  SoundIcon,
  StopIcon,
} from '../../ui/icons';
import { IconButton, TopBar } from '../../ui/TopBar';
import { SoundToggle } from './SoundToggle';
import { Sprite } from './mapArt';
import { Art } from '../../ui/Art';
import { DRAFT_NOTE, Lines, SilentHint } from './parts';
import { useNarration } from './useNarration';
import { AdultGate } from '../parents/AdultGate';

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

export function LevelMap({
  completed,
  finished,
  onExit,
  onPlay,
  onRestart,
}: LevelMapProps) {
  const base = useLayout();
  const areaRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(base.width / base.height);
  const layout = fitLayout(base, ratio);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setRatio(width / height);
    });
    observer.observe(areaRef.current!);
    return () => observer.disconnect();
  }, []);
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
  const { play, stop, playing, unavailable } = useNarration();
  const first = useRef(lines);

  function walk(target: number, done?: () => void) {
    cancelAnimationFrame(frame.current);
    const from = atRef.current;
    // Noé anda mesmo com "reduzir movimento": é o que a criança acompanha.
    const duration = Math.abs(target - from) * 800;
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
  const celebrate = party !== undefined && !celebrations[party].sober;

  return (
    <div className="level">
      {/* inert: com o cartão aberto, só ele recebe toques e o teclado. */}
      <TopBar
        inert={dialog}
        title="Noé e a arca"
        note={DRAFT_NOTE}
        start={
          <IconButton label="Início" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
        end={
          <>
            <SoundToggle
              playing={playing}
              onRepeat={() => play(lines)}
              onStop={stop}
            />
            <IconButton
              label="Para o adulto"
              aria-expanded={adult}
              onClick={() => {
                setAdult(!adult);
                setConfirming(false);
              }}
            >
              <AdultIcon />
            </IconButton>
          </>
        }
      />

      <div className="level-caption" role="status">
        {!dialog && <Lines lines={lines} />}
        <SilentHint show={unavailable} />
      </div>

      <div className="level-area" ref={areaRef}>
        {/* Coberto pelo painel do adulto, o mapa também fica fora do Tab. */}
        <div
          inert={dialog || adult}
          className="level-board"
          style={{ '--ratio': layout.width / layout.height } as object}
        >
          <svg
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            aria-hidden="true"
          >
            {layout.deco.map(([px, py, name, size]) => (
              <Sprite
                key={`${px}-${py}`}
                name={name}
                x={px}
                y={py}
                size={size}
              />
            ))}
            {(
              [
                ['#b98a4a', 52],
                ['#f5dc92', 40],
              ] as const
            ).map(([color, width]) => (
              <path
                key={color}
                d={pathData(layout.points)}
                fill="none"
                stroke={color}
                strokeWidth={width}
                strokeLinecap="round"
              />
            ))}
            <path
              d={pathData(layout.points)}
              fill="none"
              stroke="#fff5d3"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="0 20"
            />
            <Sprite
              name="arca"
              x={layout.points[6][0]}
              y={Math.max(layout.points[6][1], 106)}
              size={136}
              ay={0.75}
            />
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
                  <LockIcon />
                ) : state === 'done' ? (
                  <CheckIcon />
                ) : (
                  i + 1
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
                <Art name="presente" />
              </button>
            );
          })}

          {/* Por cima dos botões, sem receber toques. */}
          <svg
            className="level-walker"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            aria-hidden="true"
          >
            <g transform={`translate(${x} ${y - 22 + bob})`}>
              {/* Parado, Noé dá pulinhos; o CSS respeita "reduzir movimento". */}
              <g className={walking ? undefined : 'level-idle'}>
                <Sprite name="noe" x={0} y={0} size={82} ay={0.95} />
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
            <AdultGate>
              <h2>Para o adulto</h2>
              <p className="noe-reference">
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
                    className="button-danger"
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
                <button
                  type="button"
                  className="button-danger"
                  onClick={() => setConfirming(true)}
                >
                  Recomeçar o mapa
                </button>
              )}
            </AdultGate>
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
            {shownGift ? (
              <Art
                className="level-prize"
                name={shownGift.id === 'arco' ? 'arcoiris' : 'folha'}
              />
            ) : (
              <>
                <p className="level-title" aria-hidden="true">
                  Fase {party! + 1} ✓
                </p>
                <Art
                  className="level-prize"
                  name={
                    (
                      [
                        'noe',
                        'madeira',
                        'arca',
                        'nuvem',
                        'pombaFolha',
                        'arcoiris',
                      ] as const
                    )[party!]
                  }
                />
              </>
            )}
            <div aria-live="polite">
              <Lines lines={lines} />
            </div>
            <button type="button" onClick={playing ? stop : () => play(lines)}>
              {playing ? <StopIcon /> : <SoundIcon />}
              {playing ? 'Parar' : 'Ouvir de novo'}
            </button>
            <button
              type="button"
              className="button-primary"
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
