export class ConfigurationError extends Error {}

export const allCategories = 'All';
export const preferencesKey = 'seamline-field-lab.preferences.v1';

const legacyLocale = { 'zh-Hant': 'zh-TW', 'zh-Hans': 'zh-CN' };
const tagTypes = new Set(['sample', 'vpn', 'intranet', 'auth', 'sales', 'cloud']);
const announcementTypes = new Set(['info', 'warning', 'danger']);

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isText(value, required = true) {
  const values = typeof value === 'string' ? [value] : isObject(value) ? Object.values(value) : [];
  return values.length > 0 && values.every(value => typeof value === 'string')
    && (!required || values.some(value => value.trim()));
}

function isId(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function requireField(condition, field) {
  if (!condition) throw new ConfigurationError('Invalid tools.json field: ' + field);
}

export function localized(value, locale) {
  if (typeof value === 'string') return value;
  if (!value) return '';
  return [locale, legacyLocale[locale], 'en', 'zh-Hant', 'zh-TW', 'zh-Hans', 'zh-CN']
    .map(key => key && Object.hasOwn(value, key) ? value[key] : '')
    .find(text => text.trim()) ?? Object.values(value).find(text => text.trim()) ?? '';
}

export function safeToolUrl(value) {
  if (typeof value !== 'string' || /[\u0000-\u0020\u007f\\]/.test(value)) return false;
  if (value.startsWith('./')) return true;
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}

function validateTags(tags, field) {
  if (tags === undefined) return;
  requireField(Array.isArray(tags), field);
  tags.forEach((tag, index) => {
    const entry = field + '[' + index + ']';
    requireField(isObject(tag), entry);
    requireField(tag.type === undefined || tagTypes.has(tag.type), entry + '.type');
    requireField(isText(tag.text), entry + '.text');
  });
}

export function validateConfiguration(data) {
  requireField(isObject(data), 'root');
  requireField(Array.isArray(data.categories), 'categories');
  requireField(Array.isArray(data.tools), 'tools');
  const categoryIds = new Set();
  data.categories.forEach((category, index) => {
    const field = 'categories[' + index + ']';
    requireField(isObject(category), field);
    requireField(isId(category.id) && category.id !== allCategories && !categoryIds.has(category.id), field + '.id');
    requireField(isText(category.name), field + '.name');
    requireField(category.icon === undefined || typeof category.icon === 'string', field + '.icon');
    categoryIds.add(category.id);
  });

  const toolIds = new Set();
  data.tools.forEach((tool, index) => {
    const field = 'tools[' + index + ']';
    requireField(isObject(tool), field);
    requireField(isId(tool.id) && !toolIds.has(tool.id), field + '.id');
    requireField(categoryIds.has(tool.category), field + '.category');
    requireField(isText(tool.name), field + '.name');
    requireField(isText(tool.desc, false), field + '.desc');
    requireField(safeToolUrl(tool.url), field + '.url');
    requireField(tool.icon === undefined || typeof tool.icon === 'string', field + '.icon');
    requireField(tool.notice === undefined || isText(tool.notice, false), field + '.notice');
    requireField(tool.defaultFavorite === undefined || typeof tool.defaultFavorite === 'boolean', field + '.defaultFavorite');
    validateTags(tool.tags, field + '.tags');
    toolIds.add(tool.id);
  });

  const { announcement } = data;
  if (announcement !== undefined) {
    requireField(isObject(announcement), 'announcement');
    requireField(typeof announcement.enabled === 'boolean', 'announcement.enabled');
    requireField(announcement.id === undefined || isId(announcement.id), 'announcement.id');
    requireField(announcement.type === undefined || announcementTypes.has(announcement.type), 'announcement.type');
    requireField(announcement.text === undefined ? !announcement.enabled : isText(announcement.text, announcement.enabled), 'announcement.text');
  }
  return data;
}

export async function loadConfiguration(fetchConfiguration = fetch) {
  const response = await fetchConfiguration('./tools.json', {
    cache: 'no-store',
    credentials: 'same-origin',
    redirect: 'error',
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) throw new Error('Configuration HTTP status ' + response.status);
  return validateConfiguration(await response.json());
}

export function validToolIds(value, tools) {
  const ids = new Set(tools.map(({ id }) => id));
  return Array.isArray(value) ? [...new Set(value.filter(id => ids.has(id)))] : [];
}

export function filterTools(data, { term, category, favoritesOnly, favorites, locale }) {
  const query = term.trim().toLocaleLowerCase(locale);
  const labels = new Map(data.categories.map(entry => [entry.id, localized(entry.name, locale)]));
  return data.tools.filter(tool => {
    const tags = (tool.tags ?? []).map(tag => localized(tag.text, locale));
    const fields = [localized(tool.name, locale), localized(tool.desc, locale), labels.get(tool.category),
      ...tags];
    return (category === allCategories || category === tool.category)
      && (!favoritesOnly || favorites.includes(tool.id))
      && fields.some(field => field.toLocaleLowerCase(locale).includes(query));
  });
}

export function announcementVersion({ id, type, text }) {
  const normalized = typeof text === 'string' ? text : Object.entries(text ?? {}).sort();
  return JSON.stringify([id ?? '', type ?? 'info', normalized]);
}

export function readPreferences() {
  try {
    const value = JSON.parse(localStorage.getItem(preferencesKey));
    return isObject(value) ? value : {};
  } catch {
    return {};
  }
}

export function writePreferences(preferences) {
  try {
    localStorage.setItem(preferencesKey, JSON.stringify(preferences));
  } catch {
    // Preferences remain available in memory while the page is open.
  }
}
