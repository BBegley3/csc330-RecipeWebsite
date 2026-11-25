import { api, initializeAuth } from './auth.js';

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

function addImage(parent, source, description) {
  if (!source || !source.trim()) return;
  const image = document.createElement('img');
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
    addImage(recipePage, recipe.img, title);
    addText(recipePage, 'p', recipe.descript || 'No description yet.');
    addText(recipePage, 'p', recipe.isPrivate ? 'Private draft' : 'Public recipe');
    if (recipe.tags.length > 0) {
      addText(recipePage, 'p', 'Tags: ' + recipe.tags.map(tag => tag.tag).join(', '));
    }
    addText(recipePage, 'p', 'Saves: ' + recipe.save_count);

    addText(recipePage, 'h2', 'All Ingredients');
    const allIngredients = [];
    for (const section of recipe.sections) {
      for (const ingredient of section.ingredients) {
        allIngredients.push(ingredient);
      }
    }
    addIngredients(recipePage, allIngredients);
    if (allIngredients.length === 0) addText(recipePage, 'p', 'No ingredients yet.');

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
      for (const step of section.steps) {
        const item = document.createElement('li');
        addText(item, 'p', step.instruction || 'Instruction not added yet.');
        addImage(item, step.img, 'Image for this step');
        steps.append(item);
      }
      sectionElement.append(steps);
      if (section.steps.length === 0) addText(sectionElement, 'p', 'No steps yet.');
      recipePage.append(sectionElement);
    }

    addText(recipePage, 'h2', 'Credits / Acknowledgements');
    addText(recipePage, 'p', recipe.credits || 'No credits added.');
    status.textContent = '';
  } catch (error) {
    if (currentRequest !== requestNumber) return;
    status.textContent = error.message + ' If this is a private recipe, log in to the account that owns it.';
    status.classList.add('error');
  }
}

loadRecipe();
initializeAuth(loadRecipe);
