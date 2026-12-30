/**
 * O voltar do aparelho faz o mesmo que o botão de voltar da tela. Há no máximo
 * três níveis abertos sobre o início (o terceiro é o texto de uma cena), e o
 * histórico tem uma entrada para cada
 * um. O histórico não guarda tela: só a profundidade, em `history.state`, que
 * sobrevive a um recarregamento.
 */
import { useEffect, useRef } from 'react';

type Level = 1 | 2 | 3;

interface Open {
  level: Level;
  back: () => void;
}

const opened = new Set<Open>();
let scheduled = false;
/** O app pediu para voltar e o navegador ainda não respondeu. */
let returning = false;
/*
 * Houve toque ou tecla desde a última volta. Sem isso o Chromium do Android
 * pula a entrada criada, e o voltar fecharia o app.
 */
let touched = false;

const depthNow = (): number => history.state?.backDepth ?? 0;

/** Os níveis abertos na tela: 0 é o início. */
const depthWanted = () =>
  Math.max(0, ...Array.from(opened, ({ level }) => level));

function settle() {
  scheduled = false;
  if (returning) return;
  const now = depthNow();
  const wanted = depthWanted();
  if (wanted < now) {
    returning = true;
    touched = false;
    history.go(wanted - now);
  } else if (touched) {
    for (let depth = now + 1; depth <= wanted; depth++) {
      history.pushState({ backDepth: depth }, '');
    }
  }
}

/**
 * Uma vez só, depois que o React terminar: trocar a cena pela atividade fecha e
 * abre o mesmo nível sem mexer no histórico.
 */
function schedule() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(settle);
}

function onUse() {
  touched = true;
  schedule();
}

addEventListener('click', onUse, true);
addEventListener('keydown', onUse, true);
addEventListener('popstate', () => {
  if (returning) {
    returning = false;
    schedule();
    return;
  }
  // Um endereço com "#" não é uma volta: a cena de teste do motor abre assim.
  if (location.hash) return;
  touched = false;
  // O nível logo acima de onde se chegou; ele fecha também o que houver por cima.
  const above = depthNow() + 1;
  for (const entry of opened) if (entry.level === above) entry.back();
  schedule();
});

/**
 * Enquanto `onBack` existe, há algo aberto neste nível, e o voltar do aparelho
 * chama `onBack`. undefined: nada aberto.
 */
export function useBackLevel(
  level: Level,
  onBack: (() => void) | undefined,
): void {
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  });
  const open = onBack !== undefined;

  useEffect(() => {
    // Também ao abrir o app: um recarregamento deixa entradas para trás.
    schedule();
    if (!open) return;
    const entry = { level, back: () => latest.current?.() };
    opened.add(entry);
    return () => {
      opened.delete(entry);
      schedule();
    };
  }, [level, open]);
}
