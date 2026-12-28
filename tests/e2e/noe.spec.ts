import { expect, test, type Page } from '@playwright/test';
import { createProfile, openProfiles } from './profiles';

const node = (page: Page, n: number) =>
  page.getByRole('button', { name: new RegExp(`^Fase ${n}:`) });

const openNoe = (page: Page) =>
  page.getByRole('button', { name: 'Noé e a arca (RASCUNHO)' }).click();

test('concluir a fase abre a próxima, fica por perfil e pode recomeçar', async ({
  page,
}) => {
  await page.goto('./');
  await createProfile(page, 'Ana', 'Leão');
  await openNoe(page);
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);
  await node(page, 1).press('Enter');
  await page.getByRole('button', { name: 'Concluir fase' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(node(page, 1)).toHaveAccessibleName(/concluída/);
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);

  await page.reload();
  await openNoe(page);
  await expect(node(page, 2)).toHaveAccessibleName(/aberta/);

  // A segunda fase só conclui depois da atividade, feita aqui pelo teclado.
  await node(page, 2).press('Enter');
  const finish = page.getByRole('button', { name: 'Concluir fase' });
  await expect(finish).toHaveAttribute('aria-disabled', 'true');
  const help = page.getByRole('button', { name: 'Ajudar' });
  for (let i = 0; i < 3; i++) await help.press('Enter');
  await expect(finish).toHaveAttribute('aria-disabled', 'false');
  await finish.click();
  await page.getByRole('button', { name: 'Continuar' }).press('Enter');
  await expect(node(page, 3)).toHaveAccessibleName(/aberta/);

  // Outro perfil começa do início.
  await page.getByRole('button', { name: 'Início' }).click();
  await openProfiles(page);
  await page.getByRole('textbox', { name: 'Apelido' }).fill('Bia');
  await page.getByRole('radio', { name: 'Peixe' }).check();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await openNoe(page);
  await expect(node(page, 1)).toHaveAccessibleName(/aberta/);
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);

  await page.getByRole('button', { name: 'Início' }).click();
  await openProfiles(page);
  await page.getByRole('button', { name: 'Ana' }).click();
  await openNoe(page);
  await expect(node(page, 3)).toHaveAccessibleName(/aberta/);
  await page.getByRole('button', { name: 'Para o adulto' }).click();
  await page.getByRole('button', { name: 'Recomeçar o mapa' }).click();
  await page.getByRole('button', { name: 'Sim, recomeçar' }).click();
  await expect(node(page, 2)).toHaveAccessibleName(/fechada/);
});
