import { items } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick, updateFavoritesCount } from './actions.js';
import { applyFilters, calculateStats, countByCategory, countByLevel } from './collection.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { isFormField } from './form-fields.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
import { categoryLabel, pluralize } from './format.js';
import type { FilterState } from './types/filter-state.js';

const form = requireElement('#filters-form', HTMLFormElement);
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-count', HTMLElement);
const message = requireElement('#results-message', HTMLElement);
const statsList = requireElement('#stats-list', HTMLElement);
const queryInput = requireElement('#query', HTMLInputElement);
const FORMS = { one: 'вправу', few: 'вправи', many: 'вправ', other: 'вправи' };

function update(state: FilterState): void {
  // console.count('update');
  const result = applyFilters(items, state);
  const label = state.category === 'all' ? 'Усі' : categoryLabel(state.category);
  renderCatalog(result, list, template, { query: state.query, categoryLabel: label, total: items.length });
  renderStats(calculateStats(result), countByCategory(result), countByLevel(result), statsList);
  message.textContent = `Знайдено ${result.length} ${pluralize(result.length, FORMS)}`;
  updateFavoritesCount(list, counter);
}

const updateFromForm = (): void => update(readFilterState(new FormData(form)));
const updateDebounced = debounce(updateFromForm, 250);

form.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
    updateDebounced();
  }
});
form.addEventListener('change', (event) => {
  if (event.target instanceof Element && isFormField(event.target) && event.target.name !== 'query') {
    updateFromForm();
  }
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateFromForm();
});
form.addEventListener('reset', () => update(DEFAULT_STATE));

list.addEventListener('click', (event) => handleCatalogClick(event, list, counter));
list.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('[data-action="reset-filters"]') !== null) {
    form.reset();
    queryInput.focus();
  }
});

update(DEFAULT_STATE);
