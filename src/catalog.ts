import { createCard } from './card.js';
import type { Exercise } from './types/exercise.js';

export interface CatalogContext {
  query: string;
  categoryLabel: string;
  total: number;
}

export function createEmptyState(context: CatalogContext): HTMLLIElement {
  const element = document.createElement('li');
  element.className = 'catalog__empty';
  const text = document.createElement('p');
  element.append(text);
  if (context.total === 0) {
    text.textContent = 'Каталог поки порожній.';
    return element;
  }
  const query = context.query.trim();
  text.textContent = query === ''
    ? `У категорії «${context.categoryLabel}» нічого не знайдено.`
    : `За запитом «${query}» у категорії «${context.categoryLabel}» нічого не знайдено.`;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button--secondary';
  button.dataset.action = 'reset-filters';
  button.textContent = 'Скинути фільтри';
  element.append(button);
  return element;
}

export function renderCatalog(
  items: readonly Exercise[],
  container: HTMLElement,
  template: HTMLTemplateElement,
  context: CatalogContext,
): number {
  if (items.length === 0) {
    container.replaceChildren(createEmptyState(context));
    return 0;
  }
  const elements = items.map((item) => {
    const element = document.createElement('li');
    element.append(createCard(item, template, context.query));
    return element;
  });
  container.replaceChildren(...elements);
  return items.length;
}
