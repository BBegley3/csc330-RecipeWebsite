const { test, expect } = require('@playwright/test');

// Fake sign-in and one recipe so these browser tests do not need a real account.
// Database saving is checked separately by the backend integration tests.
async function setupRecipe(page, saved, signedIn) {
  await page.addInitScript(isSignedIn => {
    window.signInOpened = false;
    window.Clerk = {
      user: isSignedIn ? { id: 'test-user' } : null,
      session: { getToken: async () => isSignedIn ? 'test-token' : null },
      load: async () => {},
      mountUserButton: () => {},
      unmountUserButton: () => {},
      openSignIn: () => { window.signInOpened = true; },
      addListener(callback) { callback({ user: this.user }); }
    };
  }, signedIn);

  // Use a fake Clerk key and scripts instead of contacting Clerk.
  await page.route('**/config', route => route.fulfill({
    json: {
      clerkPublishableKey: 'pk_test_' + Buffer.from('clerk.example.test$').toString('base64')
    }
  }));
  await page.route('https://clerk.example.test/**', route => route.fulfill({
    contentType: 'application/javascript', body: ''
  }));

  await page.route('**/api/recipes?*', route => route.fulfill({
    json: [{
      id: 1,
      title: 'Test pancakes',
      isSaved: saved,
      save_count: saved ? 1 : 0
    }]
  }));
}

test('fills the star when a recipe is saved', async ({ page }) => {
  await setupRecipe(page, false, true);
  await page.route('**/api/saved-recipes', route => route.fulfill({
    status: 201, json: { recipeId: 1 }
  }));
  await page.goto('/');
  const star = page.locator('.save-recipe-button');
  await expect(star).toBeEnabled();

  await star.click();

  await expect(star).toHaveText('★');
});

test('empties the star when a recipe is unsaved', async ({ page }) => {
  // Arrange
  await setupRecipe(page, true, true);
  await page.route('**/api/saved-recipes/1', route => route.fulfill({
    status: 204, body: ''
  }));
  await page.goto('/');
  const star = page.locator('.save-recipe-button');
  await expect(star).toBeEnabled();

  await star.click();

  await expect(star).toHaveText('☆');
});

test('opens sign-in when a visitor clicks a star', async ({ page }) => {
  await setupRecipe(page, false, false);
  await page.goto('/');
  const star = page.locator('.save-recipe-button');
  await expect(star).toBeEnabled();

  await star.click();

  expect(await page.evaluate(() => window.signInOpened)).toBe(true);
});
