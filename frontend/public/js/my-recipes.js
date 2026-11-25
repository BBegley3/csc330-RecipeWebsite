import { api, clerk, initializeAuth } from './auth.js';

const recipeList = document.querySelector('#recipe-list');
const status = document.querySelector('#status');
const loadMoreButton = document.querySelector('#load-more');
const perpage = 10;
let page = 1;
let loading = false;
let listVersion = 0;

function resetList() {
  // Ignore any response that belongs to the previous account or filters.
  listVersion++;
  page = 1;
  loading = false;
  recipeList.replaceChildren();
  status.classList.remove('error');
  loadMoreButton.hidden = true;
  if (!clerk?.user) {
    status.textContent = 'Log in to see your recipes.';
    return;
  }
  loadMoreRecipes();
}

async function loadMoreRecipes() {
  if (loading) return;
  loading = true;
  const version = listVersion;
  loadMoreButton.disabled = true;
  status.classList.remove('error');
  status.textContent = 'Loading recipes…';

  // Keep the same search, tags, and sorting for each batch.
  const query = new URLSearchParams(location.search);
  query.delete('limit');
  query.delete('offset');
  query.set('perpage', perpage);
  query.set('page', page);

  try {
    const recipes = await api(`/api/my-recipes?${query}`);
    if (version !== listVersion) return;
    for (const recipe of recipes) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.textContent = recipe.title?.trim() || 'Untitled recipe';
      link.href = `/recipes/${recipe.id}`;

      const visibility = recipe.isPrivate ? ' (private draft)' : ' (public)';
      item.append(link, visibility);
      const editLink = document.createElement('a');
      editLink.textContent = 'Edit';
      editLink.href = `/create?id=${recipe.id}`;
      item.append(' — ', editLink);
      recipeList.append(item);
    }

    page++;
    loadMoreButton.hidden = recipes.length < perpage;
    status.textContent = recipeList.children.length === 0 ? 'You have not created any recipes yet.' : '';
  } catch (error) {
    if (version !== listVersion) return;
    status.textContent = error.message;
    status.classList.add('error');
    loadMoreButton.hidden = false;
  } finally {
    if (version === listVersion) {
      loading = false;
      loadMoreButton.disabled = false;
    }
  }
}

loadMoreButton.addEventListener('click', loadMoreRecipes);
window.addEventListener('popstate', resetList);
initializeAuth(resetList);
