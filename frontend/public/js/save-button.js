import { api, clerk } from './auth.js';

// Shared by recipe cards and the individual recipe page.
export function createSaveButton(recipe, status, onChange) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'save-recipe-button';
  // Wait until Clerk is ready, just like the header's login button.
  button.disabled = document.querySelector('#login').disabled;

  function updateButton() {
    button.textContent = recipe.isSaved ? '★' : '☆';
    button.setAttribute('aria-pressed', String(recipe.isSaved));
    button.setAttribute('aria-label', 'Save recipe');
    button.title = recipe.isSaved ? 'Unsave recipe' : 'Save recipe';
  }

  updateButton();

  button.addEventListener('click', async () => {
    if (!clerk.user) {
      clerk.openSignIn();
      return;
    }

    const userId = clerk.user.id;
    button.disabled = true;
    status.textContent = '';
    status.classList.remove('error');

    try {
      if (recipe.isSaved) {
        await api(`/api/saved-recipes/${recipe.id}`, { method: 'DELETE' });
      } else {
        await api('/api/saved-recipes', {
          method: 'POST',
          body: JSON.stringify({ recipe_id: recipe.id })
        });
      }

      // Ignore an old request after leaving the page or changing accounts.
      if (!button.isConnected || clerk.user?.id !== userId) return;

      recipe.isSaved = !recipe.isSaved;
      recipe.save_count += recipe.isSaved ? 1 : -1;
      updateButton();
      onChange();
    } catch (error) {
      if (!button.isConnected || clerk.user?.id !== userId) return;
      status.textContent = error.message;
      status.classList.add('error');
    } finally {
      button.disabled = false;
    }
  });

  return button;
}
