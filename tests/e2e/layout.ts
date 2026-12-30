import { expect, type Page } from '@playwright/test';

/** O menor alvo de toque, em px. */
const TARGET = 48;

/**
 * Nada passa da largura da tela, e cada botão, campo e avatar visível tem um
 * alvo de pelo menos 48 x 48.
 */
export async function expectLayout(page: Page, screen: string): Promise<void> {
  // A largura pedida, não innerWidth: no celular, o que sobra alarga a janela.
  const { width } = page.viewportSize()!;

  const found = await page.evaluate(
    ([width, target]) => {
      const problems: string[] = [];
      const name = (element: Element) =>
        `${element.tagName.toLowerCase()}.${element.getAttribute('class') ?? ''} "${(
          element.getAttribute('aria-label') ??
          element.textContent ??
          ''
        )
          .trim()
          .slice(0, 40)}"`;
      const visible = (element: Element) =>
        element.checkVisibility({ visibilityProperty: true }) &&
        element.getBoundingClientRect().width > 0;

      /** Onde o toque conta para este elemento. */
      const area = (element: Element): Element => {
        if (element.matches('.chip-action')) {
          // O ::after do botão cobre a ficha: confere tocando perto da borda.
          const chip = element.closest('.profile-chip')!;
          const box = chip.getBoundingClientRect();
          const hit = document.elementFromPoint(
            box.left + 8,
            box.top + box.height / 2,
          );
          return hit === element ? chip : element;
        }
        if (element.matches('input[type=radio]')) {
          return element.closest('label')!;
        }
        if (element.matches('img.avatar')) {
          return element.closest('button, label, .profile-chip') ?? element;
        }
        return element;
      };

      const root = document.documentElement;
      if (root.scrollWidth > width) {
        problems.push(`a página tem ${root.scrollWidth}px de largura`);
      }
      for (const element of document.querySelectorAll('main, main *')) {
        const style = getComputedStyle(element);
        if (
          /auto|scroll/.test(style.overflowY) &&
          element.scrollWidth > element.clientWidth
        ) {
          problems.push(`rola para o lado: ${name(element)}`);
        }
      }

      const content =
        'h1, h2, h3, p, label, legend, li, section, form, input, button, img.avatar';
      for (const element of document.querySelectorAll(content)) {
        if (!visible(element)) continue;
        const box = element.getBoundingClientRect();
        if (box.left < -0.5 || box.right > width + 0.5) {
          problems.push(
            `passa da largura (${box.left} a ${box.right}): ${name(element)}`,
          );
        }
      }

      const targets = document.querySelectorAll('button, input, img.avatar');
      for (const element of targets) {
        if (!visible(element)) continue;
        const box = area(element).getBoundingClientRect();
        // Frações de pixel: 47,99 é 48.
        if (Math.round(box.width) < target || Math.round(box.height) < target) {
          problems.push(
            `alvo de ${box.width} x ${box.height}: ${name(element)}`,
          );
        }
      }
      return problems;
    },
    [width, TARGET] as const,
  );

  expect(found, `${screen} em ${width}px`).toEqual([]);
}

/**
 * A tela inteira à vista: nem a página nem um cartão dela rolam. `mayScroll` é
 * o cartão que pode, como o do texto da cena.
 */
export async function expectNoScroll(
  page: Page,
  screen: string,
  mayScroll = '',
): Promise<void> {
  const found = await page.evaluate((mayScroll) => {
    const scrolling = [
      document.documentElement,
      ...document.querySelectorAll('main *'),
    ]
      .filter(
        (element) =>
          element === document.documentElement ||
          /auto|scroll/.test(getComputedStyle(element).overflowY),
      )
      .filter((element) => !mayScroll || !element.matches(mayScroll))
      .filter((element) => element.scrollHeight > element.clientHeight + 1);
    return scrolling.map(
      (element) =>
        `${element.className || element.tagName}: ${element.scrollHeight} de ${element.clientHeight}`,
    );
  }, mayScroll);
  expect(found, `${screen} rola`).toEqual([]);
}
