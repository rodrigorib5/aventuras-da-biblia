import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cueLine, type Gather } from '../../content/episode';
import { episodes } from '../../content/episodes';
import type { GameCommand } from '../../game/gameEvents';
import { Art } from '../../ui/Art';
import { playAnimalSound } from './animalSounds';
import { SceneStage } from './SceneStage';
import {
  Lines,
  Nav,
  SceneHeader,
  SilentHint,
  type SceneViewProps,
} from './parts';
import { handDue } from './handDue';
import { useFitText } from './useFitText';
import { useNarration } from './useNarration';

/** O mapa: buscar pessoas e, com todas reunidas, chamar o que vem depois. */
export function GatherView({
  story,
  scene,
  position,
  onMap,
  onFinish,
}: SceneViewProps) {
  const { introLines, gatherOf } = episodes[story];
  const gather = useMemo(() => gatherOf(scene)!, [scene, gatherOf]);
  const [lines, setLines] = useState(() => introLines(scene));
  const [joined, setJoined] = useState<string[]>([]);
  const [called, setCalled] = useState<string[]>([]);
  const [closed, setClosed] = useState(false);
  // O som do bicho toca antes da voz: a mão espera também por ele.
  const [calling, setCalling] = useState(false);
  const joinedRef = useRef<string[]>([]);
  const calledRef = useRef<string[]>([]);
  const sendRef = useRef<((command: GameCommand) => void) | null>(null);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  // Sem o desenho, os botões fazem o que a cena faria.
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const narration = useNarration();
  const { play, stop, unavailable } = narration;
  const gathered = joined.length === gather.people.length;
  const panelRef = useFitText<HTMLElement>(`${lines.map((l) => l.id)}${ready}`);

  /** `last`: depois desta fala, o botão de concluir é o que resta. */
  const say = useCallback(
    (next: typeof lines, last = false) => {
      clearTimeout(timer.current);
      setCalling(false);
      setLines(next);
      play(last ? [...next, cueLine] : next);
    },
    [play],
  );

  useEffect(() => {
    play(introLines(scene));
    return () => clearTimeout(timer.current);
  }, [scene, play, introLines]);

  const join = useCallback(
    (id: string) => {
      const member = gather.people.find((item) => item.id === id);
      if (!member || joinedRef.current.includes(id)) return;
      joinedRef.current = [...joinedRef.current, id];
      setJoined(joinedRef.current);
      const all = joinedRef.current.length === gather.people.length;
      say([member.line, ...(all ? gather.gathered : [])]);
    },
    [gather, say],
  );

  const close = useCallback(() => {
    setClosed(true);
    say([gather.closing], true);
  }, [gather, say]);

  function fetchNext() {
    if (!failed) return sendRef.current?.({ type: 'GATHER_NEXT' });
    const next = gather.people.find(
      (member) => !joinedRef.current.includes(member.id),
    );
    if (next) join(next.id);
  }

  function call(item: Gather['calls'][number]) {
    if (!sendRef.current && !failed) return;
    if (calledRef.current.includes(item.id)) return;
    calledRef.current = [...calledRef.current, item.id];
    setCalled(calledRef.current);
    const done = calledRef.current.length === gather.calls.length;
    sendRef.current?.({ type: 'CALL', id: item.id });
    stop();
    // Sem a cena não há animação para esperar: o último chamado já conta o fecho.
    const last = failed && done;
    const next = [...item.lines, ...(last ? [gather.closing] : [])];
    // Com alvos ainda por tocar na cena, a voz diz o que fazer.
    if (done && !failed && gather.follow) next.push(gather.follow);
    if (last) setClosed(true);
    setLines(next);
    clearTimeout(timer.current);
    const spoken = last ? [...next, cueLine] : next;
    // Primeiro o som do bicho, depois a voz; sem o som, a voz vem na hora.
    const sounded = playAnimalSound(item.id);
    setCalling(sounded);
    if (sounded) {
      timer.current = setTimeout(() => {
        setCalling(false);
        play(spoken);
      }, 900);
    } else play(spoken);
  }

  // Um toque no desenho: numa pessoa, ou no lugar de um chamado.
  function tapped(id: string) {
    const item = gather.calls.find((entry) => entry.id === id);
    if (item) call(item);
    else join(id);
  }

  // Depois dos chamados, há cenas em que a criança ainda leva o povo.
  const following =
    !!gather.follow && !failed && called.length === gather.calls.length;

  return (
    <>
      <SceneHeader
        story={story}
        title={scene.title}
        onMap={onMap}
        {...narration}
        onRepeat={() => say(lines, closed)}
      />
      <div className="noe-body">
        <SceneStage
          story={story}
          scene={scene}
          onTap={tapped}
          onSceneEnd={close}
          onReady={onReady}
          onFail={onFail}
          sendRef={sendRef}
        />
        <section className="noe-panel" ref={panelRef}>
          <p className="noe-reference">
            {scene.reference} · cena {position}
          </p>
          <Lines lines={lines} />
          <SilentHint show={unavailable} />
        </section>
        <div className="noe-footer">
          {following && !closed && (
            <div className="noe-actions">
              <button
                type="button"
                className="button-primary"
                // O botão do último chamado saiu: o foco vem para cá.
                autoFocus
                onClick={() => sendRef.current?.({ type: 'TAP_NEXT' })}
              >
                Ajudar
              </button>
            </div>
          )}
          {gathered && !closed && !following && (
            <div
              className="noe-calls"
              role="group"
              aria-label={gather.callsLabel}
            >
              {gather.calls.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  // aria-disabled: o foco do teclado não se perde.
                  aria-disabled={called.includes(item.id)}
                  // Destaque no primeiro, até a primeira chamada (FR-033).
                  data-hint={i === 0 && called.length === 0 ? true : undefined}
                  onClick={() => call(item)}
                >
                  <Art name={item.art} />
                  {item.label}
                </button>
              ))}
            </div>
          )}
          {(ready || failed) && !gathered && (
            <div className="noe-actions">
              <p>
                {gather.counter}: {joined.length + gather.start} de{' '}
                {gather.people.length + gather.start}
              </p>
              <button
                type="button"
                className="button-primary"
                onClick={fetchNext}
              >
                {gather.button}
              </button>
            </div>
          )}
          {closed && (
            <Nav
              complete
              hand={!calling && handDue(narration.current)}
              onFinish={onFinish}
            />
          )}
        </div>
      </div>
    </>
  );
}
