import { describe, expect, it } from 'vitest';
import { fitView } from '../../src/game/view';

/** O ponto da tela (px CSS) em que um ponto da cena aparece. */
function onScreen(
  view: ReturnType<typeof fitView>,
  screen: { width: number; height: number },
  x: number,
  y: number,
): [number, number] {
  const perUnit = screen.width / (view.right - view.left);
  return [(x - view.left) * perUnit, (y - view.top) * perUnit];
}

describe('enquadramento da cena', () => {
  const screen = { left: 0, top: 0, width: 390, height: 700 };

  it('em pé, o desenho usa a largura toda, no meio da área livre', () => {
    const area = { left: 0, top: 90, width: 390, height: 470 };
    const view = fitView(screen, area, 2);
    const [left, top] = onScreen(view, screen, 0, 0);
    const [right, bottom] = onScreen(view, screen, 1024, 768);
    expect(left).toBeCloseTo(0);
    expect(right).toBeCloseTo(390);
    expect((top + bottom) / 2).toBeCloseTo(90 + 470 / 2);
    // Céu e chão continuam até as bordas.
    expect(view.top).toBeLessThan(0);
    expect(view.bottom).toBeGreaterThan(768);
    expect([view.width, view.height]).toEqual([780, 1400]);
  });

  it('deitado, o desenho usa a altura da área, sem cortar os lados', () => {
    const wide = { left: 0, top: 0, width: 568, height: 320 };
    const area = { left: 112, top: 58, width: 344, height: 254 };
    const view = fitView(wide, area, 1);
    const [left, top] = onScreen(view, wide, 0, 0);
    const [right, bottom] = onScreen(view, wide, 1024, 768);
    expect(top).toBeCloseTo(58);
    expect(bottom).toBeCloseTo(312);
    expect(left).toBeGreaterThanOrEqual(112 - 0.001);
    expect(right).toBeLessThanOrEqual(456 + 0.001);
    expect(view.left).toBeLessThan(0);
    expect(view.right).toBeGreaterThan(1024);
  });

  it('o canvas não passa do dobro da tela, de 1,2 MP nem da maior textura', () => {
    expect(fitView(screen, screen, 3).width).toBe(780);
    const tablet = { left: 0, top: 0, width: 1366, height: 768 };
    const view = fitView(tablet, tablet, 2);
    expect(view.width * view.height).toBeLessThan(1_202_000);
    const strip = { left: 0, top: 0, width: 8000, height: 100 };
    expect(fitView(strip, strip, 2).width).toBe(4096);
  });
});
