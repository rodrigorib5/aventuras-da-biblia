import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  cueLine,
  levelMap,
  type Episode,
  type Gift,
  type NarrationLine,
} from '../../content/episode';
import { fitLayout, LAYOUTS, pathData, pointAt } from './levelPath';
import { AdultIcon, BackIcon, CheckIcon, LockIcon } from '../../ui/icons';
import { IconButton } from '../../ui/TopBar';
import { SoundToggle } from './SoundToggle';
import { Sprite } from './mapArt';
import { Art } from '../../ui/Art';
import { ContinueButton, EpisodeBar, Lines, SilentHint } from './parts';
import { handDue } from './handDue';
import { PHASES } from '../../services/progressService';
import { openGifts, phaseState } from '../../services/rewards';
import { useNarration } from './useNarration';
import { AdultGate } from '../parents/AdultGate';
import { ConfirmAction } from '../../ui/ConfirmAction';
import { useBackLevel } from '../../ui/useBackLevel';

interface LevelMapProps {
  episode: Episode;
  completed: number;
  /** Dito antes da instrução, quando o mapa acaba de ser aberto. */
  greeting?: NarrationLine;
  /** Índice da fase que acabou de ser concluída. */
  finished?: number;
  /** O presente que essa conclusão acabou de abrir, se abriu algum. */
  newGift?: Gift;
  onExit: () => void;
  /** O cartão da fase concluída foi fechado. */
  onProceed: () => void;
  onPlay: (index: number) => void;
  onRestart: () => void;
}

const wide = '(orientation: landscape)';

