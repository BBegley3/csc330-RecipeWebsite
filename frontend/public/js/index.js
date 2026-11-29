import { api, initializeAuth } from './auth.js';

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
    const recipes = await api(`/api/recipes?${query}`);
    if (version !== listVersion) return;
    
for (const recipe of recipes) {

  // Create recipe card
  const li = document.createElement('li');
  li.className = 'recipe-card';

  // Recipe title
  const title = document.createElement('h3');
  title.textContent = recipe.title?.trim() || 'Untitled Recipe';

  // View Recipe link
  const link = document.createElement('a');
  link.textContent = 'View Recipe';
  link.href = `/recipes/${recipe.id}`;
  link.className = 'view-recipe-btn';

  // Add content to card
  li.append(title, link);

  // Add card to homepage
  recipeList.append(li);
}


    page++;
    loadMoreButton.hidden = recipes.length < perpage;
    status.textContent = recipeList.children.length === 0 ? 'No recipes yet.' : '';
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
resetList();
initializeAuth(resetList);
