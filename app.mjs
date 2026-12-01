import { copy, tools as sampleTools } from './lab-data.mjs';
import {
  allCategories, announcementVersion, ConfigurationError, filterTools, loadConfiguration,
  localized, readPreferences, validToolIds, writePreferences
} from './portal-config.mjs';

const byId = id => document.getElementById(id);
const preferences = readPreferences();
const movement = sampleTools.find(tool => tool.id === 'movement');
const state = {
  locale: typeof preferences.locale === 'string' && Object.hasOwn(copy.toolkit, preferences.locale) ? preferences.locale : 'en',
  category: allCategories,
  favoritesOnly: false,
  data: null,
  loadMessage: 'loading'
};
const t = key => copy[key][state.locale];
const translated = text => localized(text, state.locale);
const search = byId('search');
const favoritesFilter = byId('favorites-filter');
const categoryBar = byId('categories');
const grid = byId('tool-grid');
const recentList = byId('recent-list');
const retry = byId('retry-config');

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}

function launchLink(tool, label, className) {
  const link = node('a', label, className);
  const name = translated(tool.name);
  link.href = tool.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', (label === name ? label : label + ' · ' + name) + ' (' + t('newTab') + ')');
  link.addEventListener('click', () => recordLaunch(tool.id));
  link.addEventListener('auxclick', event => {
    if (event.button === 1) recordLaunch(tool.id);
  });
  return link;
}

function recordLaunch(id) {
  preferences.recent = [id, ...preferences.recent.filter(previous => previous !== id)].slice(0, 4);
  writePreferences(preferences);
  setTimeout(renderRecent, 0);
}

function renderStatus() {
  const ready = state.data !== null;
  byId('config-status').hidden = ready;
  byId('config-message').textContent = ready ? '' : t(state.loadMessage);
  retry.hidden = ready || state.loadMessage === 'loading';
  search.disabled = !ready;
  favoritesFilter.disabled = !ready;
}

function renderAnnouncement() {
  const announcement = state.data?.announcement;
  const banner = byId('announcement');
  banner.hidden = !announcement?.enabled || announcementVersion(announcement) === preferences.dismissedAnnouncement;
  if (!banner.hidden) {
    banner.dataset.type = announcement.type ?? 'info';
    byId('announcement-text').textContent = translated(announcement.text);
  }
}

function updateCategoryButtons() {
  for (const button of categoryBar.children) {
    button.setAttribute('aria-pressed', String(state.category === button.dataset.category));
  }
}

function renderCategories() {
  const entries = state.data ? [{ id: allCategories, name: copy.all }, ...state.data.categories] : [];
  categoryBar.replaceChildren(...entries.map(({ id, name, icon }) => {
    const button = node('button', [icon, translated(name)].filter(Boolean).join(' '), 'filter');
    button.type = 'button';
    button.dataset.category = id;
    button.addEventListener('click', () => {
      state.category = id;
      updateCategoryButtons();
      renderTools();
    });
    return button;
  }));
  updateCategoryButtons();
}

function renderTools() {
  const visible = state.data ? filterTools(state.data, { ...state, favorites: preferences.favorites, term: search.value }) : [];
  const label = t(visible.length === 1 ? 'toolSingular' : 'toolPlural');
  byId('tool-count').textContent = state.data ? new Intl.NumberFormat(state.locale).format(visible.length) + ' ' + label : '';
  byId('no-results').hidden = !state.data || visible.length > 0;
  grid.replaceChildren(...visible.map(toolCard));
}

