import { useLayoutEffect, useRef } from 'react';

const SMALLEST = 0.68; // 1,31rem x 0,68 ≈ 14px

/**
 * A narração não rola: se ainda não couber (o desenho já cedeu o que podia),
 * a letra diminui aos poucos. Se nem a menor letra couber, a tela fica apertada
 * (data-tight) e o resto cede um pouco. `content` muda quando o texto muda.
 */
export function useFitText<T extends HTMLElement>(content: unknown) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const body = panel.parentElement!;
    const overflows = () => panel.scrollHeight > panel.clientHeight + 1;
    const shrink = () => {
      let scale = 1;
      panel.style.setProperty('--fit', '1');
      while (overflows() && scale > SMALLEST) {
        scale -= 0.04;
        panel.style.setProperty('--fit', String(scale));
      }
    };
    const fit = () => {
      delete body.dataset.tight;
      shrink();
      if (!overflows()) return;
      body.dataset.tight = '';
      shrink();
    };
    fit();
    // Girar o aparelho e a fonte chegar mudam a medida.
    const observer = new ResizeObserver(fit);
    observer.observe(body);
    void document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [content]);

  return ref;
}
