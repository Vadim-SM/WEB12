import { categoryLabels, levels } from './data.js';
import type { LookupResult } from './collection.js';
import { buildImageSources, formatDate, formatDuration, formatReps } from './format.js';
import type { Exercise } from './types/exercise.js';

export interface DetailsRefs {
  title: HTMLElement;
  crumb: HTMLElement;
  image: HTMLImageElement;
  caption: HTMLElement;
  definitions: HTMLElement;
  description: HTMLElement;
  program: HTMLTableSectionElement;
}

export interface DetailsPage {
  refs: DetailsRefs;
  content: HTMLElement;
  notFound: HTMLElement;
}

function createPair(doc: Document, term: string, valueNode: Node): HTMLDivElement {
  const pair = doc.createElement('div');
  pair.className = 'pair';
  const dt = doc.createElement('dt');
  dt.textContent = term;
  const dd = doc.createElement('dd');
  dd.append(valueNode);
  pair.append(dt, dd);
  return pair;
}

export function renderDetails(item: Exercise, refs: DetailsRefs): void {
  const doc = refs.definitions.ownerDocument;
  refs.title.textContent = item.title;
  refs.crumb.textContent = item.title;
  const sources = buildImageSources(item.image);
  refs.image.src = sources.src;
  if (sources.srcset === '') {
    refs.image.removeAttribute('srcset');
    refs.image.removeAttribute('sizes');
  } else {
    refs.image.srcset = sources.srcset;
    refs.image.sizes = '(max-width: 600px) 100vw, 800px';
  }
  refs.image.alt = item.imageAlt;
  refs.caption.textContent = `Вправа «${item.title}»`;
  refs.description.textContent = item.fullDescription;

  const duration = doc.createElement('data');
  duration.value = String(item.duration);
  duration.textContent = formatDuration(item.duration);
  const reps = doc.createElement('data');
  reps.value = String(item.reps);
  reps.textContent = formatReps(item.reps);
  const date = doc.createElement('time');
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);
  const level = levels[item.level];
  const levelNode = doc.createElement('span');
  levelNode.className = `level level--${level.step}`;
  levelNode.textContent = level.label;
  const state = doc.createElement('span');
  state.dataset.done = String(item.done);
  state.textContent = item.done ? 'Виконано' : 'Ще не виконано';

  refs.definitions.replaceChildren(
    createPair(doc, 'Група м’язів', doc.createTextNode(categoryLabels[item.category])),
    createPair(doc, 'Тривалість', duration),
    createPair(doc, 'Повторення', reps),
    createPair(doc, 'Рівень складності', levelNode),
    createPair(doc, 'Додано', date),
    createPair(doc, 'Стан', state),
  );

  refs.program.replaceChildren(...item.programLevels.map((row) => {
    const tr = doc.createElement('tr');
    const th = doc.createElement('th');
    th.scope = 'row';
    th.textContent = row.level;
    const sets = doc.createElement('td');
    sets.textContent = String(row.sets);
    const repetitions = doc.createElement('td');
    repetitions.textContent = String(row.reps);
    tr.append(th, sets, repetitions);
    return tr;
  }));
}

export function renderLookup(result: LookupResult, page: DetailsPage): void {
  const doc = page.refs.title.ownerDocument;
  switch (result.status) {
    case 'found':
      renderDetails(result.item, page.refs);
      doc.title = `${result.item.title} – Каталог вправ`;
      page.content.hidden = false;
      break;
    case 'not-found':
      doc.title = 'Позицію не знайдено – Каталог вправ';
      page.refs.title.textContent = 'Позицію не знайдено';
      page.refs.crumb.textContent = 'Не знайдено';
      page.notFound.hidden = false;
      break;
    default: {
      const unreachable: never = result;
      throw new Error(`Невідомий результат ${String(unreachable)}`);
    }
  }
}
