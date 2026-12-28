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
import { AnimalIcon } from './AnimalIcon';
import { playAnimalSound } from './animalSounds';
import { NoeStage } from './NoeStage';
import { Audio, Lines, Nav, type SceneViewProps } from './parts';
import { useNarration } from './useNarration';

/** O mapa: juntar a família, brincar de chamar os animais e entrar na arca. */
export function MapView({
  scene,
  position,
  onExit,
  onBack,
  onNext,
  onRestart,
}: SceneViewProps) {
  const map = scene.map!;
  const [lines, setLines] = useState(() => introLines(scene));
  const [joined, setJoined] = useState<string[]>([]);
  const [called, setCalled] = useState<string[]>([]);
  const [closed, setClosed] = useState(false);
  const joinedRef = useRef<string[]>([]);
  const calledRef = useRef<string[]>([]);
  const sendRef = useRef<((command: GameCommand) => void) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { play, stop, unavailable } = useNarration();
  const gathered = joined.length === map.family.length;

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

  function call(animal: NoeCall) {
    if (!sendRef.current || calledRef.current.includes(animal.id)) return;
    calledRef.current = [...calledRef.current, animal.id];
    setCalled(calledRef.current);
    sendRef.current({ type: 'CALL_ANIMAL', id: animal.id });
    stop();
    playAnimalSound(animal.id);
    const next = callLines(animal);
    setLines(next);
    // Primeiro o som do bicho, depois a voz.
    clearTimeout(timer.current);
    timer.current = setTimeout(() => play(next), 900);
  }

  return (
    <div className="noe-body">
      <NoeStage
        scene={scene}
        onTap={join}
        onDoorClosed={close}
        sendRef={sendRef}
      />
      <section className="noe-panel noe-map-panel">
        <h1>{scene.title}</h1>
        <p className="noe-reference">
          {scene.reference} · cena {position}
        </p>
        {!gathered && (
          <div className="noe-actions">
            <p>Família: {joined.length + 1} de 8</p>
            <button
              type="button"
              onClick={() => sendRef.current?.({ type: 'GATHER_NEXT' })}
            >
              Buscar a família
            </button>
          </div>
        )}
        {gathered && !closed && (
          <div
            className="noe-calls"
            role="group"
            aria-label="Chamar os animais (brincadeira)"
          >
            {map.calls.map((animal) => (
              <button
                key={animal.id}
                type="button"
                // aria-disabled: o foco do teclado não se perde.
                aria-disabled={called.includes(animal.id)}
                onClick={() => call(animal)}
              >
                <AnimalIcon id={animal.id} />
                {animal.label}
              </button>
            ))}
          </div>
        )}
        <Lines lines={lines} />
        <Audio
          unavailable={unavailable}
          onRepeat={() => say(lines)}
          onStop={() => {
            clearTimeout(timer.current);
            stop();
          }}
        />
      </section>
      <Nav
        complete={closed}
        onExit={onExit}
        onBack={onBack}
        onNext={onNext}
        onRestart={onRestart}
      />
    </div>
  );
}
