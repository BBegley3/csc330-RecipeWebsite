import { api, initializeAuth } from './auth.js';
import { createSaveButton } from './save-button.js';

const recipeList = document.querySelector('#recipe-list');
const status = document.querySelector('#status');
const loadMoreButton = document.querySelector('#load-more');
const perpage = 10;
let page = 1;
let loading = false;
let listVersion = 0;

function resetList() {
  const query = new URLSearchParams(location.search);
  const search = query.get('search') || '';

  document.querySelector('#search-input').value = search;

  let heading = 'Popular Recipes';

  if (search.trim()) {
    heading = 'Search Results';
  } else if (query.has('tags')) {
    heading = 'Filtered Recipes';
  } else if (
    query.get('sort_by') === 'createdAt' ||
    query.get('order') === 'ASC'
  ) {
    heading = 'Recipes';
  }

  document.querySelector('#heading').textContent = heading;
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
  const card = document.createElement('li');
  card.className = 'recipe-card';

  const recipeTitle = recipe.title?.trim() || 'Untitled recipe';

  // Show an image only if it loads successfully.
  if (recipe.img?.trim()) {
    const image = document.createElement('img');
    image.src = recipe.img.trim();
    image.alt = recipeTitle;
    image.className = 'recipe-card-image';
    image.hidden = true;

    image.addEventListener('load', () => {
      image.hidden = false;
    });

    image.addEventListener('error', () => {
      image.remove();
    });

    card.append(image);
  }

  const heading = document.createElement('h3');
  const link = document.createElement('a');

  link.textContent = recipeTitle;
  link.href = `/recipes/${recipe.id}`;

  heading.append(link);

  const saves = document.createElement('p');
  saves.textContent = `Saves: ${recipe.save_count}`;

  card.append(heading, saves);
  card.append(createSaveButton(recipe, status, () => {
    saves.textContent = `Saves: ${recipe.save_count}`;
  }));
  recipeList.append(card);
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