function useLayout(phases: number) {
  const landscape = useSyncExternalStore(
    (notify) => {
      const query = matchMedia(wide);
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => matchMedia(wide).matches,
  );
  const layouts = LAYOUTS[phases];
  return landscape ? layouts.landscape : layouts.portrait;
}

export function LevelMap({
  episode,
  completed,
  greeting,
  finished,
  newGift,
  onExit,
  onProceed,
  onPlay,
  onRestart,
}: LevelMapProps) {
  const { story, look, gifts, celebrations, phaseLine, celebrationLine } =
    episode;
  const total = PHASES[episode.id];
  // O mapa mostra só os presentes das fases, um em cada ponta do caminho.
  const trailGifts = gifts.filter(
    (gift) => gift.afterPhase !== undefined && gift.trail !== false,
  );
  const base = useLayout(total);
  const areaRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(base.width / base.height);
  // Os enfeites do caminho são os de Noé: uma história pode trazer os seus.
  const deco = look.deco?.[base.height > base.width ? 'portrait' : 'landscape'];
  const layout = fitLayout(deco ? { ...base, deco } : base, ratio);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setRatio(width / height);
    });
    observer.observe(areaRef.current!);
    return () => observer.disconnect();
  }, []);
  const last = story.scenes.length - 1;
  const current = Math.min(completed, last);
  // Onde o personagem está no caminho (0 = primeira fase).
  const [at, setAt] = useState(finished ?? current);
  const [walking, setWalking] = useState(false);
  const atRef = useRef(at);
  const frame = useRef(0);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [shownGift, setShownGift] = useState(newGift);
  const [party, setParty] = useState(finished);
  const [lines, setLines] = useState<NarrationLine[]>(() =>
    finished === undefined
      ? [levelMap.instruction]
      : [celebrationLine(finished), ...(newGift ? [newGift.line] : [])],
  );
  const [adult, setAdult] = useState(false);
  // O botão que abriu o painel recebe o foco quando ele fecha.
  const adultToggle = useRef<HTMLElement>(null);
  const narration = useNarration();
  const { play, stop, unavailable } = narration;
  // O cartão termina dizendo onde tocar para sair dele.
  const first = useRef(
    finished !== undefined
      ? [...lines, cueLine]
      : greeting
        ? [greeting, ...lines]
        : lines,
  );

  function walk(target: number, done?: () => void) {
    cancelAnimationFrame(frame.current);
    const from = atRef.current;
    // Ele anda mesmo com "reduzir movimento": é o que a criança acompanha.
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

  function say(next: NarrationLine[], card = false) {
    setLines(next);
    play(card ? [...next, cueLine] : next);
  }

  const dialog = party !== undefined || shownGift !== undefined;

  /** Fecha o cartão; depois de uma fase, o personagem anda até o lugar que se abriu. */
  function proceed() {
    onProceed();
    setParty(undefined);
    setShownGift(undefined);
    stop();
    setLines([levelMap.instruction]);
    if (atRef.current !== current) walk(current);
  }

  function closeAdult() {
    setAdult(false);
    adultToggle.current?.focus();
  }

  // O cartão fica por cima do painel.
  useBackLevel(2, dialog ? proceed : adult ? closeAdult : undefined);

  function choose(index: number) {
    if (busy.current) return;
    if (index > completed) return say([levelMap.locked]);
    busy.current = true;
    say([phaseLine(index)]);
    const name = new Promise<void>((resolve) => {
      timer.current = setTimeout(resolve, 2000);
    });
    // Abre quando ele chega e o nome da fase já foi dito.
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
      <EpisodeBar
        inert={dialog}
        story={episode.id}
        title={story.title}
        start={
          <IconButton label="Início" onClick={onExit}>
            <BackIcon />
          </IconButton>
        }
        end={
          <>
            <SoundToggle {...narration} onRepeat={() => play(lines)} />
            <IconButton
              label="Para o adulto"
              aria-expanded={adult}
              onClick={(event) => {
                adultToggle.current = event.currentTarget;
                setAdult(!adult);
              }}
            >
              <AdultIcon />
            </IconButton>
          </>
        }
      />

      {/* Escondido com o painel aberto, que precisa da altura. */}
      <div className="level-caption" role="status" hidden={adult}>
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
              name={look.goal.art}
              x={layout.points[total][0]}
              y={Math.max(layout.points[total][1], 106)}
              size={look.goal.size}
              ay={0.75}
            />
          </svg>

          {story.scenes.map((scene, i) => {
            const state = phaseState(i, completed);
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

          {trailGifts.map((gift, i) => {
            const open = openGifts(gifts, {
              completed,
              activities: [],
            }).includes(gift);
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
                  say([open ? gift.line : levelMap.giftLocked], open);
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
              {/* Parado, dá pulinhos; o CSS respeita "reduzir movimento". */}
              <g className={walking ? undefined : 'level-idle'}>
                <Sprite name={look.walker} x={0} y={0} size={82} ay={0.95} />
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
            {/* Fora da proteção: fechar não apaga nada. */}
            <button
              type="button"
              className="level-adult-close"
              onClick={closeAdult}
            >
              Fechar
            </button>
            <AdultGate>
              <h2>Para o adulto</h2>
              <p className="noe-reference">
                {story.biblicalReferences.join(', ')} · {story.theologicalTheme}
              </p>
              {[...(episode.adultNotes ?? []), ...story.parentNotes].map(
                (note) => (
                  <p key={note}>{note}</p>
                ),
              )}
              <ConfirmAction
                label="Recomeçar o mapa"
                question={`Apagar o progresso e os presentes de ${story.title} deste perfil?`}
                confirmLabel="Sim, recomeçar"
                onConfirm={() => {
                  setAdult(false);
                  setParty(undefined);
                  setShownGift(undefined);
                  onRestart();
                  say([levelMap.instruction]);
                }}
              />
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
              <Art className="level-prize" name={look.gifts[shownGift.id]} />
            ) : (
              <>
                <p className="level-title" aria-hidden="true">
                  Fase {party! + 1} ✓
                </p>
                <Art className="level-prize" name={look.parties[party!]} />
              </>
            )}
            <div aria-live="polite">
              <Lines lines={lines} />
            </div>
            <SoundToggle
              text
              {...narration}
              onRepeat={() => say(lines, true)}
            />
            <ContinueButton
              hand={handDue(narration.current)}
              autoFocus
              onClick={proceed}
            />
          </div>
        </div>
      )}
    </div>
  );
}
