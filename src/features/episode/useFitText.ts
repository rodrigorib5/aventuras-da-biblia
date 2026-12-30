import { useLayoutEffect, useRef } from 'react';

const SMALLEST = 0.68; // 1,31rem x 0,68 ≈ 14px

/**
 * O cartão da narração evita rolar: se o texto não couber, a letra diminui aos
 * poucos; na menor, o cartão rola. `content` muda quando o texto muda ou o
 * cartão abre.
 */
export function useFitText<T extends HTMLElement>(content: unknown) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const fit = () => {
      let scale = 1;
      panel.style.setProperty('--fit', '1');
      while (panel.scrollHeight > panel.clientHeight + 1 && scale > SMALLEST) {
        scale -= 0.04;
        panel.style.setProperty('--fit', String(scale));
      }
    };
    fit();
    // Girar o aparelho e a fonte chegar mudam a medida.
    const observer = new ResizeObserver(fit);
    observer.observe(panel.parentElement!);
    void document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [content]);

  return ref;
}
