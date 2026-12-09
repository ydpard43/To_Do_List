import { expect, test } from '@playwright/test';

test('redirects the root url to the tasks page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.locator('ion-title')).toContainText('Mis tareas');
  await expect(page.locator('.empty-state')).toContainText('Aún no tienes tareas.');
});
