import { categories, copy, meanMeasurements, tools } from './lab-data.mjs';
import { localized, readPreferences, writePreferences } from './portal-config.mjs';

const byId = id => document.getElementById(id);
const id = new URLSearchParams(location.search).get('tool');
const tool = tools.find(entry => entry.id === id);
const preferences = readPreferences();
const language = byId('language');
const dataset = byId('dataset');
language.value = typeof preferences.locale === 'string' && Object.hasOwn(copy.toolkit, preferences.locale) ? preferences.locale : 'en';
const translated = text => localized(text, language.value);
const t = key => translated(copy[key]);

function cell(tag, text, scope) {
  const entry = document.createElement(tag);
  entry.textContent = text;
  if (scope) entry.scope = scope;
  return entry;
}

function renderMeasurements() {
  const { rows } = tool.groups[dataset.selectedIndex];
  const formatter = new Intl.NumberFormat(language.value, { maximumFractionDigits: 2 });
  const metrics = tool.metrics.map(translated);
  const headers = document.createElement('tr');
  headers.append(...[t('trial'), ...metrics].map(label => cell('th', label, 'col')));
  byId('measurement-head').replaceChildren(headers);
  byId('measurement-body').replaceChildren(...rows.map((measurements, index) => {
    const row = document.createElement('tr');
    row.append(cell('th', formatter.format(index + 1), 'row'),
      ...measurements.map(value => cell('td', formatter.format(value))));
    return row;
  }));
  const means = meanMeasurements(rows);
  byId('analysis-summary').textContent = t('average') + ' · ' + metrics.map((label, index) =>
    label + ' ' + formatter.format(means[index])
  ).join(' / ');
}

function renderLanguage() {
  document.documentElement.lang = language.value;
  for (const item of document.querySelectorAll('[data-copy]')) item.textContent = t(item.dataset.copy);
  for (const item of document.querySelectorAll('[data-label]')) item.setAttribute('aria-label', t(item.dataset.label));
  if (!tool) return;

  const selection = Math.max(0, dataset.selectedIndex);
  const name = translated(tool.name);
  document.title = name + ' · Seamline Field Lab';
  byId('analysis-category').textContent = translated(categories[tool.category]);
  byId('analysis-title').textContent = name;
  byId('analysis-description').textContent = translated(tool.description);
  dataset.replaceChildren(...tool.groups.map(({ name }, index) => new Option(translated(name), String(index))));
  dataset.selectedIndex = selection;
  renderMeasurements();
}

language.addEventListener('change', () => {
  writePreferences({ ...readPreferences(), locale: language.value });
  renderLanguage();
});
if (tool) dataset.addEventListener('change', renderMeasurements);
renderLanguage();
byId('missing-tool').hidden = Boolean(tool);
byId('analysis-tool').hidden = !tool;
