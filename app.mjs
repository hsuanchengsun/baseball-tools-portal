import { categories, copy, filterTools, meanMeasurements, tools, validToolIds } from './lab-data.mjs';

const storageKey = 'seamline-field-lab.preferences.v1';
const byId = id => document.getElementById(id);
const toolById = new Map(tools.map(tool => [tool.id, tool]));

function savedPreferences() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

const saved = savedPreferences();
const state = {
  locale: typeof saved.locale === 'string' && Object.hasOwn(copy.toolkit, saved.locale) ? saved.locale : 'en',
  favorites: validToolIds(saved.favorites),
  recent: validToolIds(saved.recent).slice(0, 4),
  category: 'all',
  favoritesOnly: false
};

function savePreferences() {
  const { locale, favorites, recent } = state;
  try {
    localStorage.setItem(storageKey, JSON.stringify({ locale, favorites, recent }));
  } catch {
    // Preferences remain usable for this visit when browser storage is unavailable.
  }
}

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

const t = key => copy[key][state.locale];
const translated = words => words[state.locale];
const search = byId('search');
const favoritesFilter = byId('favorites-filter');
const categoryBar = byId('categories');
const grid = byId('tool-grid');
const recentList = byId('recent-list');
const dialog = byId('tool-dialog');
const dataset = byId('dataset');
const movement = toolById.get('movement');
let activeTool = null;
let dialogOpener = null;

for (const id of ['all', ...Object.keys(categories)]) {
  const button = node('button', '', 'filter');
  button.type = 'button';
  button.addEventListener('click', () => {
    state.category = id;
    renderCategories();
    renderTools();
  });
  categoryBar.append(button);
  button.dataset.category = id;
}

function renderCategories() {
  for (const button of categoryBar.children) {
    const id = button.dataset.category;
    button.textContent = translated(id === 'all' ? copy.all : categories[id]);
    button.setAttribute('aria-pressed', String(state.category === id));
  }
}

function renderTools() {
  const visible = filterTools({ ...state, term: search.value });
  const formatter = new Intl.NumberFormat(state.locale);
  const label = t(visible.length === 1 ? 'toolSingular' : 'toolPlural');
  byId('tool-count').textContent = formatter.format(visible.length) + ' ' + label;
  byId('no-results').hidden = visible.length > 0;
  grid.replaceChildren(...visible.map(toolCard));
}

function toolCard(tool) {
  const card = node('article', '', 'tool-card');
  const name = translated(tool.name);
  const heading = node('div', '', 'card-heading');
  const icon = node('span', '', 'tool-icon ' + tool.category);
  icon.setAttribute('aria-hidden', 'true');
  icon.append(node('span', tool.glyph));

  const isFavorite = state.favorites.includes(tool.id);
  const favorite = node('button', isFavorite ? '★' : '☆', 'icon-button');
  favorite.type = 'button';
  favorite.dataset.favorite = tool.id;
  favorite.setAttribute('aria-pressed', String(isFavorite));
  favorite.setAttribute('aria-label', t(isFavorite ? 'favoriteRemove' : 'favoriteAdd') + ' · ' + name);
  favorite.addEventListener('click', () => {
    state.favorites = isFavorite ? state.favorites.filter(id => id !== tool.id) : [...state.favorites, tool.id];
    savePreferences();
    renderTools();
    const nextFocus = grid.querySelector('[data-favorite="' + tool.id + '"]') ?? favoritesFilter;
    nextFocus.focus();
  });

  heading.append(icon, favorite);
  const action = node('button', t('open'), 'tool-action');
  action.type = 'button';
  action.setAttribute('aria-label', t('open') + ' · ' + name);
  action.addEventListener('click', () => openTool(tool, action));
  card.append(heading, node('h3', name), node('p', translated(tool.description)), action);
  return card;
}

function renderRecent() {
  byId('recent-empty').hidden = state.recent.length > 0;
  recentList.replaceChildren(...state.recent.map(id => {
    const tool = toolById.get(id);
    const item = node('li');
    const action = node('button', translated(tool.name), 'recent-action');
    action.type = 'button';
    action.dataset.recent = id;
    action.addEventListener('click', () => openTool(tool, action));
    item.append(action);
    return item;
  }));
}

function openTool(tool, opener) {
  activeTool = tool;
  dialogOpener = opener;
  state.recent = [tool.id, ...state.recent.filter(id => id !== tool.id)].slice(0, 4);
  savePreferences();

  byId('dialog-category').textContent = translated(categories[tool.category]);
  byId('dialog-title').textContent = translated(tool.name);
  byId('dialog-description').textContent = translated(tool.description);
  dataset.replaceChildren(...tool.groups.map(({ name }, index) => new Option(translated(name), String(index))));
  renderMeasurements();
  dialog.showModal();
  renderRecent();
}

