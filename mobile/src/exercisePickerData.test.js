import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseSuggestions, cardioSeconds } from './exercisePickerData.js';

test('a letter finds history without accents, duplicates, or cardio in strength suggestions', () => {
  const history = [{ exercises: [{ name: 'Împins la bancă' }, { name: 'Alergare', kind: 'cardio' }] }, { exercises: [{ name: 'Împins la bancă' }, { name: 'Ramat' }] }];
  assert.deepEqual(exerciseSuggestions(history, [{ name: 'Impins la banca', id: 2 }], 'i').map(item => item.name), ['Împins la bancă']);
  assert.deepEqual(exerciseSuggestions(history, [], ''), []);
  assert.equal(exerciseSuggestions([], Array.from({ length: 20 }, (_, id) => ({ name: `Exercise ${id}`, id })), 'e').length, 8);
});

test('cardio duration validates localized decimals without inventing a duration', () => {
  assert.equal(cardioSeconds('2,5'), 150);
  assert.equal(cardioSeconds(''), null);
  assert.equal(cardioSeconds('0'), null);
  assert.equal(cardioSeconds('1441'), null);
});
