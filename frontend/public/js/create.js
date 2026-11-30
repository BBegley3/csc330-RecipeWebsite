import { api, clerk, initializeAuth } from './auth.js';

const $ = selector => document.querySelector(selector);
const form = $('#recipe-form');
let recipeId = new URLSearchParams(location.search).get('id');
let loadedEditor = false;
let busy = false;
let dirty = false;
let tagIds = [];
let editorOwner;
let nextSectionId = 1;

function message(text, error = false) {
  $('#status').textContent = text;
  $('#status').classList.toggle('error', error);
}

function button(text, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = text;
  element.addEventListener('click', onClick);
  element.className = 'recipe-action-button';
  return element;
}

function field(parent, title, name, value = '', type = 'text') {
  const label = document.createElement('label');
  label.append(title);
  let input;
  if (type === 'textarea') {
    input = document.createElement('textarea');
  } else {
    input = document.createElement('input');
    // Text inputs allow both full URLs and /images/... image paths.
    input.type = 'text';
    if (type === 'url') input.inputMode = 'url';
  }
  input.dataset.field = name;
  input.value = value ?? '';
  label.append(input);
  parent.append(label);
  return input;
}

function value(parent, name) {
  return parent.querySelector(`[data-field="${name}"]`).value;
}

function updateSectionChoices() {
  const sections = $('#sections').children;
  for (const select of document.querySelectorAll('.ingredient select')) {
    const previous = select.value;
    select.replaceChildren();
    let sectionNumber = 1;
    let previousStillExists = false;

    for (const section of sections) {
      const option = document.createElement('option');
      option.value = section.dataset.key;
      option.textContent = value(section, 'title').trim() || `Section ${sectionNumber}`;
      select.append(option);
      if (option.value === previous) previousStillExists = true;
      sectionNumber++;
    }
    if (previousStillExists) select.value = previous;
  }
}

function addStep(section, data = {}) {
  const row = document.createElement('div');
  row.className = 'step';
  field(row, 'Step / Instruction', 'instruction', data.instruction, 'textarea');
  field(row, 'Step image URL', 'img', data.img, 'url');
  row.append(button('Remove step', () => { row.remove(); dirty = true; }));
  section.querySelector('.steps').append(row);
}

function addSection(data = { steps: [{}] }) {
  const section = document.createElement('fieldset');
  section.dataset.key = String(nextSectionId);
  nextSectionId++;
  const legend = document.createElement('legend');
  legend.textContent = 'Recipe section';
  section.append(legend);
  field(section, 'Section title', 'title', data.title).addEventListener('input', updateSectionChoices);
  const steps = document.createElement('div');
  steps.className = 'steps';
  section.append(steps);
  section.append(button('+ Add Step / Instruction', () => { addStep(section); dirty = true; }));
  section.append(button('Remove section', () => {
    for (const select of document.querySelectorAll('.ingredient select')) {
      if (select.value === section.dataset.key) {
        message('Move or remove this section’s ingredients before removing the section.', true);
        return;
      }
    }
    section.remove();
    updateSectionChoices();
    dirty = true;
  }));
  $('#sections').append(section);
  for (const step of data.steps || []) {
    addStep(section, step);
  }
  updateSectionChoices();
  return section.dataset.key;
}

function addIngredient(data = {}, sectionKey) {
  if (!$('#sections').children.length) addSection();
  const row = document.createElement('div');
  row.className = 'ingredient';
  field(row, 'Ingredient', 'ingredient', data.ingredient);
  field(row, 'Amount', 'amount', data.amount);
  field(row, 'Metric / Unit', 'metric', data.metric);
  const label = document.createElement('label');
  label.append('Section');
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Section');
  label.append(select);
  row.append(label, button('Remove ingredient', () => { row.remove(); dirty = true; }));
  $('#ingredients').append(row);
  updateSectionChoices();
  if (sectionKey) select.value = sectionKey;
}