function toolCard(tool) {
  const card = node('article', '', 'tool-card');
  const name = translated(tool.name);
  const heading = node('div', '', 'card-heading');
  const category = state.data.categories.find(entry => entry.id === tool.category);
  const icon = node('span', tool.icon || category.icon || '◇', 'tool-icon');
  icon.dataset.category = tool.category;
  icon.setAttribute('aria-hidden', 'true');

  const isFavorite = preferences.favorites.includes(tool.id);
  const favorite = node('button', isFavorite ? '★' : '☆', 'icon-button');
  favorite.type = 'button';
  favorite.dataset.favorite = tool.id;
  favorite.setAttribute('aria-pressed', String(isFavorite));
  favorite.setAttribute('aria-label', t(isFavorite ? 'favoriteRemove' : 'favoriteAdd') + ' · ' + name);
  favorite.addEventListener('click', () => {
    preferences.favorites = isFavorite
      ? preferences.favorites.filter(id => id !== tool.id)
      : [...preferences.favorites, tool.id];
    writePreferences(preferences);
    renderTools();
    const replacement = [...grid.querySelectorAll('[data-favorite]')].find(item => item.dataset.favorite === tool.id);
    (replacement ?? favoritesFilter).focus();
  });

  heading.append(icon, favorite);
  card.append(heading, node('h3', name), node('p', translated(tool.desc)));
  if (tool.tags?.length) {
    const tags = node('ul', '', 'tool-tags');
    tags.append(...tool.tags.map(tag => node('li', translated(tag.text), 'tool-tag')));
    card.append(tags);
  }
  if (translated(tool.notice)) card.append(node('p', translated(tool.notice), 'tool-notice'));
  card.append(launchLink(tool, t('open'), 'tool-action'));
  return card;
}

function renderRecent() {
  const byToolId = new Map(state.data?.tools.map(tool => [tool.id, tool]));
  const ids = Array.isArray(preferences.recent) ? preferences.recent : [];
  const recent = ids.map(id => byToolId.get(id)).filter(Boolean);
  byId('recent-empty').hidden = recent.length > 0;
  recentList.replaceChildren(...recent.map(tool => {
    const item = node('li');
    item.append(launchLink(tool, translated(tool.name), 'recent-action'));
    return item;
  }));
}

function renderSnapshotLink() {
  const entry = state.data?.tools.find(tool => tool.id === movement.id);
  const container = byId('snapshot-action');
  container.replaceChildren();
  if (entry) container.append(launchLink(entry, t('openMovement'), 'button button-outline'));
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


function renderPortal() {
  renderStatus();
  renderAnnouncement();
  renderCategories();
  renderTools();
  renderRecent();
  renderSnapshotLink();
}

function renderLanguage() {
  document.documentElement.lang = state.locale;
  byId('language').value = state.locale;
  for (const item of document.querySelectorAll('[data-copy]')) item.textContent = t(item.dataset.copy);
  for (const item of document.querySelectorAll('[data-label]')) item.setAttribute('aria-label', t(item.dataset.label));
  search.placeholder = t('placeholder');
  byId('movement-legend').replaceChildren(...movement.groups.map(({ name }) => node('li', translated(name))));
  renderPortal();
  renderPlot();
}

async function refreshConfiguration() {
  const retrying = document.activeElement === retry;
  state.loadMessage = 'loading';
  renderStatus();
  try {
    state.data = await loadConfiguration();
    const { tools, categories } = state.data;
    preferences.favorites = Array.isArray(preferences.favorites)
      ? validToolIds(preferences.favorites, tools)
      : tools.filter(tool => tool.defaultFavorite).map(tool => tool.id);
    preferences.recent = validToolIds(preferences.recent, tools).slice(0, 4);
    if (!categories.some(category => category.id === state.category)) state.category = allCategories;
  } catch (error) {
    state.loadMessage = error instanceof ConfigurationError || error instanceof SyntaxError ? 'invalidConfig' : 'loadFailed';
  }
  renderPortal();
  if (retrying) (state.data ? search : retry).focus();
}

search.addEventListener('input', renderTools);
byId('language').addEventListener('change', event => {
  state.locale = event.currentTarget.value;
  preferences.locale = state.locale;
  writePreferences(preferences);
  renderLanguage();
});
favoritesFilter.addEventListener('click', () => {
  state.favoritesOnly = !state.favoritesOnly;
  favoritesFilter.setAttribute('aria-pressed', String(state.favoritesOnly));
  renderTools();
});
byId('dismiss-announcement').addEventListener('click', () => {
  preferences.dismissedAnnouncement = announcementVersion(state.data.announcement);
  writePreferences(preferences);
  renderAnnouncement();
  search.focus();
});
retry.addEventListener('click', refreshConfiguration);
new ResizeObserver(renderPlot).observe(byId('movement-chart'));
renderLanguage();
refreshConfiguration();
