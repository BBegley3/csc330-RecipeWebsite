import { api, initializeAuth } from './auth.js';
import { createSaveButton } from './save-button.js';

const recipePage = document.querySelector('#recipe');
const status = document.querySelector('#status');
let requestNumber = 0;

// Use textContent so recipe text is displayed as text, not HTML.
function addText(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function addImage(parent, source, description, className = '') {
  if (!source || !source.trim()) return;
  const image = document.createElement('img');
  image.className = className;
  image.alt = description;
  image.hidden = true;
  image.addEventListener('load', () => {
    image.hidden = false;
  });
  image.addEventListener('error', () => {
    image.remove();
  });
  image.src = source.trim();
  parent.append(image);
}

function addIngredients(parent, ingredients) {
  const list = document.createElement('ul');
  list.className = 'ingredient-list';
  for (const item of ingredients) {
    const text = [item.amount, item.metric, item.ingredient].filter(Boolean).join(' ');
    addText(list, 'li', text || 'Ingredient not added yet.');
  }
  parent.append(list);
}

async function loadRecipe() {
  // An old response must not restore a private recipe after signing out.
  const currentRequest = ++requestNumber;
  recipePage.replaceChildren();
  status.classList.remove('error');
  status.textContent = 'Loading recipe…';

  const id = recipePage.dataset.id;
  if (!/^[1-9]\d*$/.test(id)) {
    status.textContent = 'Invalid recipe ID.';
    return;
  }

  try {
    const recipe = await api(`/api/recipes/${id}`);
    if (currentRequest !== requestNumber) return;

    const title = recipe.title?.trim() || 'Untitled recipe';
    document.title = title;
    addText(recipePage, 'h1', title);
    addImage(recipePage, recipe.img, title, 'recipe-photo');
    addText(recipePage, 'p', recipe.descript || 'No description yet.').className = 'recipe-description';
    addText(recipePage, 'p', recipe.isPrivate ? 'Private draft' : 'Public recipe');
    if (recipe.tags.length > 0) {
      addText(recipePage, 'p', 'Tags: ' + recipe.tags.map(tag => tag.tag).join(', '));
    }
    const saves = addText(recipePage, 'p', 'Saves: ' + recipe.save_count);
    recipePage.append(createSaveButton(recipe, status, () => {
      saves.textContent = 'Saves: ' + recipe.save_count;
    }));

    const content = document.createElement('div');
    content.className = 'recipe-content-grid';

    const ingredientsBox = document.createElement('section');
    ingredientsBox.className = 'ingredients-box';
    addText(ingredientsBox, 'h2', 'All Ingredients');
    const allIngredients = [];
    for (const section of recipe.sections) {
      for (const ingredient of section.ingredients) {
        allIngredients.push(ingredient);
      }
    }
    addIngredients(ingredientsBox, allIngredients);
    if (allIngredients.length === 0) addText(ingredientsBox, 'p', 'No ingredients yet.');

    const instructionsBox = document.createElement('div');
    instructionsBox.className = 'instructions-box';

    for (const section of recipe.sections) {
      const sectionElement = document.createElement('section');
      const sectionTitle = section.title?.trim();
      if (sectionTitle) {
        sectionElement.className = 'named-section';
        addText(sectionElement, 'h2', sectionTitle);
      }

      if (recipe.sections.length > 1) {
        addText(sectionElement, 'h3', 'Ingredients');
        addIngredients(sectionElement, section.ingredients);
        if (section.ingredients.length === 0) addText(sectionElement, 'p', 'No ingredients yet.');
      }

      addText(sectionElement, 'h3', 'Steps');
      const steps = document.createElement('ol');
      steps.className = 'cooking-steps';
      for (const step of section.steps) {
        const item = document.createElement('li');
        addText(item, 'p', step.instruction || 'Instruction not added yet.');
        addImage(item, step.img, 'Image for this step');
        steps.append(item);
      }
      sectionElement.append(steps);
      if (section.steps.length === 0) addText(sectionElement, 'p', 'No steps yet.');
      instructionsBox.append(sectionElement);
    }

    content.append(ingredientsBox, instructionsBox);
    recipePage.append(content);

    addText(recipePage, 'h2', 'Credits / Acknowledgements');
    addText(recipePage, 'p', recipe.credits || 'No credits added.');

    if (recipe.canDelete) {
      const deleteButton = addText(recipePage, 'button', 'Delete recipe');
      deleteButton.type = 'button';
      deleteButton.className = 'delete-recipe-button';

      deleteButton.addEventListener('click', async () => {
        if (!window.confirm('Delete this recipe permanently? It will also be removed from saved recipes.')) return;

        deleteButton.disabled = true;
        status.classList.remove('error');
        status.textContent = 'Deleting recipe…';

        try {
          await api(`/api/recipes/${id}`, { method: 'DELETE' });
          if (currentRequest !== requestNumber) return;
          window.location.href = '/recipes';
        } catch (error) {
          if (currentRequest !== requestNumber) return;
          status.textContent = error.message;
          status.classList.add('error');
          deleteButton.disabled = false;
        }
      });
    }

    status.textContent = '';
  } catch (error) {
    if (currentRequest !== requestNumber) return;
    status.textContent = error.message + ' If this is a private recipe, log in to the account that owns it.';
    status.classList.add('error');
  }
}

loadRecipe();
initializeAuth(loadRecipe);