function payload() {
  const recipe = {
    title: form.elements.title.value,
    descript: form.elements.descript.value,
    img: form.elements.img.value,
    credits: form.elements.credits.value,
    isPrivate: form.elements.visibility.value === 'private',
    tag_ids: tagIds,
    sections: []
  };

  for (const sectionElement of $('#sections').children) {
    const section = {
      title: value(sectionElement, 'title'),
      steps: [],
      ingredients: []
    };

    for (const row of sectionElement.querySelectorAll('.step')) {
      section.steps.push({
        instruction: value(row, 'instruction'),
        img: value(row, 'img')
      });
    }

    for (const row of $('#ingredients').children) {
      if (row.querySelector('select').value === sectionElement.dataset.key) {
        section.ingredients.push({
          ingredient: value(row, 'ingredient'),
          amount: value(row, 'amount'),
          metric: value(row, 'metric')
        });
      }
    }
    recipe.sections.push(section);
  }
  return recipe;
}

function updateSaveButton() {
  form.inert = busy;
  $('#save').disabled = !clerk?.user || busy || !loadedEditor ||
    (editorOwner && editorOwner !== clerk.user.id);
  if (busy) {
    $('#save').textContent = 'Saving…';
  } else if (form.elements.visibility.value === 'private') {
    $('#save').textContent = 'Save draft';
  } else {
    $('#save').textContent = 'Publish recipe';
  }
}

async function loadEditor() {
  if (loadedEditor) return;
  if (recipeId) {
    if (!clerk?.user) return message('Log in to resume your recipe.');
    if (!/^[1-9]\d*$/.test(recipeId)) return message('Invalid recipe ID.', true);
    const owner = clerk.user.id;
    const data = await api(`/api/recipes/${recipeId}`);
    if (clerk.user?.id !== owner) return;
    editorOwner = owner;
    for (const name of ['title', 'descript', 'img', 'credits']) form.elements[name].value = data[name] ?? '';
    form.elements.visibility.value = data.isPrivate ? 'private' : 'public';
    tagIds = [];
    for (const tag of data.tags || []) {
      tagIds.push(tag.id);
    }
    $('#sections').replaceChildren();
    $('#ingredients').replaceChildren();
    for (const section of data.sections) {
      const key = addSection(section);
      for (const ingredient of section.ingredients) {
        addIngredient(ingredient, key);
      }
    }
    $('#heading').textContent = 'Edit Recipe';
  } else {
    addSection();
    addIngredient();
  }
  loadedEditor = true;
  dirty = false;
  message('');
  updateSaveButton();
}

form.addEventListener('input', () => { dirty = true; });
form.elements.visibility.addEventListener('change', updateSaveButton);
$('#add-section').addEventListener('click', () => { addSection(); dirty = true; });
$('#add-ingredient').addEventListener('click', () => { addIngredient(); dirty = true; });
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy || !loadedEditor) return;
  if (!clerk?.user) return message('Log in before saving.', true);
  if (editorOwner && editorOwner !== clerk.user.id) return message('Sign back in to the account that opened this recipe.', true);
  busy = true;
  updateSaveButton();
  try {
    const data = payload();
    const result = await api(recipeId ? `/api/recipes/${recipeId}` : '/api/recipes', {
      method: recipeId ? 'PUT' : 'POST', body: JSON.stringify(data)
    });
    recipeId = String(result.id);
    editorOwner = clerk.user.id;
    history.replaceState(null, '', `/create?id=${recipeId}`);
    $('#heading').textContent = 'Edit Recipe';
    dirty = false;
    message(data.isPrivate ? 'Draft saved privately. Reopen it from My Recipes to continue later.' : 'Recipe published.');
  } catch (error) {
    message(error.message, true);
  } finally {
    busy = false;
    updateSaveButton();
  }
});

window.addEventListener('beforeunload', event => {
  if (dirty) { event.preventDefault(); event.returnValue = ''; }
});

if (!recipeId) loadEditor();
initializeAuth(() => {
  updateSaveButton();
  loadEditor().catch(error => message(error.message, true));
});
