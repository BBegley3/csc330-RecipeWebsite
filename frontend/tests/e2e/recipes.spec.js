const { test, expect } = require('@playwright/test');

test('visitor opens recipe from the public feed', async ({ page }) => {
  await page.goto('/');

  // wait for auth
  await expect(page.locator('#login')).toBeEnabled();

  const firstRecipe = page.locator('#recipe-list a').first();
  await expect(firstRecipe).toBeVisible();

  const title = await firstRecipe.textContent();

  await firstRecipe.click();

  await expect(page).toHaveURL(/\/recipes\/\d+$/);
  await expect(page.locator('#recipe h1')).toHaveText(title);
});

test('signed-out visitor cannot save a recipe', async ({ page }) => {
  await page.goto('/create');

  // wait for auth
  await expect(page.locator('#login')).toBeEnabled();

  await page.locator('input[name="title"]').fill('Visitor recipe');

  await expect(page.locator('#save')).toBeDisabled();
});