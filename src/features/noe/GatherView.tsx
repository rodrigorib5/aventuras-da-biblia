import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animalsLines,
  callLines,
  doorLine,
  introLines,
  memberLine,
  type NoeCall,
} from '../../content/noe';
import type { GameCommand } from '../../game/gameEvents';
import { Art } from '../../ui/Art';
import { playAnimalSound } from './animalSounds';
import { NoeStage } from './NoeStage';
import {
  Lines,
  Nav,
  SceneHeader,
  SilentHint,
  type SceneViewProps,
} from './parts';
import { useFitText } from './useFitText';
import { useNarration } from './useNarration';

/** O mapa: juntar a família, brincar de chamar os animais e entrar na arca. */
export function GatherView({
  scene,
  position,
  onMap,
  onFinish,
}: SceneViewProps) {
  const map = scene.map!;
  const [lines, setLines] = useState(() => introLines(scene));
  const [joined, setJoined] = useState<string[]>([]);
  const [called, setCalled] = useState<string[]>([]);
  const [closed, setClosed] = useState(false);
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
  const gathered = joined.length === map.family.length;
  const panelRef = useFitText<HTMLElement>(`${lines.map((l) => l.id)}${ready}`);

  const say = useCallback(
    (next: typeof lines) => {
      clearTimeout(timer.current);
      setLines(next);
      play(next);
    },
    [play],
  );

  useEffect(() => {
    play(introLines(scene));
    return () => clearTimeout(timer.current);
  }, [scene, play]);

  const join = useCallback(
    (id: string) => {
      const member = map.family.find((item) => item.id === id);
      if (!member || joinedRef.current.includes(id)) return;
      joinedRef.current = [...joinedRef.current, id];
      setJoined(joinedRef.current);
      const all = joinedRef.current.length === map.family.length;
      say([memberLine(member), ...(all ? animalsLines(map) : [])]);
    },
    [map, say],
  );

  const close = useCallback(() => {
    setClosed(true);
    say([doorLine(map)]);
  }, [map, say]);

  function gather() {
    if (!failed) return sendRef.current?.({ type: 'GATHER_NEXT' });
    const next = map.family.find(
      (member) => !joinedRef.current.includes(member.id),
    );
    if (next) join(next.id);
  }

  function call(animal: NoeCall) {
    if (!sendRef.current && !failed) return;
    if (calledRef.current.includes(animal.id)) return;
    calledRef.current = [...calledRef.current, animal.id];
    setCalled(calledRef.current);
    sendRef.current?.({ type: 'CALL_ANIMAL', id: animal.id });
    stop();
    // Sem a cena não há porta a fechar: o último chamado já a conta.
    const last = failed && calledRef.current.length === map.calls.length;
    const next = [...callLines(animal), ...(last ? [doorLine(map)] : [])];
    if (last) setClosed(true);
    setLines(next);
    clearTimeout(timer.current);
    // Primeiro o som do bicho, depois a voz; sem o som, a voz vem na hora.
    if (playAnimalSound(animal.id)) {
      timer.current = setTimeout(() => play(next), 900);
    } else play(next);
  }

  return (
    <>
      <SceneHeader
        title={scene.title}
        onMap={onMap}
        {...narration}
        onRepeat={() => say(lines)}
      />
      <div className="noe-body">
        <NoeStage
          scene={scene}
          onTap={join}
          onDoorClosed={close}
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
          {gathered && !closed && (
            <div
              className="noe-calls"
              role="group"
              aria-label="Chamar os animais (brincadeira)"
            >
              {map.calls.map((animal, i) => (
                <button
                  key={animal.id}
                  type="button"
                  // aria-disabled: o foco do teclado não se perde.
                  aria-disabled={called.includes(animal.id)}
                  // Destaque no primeiro, até a primeira chamada (FR-033).
                  data-hint={i === 0 && called.length === 0 ? true : undefined}
                  onClick={() => call(animal)}
                >
                  <Art name={animal.id === 'passaro' ? 'pomba' : animal.id} />
                  {animal.label}
                </button>
              ))}
            </div>
          )}
          {(ready || failed) && !gathered && (
            <div className="noe-actions">
              <p>Família: {joined.length + 1} de 8</p>
              <button type="button" className="button-primary" onClick={gather}>
                Buscar a família
              </button>
            </div>
          )}
          {closed && <Nav complete onFinish={onFinish} />}
        </div>
      </div>
    </>
  );
}
