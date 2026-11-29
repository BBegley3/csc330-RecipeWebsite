const isId = (value) =>
  Number.isInteger(value) && value > 0 && value <= 2147483647;

const isOptionalText = (value) =>
  value == null || typeof value === 'string';  

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidIngredient(ingredient) {
  if (!isObject(ingredient)) return false;
  return isOptionalText(ingredient.ingredient) &&
    isOptionalText(ingredient.amount) && isOptionalText(ingredient.metric);
}

function isValidStep(step) {
  if (!isObject(step)) return false;
  return isOptionalText(step.instruction) && isOptionalText(step.img);
}

function isValidSection(section) {
  if (!isObject(section) || !isOptionalText(section.title)) return false;
  if (!Array.isArray(section.ingredients) || !Array.isArray(section.steps)) return false;

  for (const ingredient of section.ingredients) {
    if (!isValidIngredient(ingredient)) return false;
  }
  for (const step of section.steps) {
    if (!isValidStep(step)) return false;
  }
  return true;
}

module.exports = {
  isId,
  isOptionalText,
  isObject,
  isValidIngredient,
  isValidStep,
  isValidSection
};