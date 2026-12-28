import { useCallback, useEffect, useState } from 'react';

const synth =
  typeof window !== 'undefined' && 'speechSynthesis' in window
    ? window.speechSynthesis
    : undefined;

const isPtBr = (voice: SpeechSynthesisVoice) =>
  voice.lang.replace('_', '-').toLowerCase() === 'pt-br';

/** Narração pela voz do aparelho. Sem voz pt-BR, fica só o texto na tela. */
export function useNarration() {
  const [voices, setVoices] = useState(() => synth?.getVoices() ?? []);

  useEffect(() => {
    if (!synth) return;
    const update = () => setVoices(synth.getVoices());
    synth.addEventListener('voiceschanged', update);
    update();
    return () => {
      synth.removeEventListener('voiceschanged', update);
      synth.cancel();
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!synth) return;
    synth.cancel();
    const all = synth.getVoices();
    const ptBr = all.filter(isPtBr);
    // Lista vazia: alguns aparelhos ainda falam só com o idioma. Lista sem
    // pt-BR: não lê com sotaque de outra língua.
    if (all.length > 0 && ptBr.length === 0) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    // Voz instalada no aparelho primeiro: funciona sem internet.
    utterance.voice =
      ptBr.find((voice) => voice.localService) ?? ptBr[0] ?? null;
    utterance.rate = 0.9;
    synth.speak(utterance);
  }, []);

  const stop = useCallback(() => synth?.cancel(), []);
  const unavailable = !synth || (voices.length > 0 && !voices.some(isPtBr));

  return { speak, stop, unavailable };
}
