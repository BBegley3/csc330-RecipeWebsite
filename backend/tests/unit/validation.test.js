const {
  isId,
  isOptionalText,
  isValidIngredient,
  isValidStep,
  isValidSection
} = require('../../validation');

describe('Recipe validation (UNIT)', () => {
  test('accepts positive integer ID', () => {
    // Arrange
    const id = 12;

    // Act
    const result = isId(id);

    // Assert
    expect(result).toBe(true);
  });

  test('rejects zero as an ID', () => {
    expect(isId(0)).toBe(false);
  });

  test('rejects a decimal ID', () => {
    expect(isId(1.5)).toBe(false);
  });

  test('rejects an ID outside database integer range', () => {
    expect(isId(2147483648)).toBe(false);
  });

  test('allows empty text field', () => {
    expect(isOptionalText('')).toBe(true);
  });

  test('rejects number where text is expected', () => {
    expect(isOptionalText(123)).toBe(false);
  });

  test('allows ingredient without an amount or unit', () => {
    const ingredient = {
      ingredient: 'A pinch of salt',
      amount: '',
      metric: ''
    };

    expect(isValidIngredient(ingredient)).toBe(true);
  });

  test('allows unfinished step without an image', () => {
    const step = {
      instruction: '',
      img: ''
    };

    expect(isValidStep(step)).toBe(true);
  });

  test('allows untitled section with no contents yet', () => {
    const section = {
      title: '',
      ingredients: [],
      steps: []
    };

    expect(isValidSection(section)).toBe(true);
  });

  test('rejects section whose ingredients are not an array', () => {
    const section = {
      title: '',
      ingredients: 'salt',
      steps: []
    };

    expect(isValidSection(section)).toBe(false);
  });
});