function renderMeasurements() {
  const { metrics, groups } = activeTool;
  const { rows } = groups[dataset.selectedIndex];
  const formatter = new Intl.NumberFormat(state.locale, { maximumFractionDigits: 2 });
  const headers = node('tr');
  for (const label of [t('trial'), ...metrics.map(translated)]) {
    const cell = node('th', label);
    cell.scope = 'col';
    headers.append(cell);
  }
  byId('measurement-head').replaceChildren(headers);
  byId('measurement-body').replaceChildren(...rows.map((measurements, index) => {
    const row = node('tr');
    const number = node('th', formatter.format(index + 1));
    number.scope = 'row';
    row.append(number, ...measurements.map(value => node('td', formatter.format(value))));
    return row;
  }));
  const averages = meanMeasurements(rows);
  byId('dialog-summary').textContent = t('average') + ' · ' + metrics.map((label, index) =>
    translated(label) + ' ' + formatter.format(averages[index])
  ).join(' / ');
}

function renderPlot() {
  const canvas = byId('movement-chart');
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  if (!ctx || width < 100 || height < 100) return;
  ctx.scale(ratio, ratio);
  const x = value => 46 + (value + 20) * (width - 63) / 40;
  const y = value => height - 40 - (value + 6) * (height - 55) / 30;
  const axisText = '#45604d';
  ctx.font = '12px system-ui, sans-serif';

  function line(x1, y1, x2, y2, strong) {
    ctx.strokeStyle = strong ? '#91a78f' : '#dce5d7';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.fillStyle = axisText;
  ctx.textAlign = 'center';
  for (const value of [-20, -10, 0, 10, 20]) {
    line(x(value), y(-6), x(value), y(24), value === 0);
    ctx.fillText(String(value), x(value), height - 24);
  }
  ctx.textAlign = 'right';
  for (const value of [0, 10, 20]) {
    line(x(-20), y(value), x(20), y(value), value === 0);
    ctx.fillText(String(value), x(-20) - 6, y(value) + 4);
  }
  ctx.textAlign = 'center';
  ctx.fillText(t('chartAxis'), x(0), height - 7);
  ctx.save();
  ctx.translate(14, (y(-6) + y(24)) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(t('chartVertical'), 0, 0);
  ctx.restore();

  const colors = ['#49784b', '#a45133', '#3a647e'];
  movement.groups.forEach(({ rows }, index) => {
    ctx.fillStyle = colors[index];
    for (const [horizontal, vertical] of rows) {
      ctx.save();
      ctx.translate(x(horizontal), y(vertical));
      if (index === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, 4.4, 0, 2 * Math.PI);
        ctx.fill();
      } else {
        if (index === 2) ctx.rotate(Math.PI / 4);
        ctx.fillRect(-3.5, -3.5, 7, 7);
      }
      ctx.restore();
    }
  });
}

function renderLanguage() {
  document.documentElement.lang = state.locale;
  byId('language').value = state.locale;
  for (const item of document.querySelectorAll('[data-copy]')) {
    item.textContent = t(item.dataset.copy);
  }
  for (const item of document.querySelectorAll('[data-label]')) {
    item.setAttribute('aria-label', t(item.dataset.label));
  }
  search.placeholder = t('placeholder');
  byId('movement-legend').replaceChildren(...movement.groups.map(({ name }) => node('li', translated(name))));
  renderCategories();
  renderTools();
  renderRecent();
  renderPlot();
}

search.addEventListener('input', renderTools);
byId('language').addEventListener('change', event => {
  state.locale = event.currentTarget.value;
  savePreferences();
  renderLanguage();
});
favoritesFilter.addEventListener('click', () => {
  state.favoritesOnly = !state.favoritesOnly;
  favoritesFilter.setAttribute('aria-pressed', String(state.favoritesOnly));
  renderTools();
});
byId('snapshot-button').addEventListener('click', event => openTool(movement, event.currentTarget));
dataset.addEventListener('change', renderMeasurements);
byId('close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  const focusTarget = dialogOpener.isConnected
    ? dialogOpener
    : recentList.querySelector('[data-recent="' + activeTool.id + '"]');
  focusTarget?.focus();
});
new ResizeObserver(renderPlot).observe(byId('movement-chart'));
renderLanguage();
