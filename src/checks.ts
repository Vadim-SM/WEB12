// ТИМЧАСОВО: видаліть разом із js/checks.js перед комітом.
import { items } from './data.js';
import { applyFilters, calculateStats, countByCategory, filterByQuery, lookupItem, matchesQuery } from './collection.js';
import { categoryLabel, levelLabel, pluralize } from './format.js';
import { isCardAction } from './actions.js';
import { formDataToItem } from './form-data.js';
import { readFilterState } from './filters.js';
import { parseOptionalNumber } from './form-values.js';
import { isCategory, isCategoryFilter, isLevel, isSortKey } from './guards.js';
import { validateNotInFuture, validateTitleUnique, validateTrimmedLength } from './validators.js';
import { MUSCLE_GROUPS } from './types/exercise.js';
import type { Exercise } from './types/exercise.js';
import type { ValidationContext } from './types/validation.js';

const make = (title: string, extra: Partial<Exercise> = {}): Exercise => ({
  id: title, title, code: 'EX-000', category: 'legs', level: 'beginner', duration: 30, reps: 1,
  addedAt: '2026-01-01', done: false, description: '', fullDescription: '', image: null, imageAlt: '',
  programLevels: [], ...extra,
});
const context: ValidationContext = { items, currentId: null, today: '2026-12-24', now: '2026-12-24T12:00', values: {} };
const FORMS = { one: 'вправа', few: 'вправи', many: 'вправ', other: 'вправи' };

function checkSearch(): void {
  console.assert(matchesQuery(make('Присідання'), '  ПРИСІД '), 'регістр і пробіли');
  console.assert(matchesQuery(make('Планка'), ''), 'порожній запит');
  console.assert(filterByQuery(items, 'zzz').length === 0, 'порожній результат');
  const before = items.map((item) => item.id).join();
  applyFilters(items, { query: 'при', category: 'legs', sort: 'reps-desc' });
  console.assert(items.map((item) => item.id).join() === before, 'вихідний масив не змінено');
}

function checkStats(): void {
  const empty = calculateStats([]);
  console.assert(empty.average === null && empty.min === null && empty.max === null, 'статистика порожнього масиву');
  console.assert(countByCategory(items).cardio === 0, 'категорія без елементів');
  console.assert(countByCategory(items).legs > 0, 'категорія з елементами');
}

function checkLookup(): void {
  const found = lookupItem(items, 'ex-1');
  console.assert(found.status === 'found' && found.item.id === 'ex-1', 'наявний id');
  console.assert(lookupItem(items, 'nope').status === 'not-found', 'неіснуючий id');
  console.assert(lookupItem(items, null).status === 'not-found', 'id null');
}

function checkFormat(): void {
  const results = [1, 2, 5, 11, 21, 1.5].map((count) => pluralize(count, FORMS));
  console.assert(results.join() === 'вправа,вправи,вправ,вправ,вправа,вправи', `pluralize: ${results.join()}`);
  console.assert(MUSCLE_GROUPS.every((group) => categoryLabel(group) !== ''), 'підписи категорій');
  console.assert(levelLabel('high') === 'Високий', 'підпис рівня');
}

function checkValidators(): void {
  console.assert(validateTitleUnique('  присідання ', context) !== '', 'дублікат з іншим регістром');
  console.assert(validateTitleUnique('Присідання', { ...context, currentId: 'ex-1' }) === '', 'сама себе не дублікат');
  console.assert(validateNotInFuture('2026-12-24', context) === '', 'сьогодні');
  console.assert(validateNotInFuture('2026-12-25', context) !== '', 'завтра');
  console.assert(validateTrimmedLength(2)('   ', context) !== '', 'самі пробіли');
}


function makeFormData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(entries)) {
    data.set(name, value);
  }
  return data;
}

function checkGuards(): void {
  console.assert(isCategory('legs') && !isCategory('LEGS') && !isCategory(''), 'isCategory');
  console.assert(isLevel('high') && !isLevel('expert'), 'isLevel');
  console.assert(isCategoryFilter('all') && isCategoryFilter('core') && !isCategoryFilter('x'), 'isCategoryFilter');
  console.assert(isSortKey('reps-asc') && !isSortKey('price-asc'), 'isSortKey');
  console.assert(isCardAction('favorite') && !isCardAction(undefined) && !isCardAction('delete'), 'isCardAction');
}

function checkFormValues(): void {
  console.assert(parseOptionalNumber('') === null, 'порожній рядок');
  console.assert(parseOptionalNumber('   ') === null, 'рядок із пробілів');
  console.assert(parseOptionalNumber('abc') === null, 'нечисловий рядок');
  console.assert(parseOptionalNumber(' 12 ') === 12, 'число з пробілами');
  const forged = readFilterState(makeFormData({ query: 'a', category: 'hack', sort: 'DROP' }));
  console.assert(forged.category === 'all' && forged.sort === 'title-asc' && forged.query === 'a', 'підроблені значення');
  const empty = readFilterState(new FormData());
  console.assert(empty.query === '' && empty.category === 'all' && empty.sort === 'title-asc', 'порожній FormData');
}

function checkParse(): void {
  const valid = formDataToItem(makeFormData({
    title: '  Нова   вправа ', code: 'EX-099', category: 'core', level: 'medium',
    duration: '30', reps: '10', addedAt: '2026-12-24', description: '', image: '',
  }));
  console.assert(valid.ok && valid.item.title === 'Нова вправа', 'нормалізація пробілів');
  console.assert(valid.ok && valid.item.image === null, 'порожнє необов’язкове поле це null');
  console.assert(valid.ok && valid.item.done === false, 'невідмічений прапорець');
  const checked = formDataToItem(makeFormData({
    title: 'А', code: 'EX-001', category: 'core', level: 'medium', duration: '30', reps: '10', addedAt: '2026-12-24', done: 'true',
  }));
  console.assert(checked.ok && checked.item.done, 'відмічений прапорець');
  const bad = formDataToItem(makeFormData({ category: 'xyz', level: 'medium', duration: '30', reps: '10' }));
  console.assert(!bad.ok && bad.field === 'category', 'некоректна категорія');
  const badNumber = formDataToItem(makeFormData({ category: 'core', level: 'medium', duration: '', reps: '10' }));
  console.assert(!badNumber.ok && badNumber.field === 'duration', 'порожнє обов’язкове число');
}

function main(): void {
  checkSearch();
  checkStats();
  checkLookup();
  checkFormat();
  checkValidators();
  checkGuards();
  checkFormValues();
  checkParse();
  console.log('Перевірки завершено');
}

main();
