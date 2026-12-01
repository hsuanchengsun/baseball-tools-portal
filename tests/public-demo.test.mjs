import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { categories, copy, meanMeasurements, tools } from '../lab-data.mjs';
import {
  allCategories, announcementVersion, ConfigurationError, filterTools, loadConfiguration,
  localized, safeToolUrl, validateConfiguration, validToolIds
} from '../portal-config.mjs';

const root = new URL('../', import.meta.url);
const locales = ['en', 'zh-Hans', 'zh-Hant'];
const configuration = JSON.parse(await readFile(new URL('tools.json', root), 'utf8'));

function checkTranslation(value) {
  assert.deepEqual(Object.keys(value).sort(), locales);
  for (const text of Object.values(value)) {
    assert.equal(typeof text, 'string');
    assert.ok(text.trim());
  }
}

test('the HTML and data provide complete language coverage', async () => {
  for (const path of ['index.html', 'analysis.html']) {
    const html = await readFile(new URL(path, root), 'utf8');
    for (const [, key] of html.matchAll(/data-(?:copy|label)="(\w+)"/g)) checkTranslation(copy[key]);
  }
  for (const label of Object.values(categories)) checkTranslation(label);
  for (const tool of tools) {
    checkTranslation(tool.name);
    checkTranslation(tool.description);
    tool.metrics.forEach(checkTranslation);
    assert.ok(Object.hasOwn(categories, tool.category));
    assert.ok(tool.groups.length > 1);
    for (const { name, rows } of tool.groups) {
      checkTranslation(name);
      assert.ok(rows.length);
      for (const row of rows) {
        assert.equal(row.length, tool.metrics.length);
        assert.ok(row.every(Number.isFinite));
      }
    }
  }
});

test('search, categories and favorites compose in each language', () => {
  const criteria = { term: ' horizontal break ', category: 'pitching', favoritesOnly: false, favorites: [], locale: 'en' };
  assert.deepEqual(filterTools(configuration, criteria).map(tool => tool.id), ['movement']);
  assert.deepEqual(filterTools(configuration, { ...criteria, favoritesOnly: true }), []);
  assert.deepEqual(filterTools(configuration, { ...criteria, favoritesOnly: true, favorites: ['movement'] }).map(tool => tool.id), ['movement']);
  for (const locale of ['zh-Hant', 'zh-Hans']) {
    assert.deepEqual(filterTools(configuration, { ...criteria, term: '牛棚', locale }).map(tool => tool.id), ['release']);
  }
});

test('old or malformed preferences cannot add unexpected tool IDs', () => {
  const ids = configuration.tools.map(tool => tool.id);
  assert.deepEqual(validToolIds(ids, configuration.tools), ids);
  assert.deepEqual(validToolIds(['unknown', ids[0], ids[0], null], configuration.tools), ids.slice(0, 1));
  assert.deepEqual(validToolIds({ id: ids[0] }, configuration.tools), []);
});

test('a new link and category require only a configuration change', () => {
  const data = structuredClone(configuration);
  data.categories.push({ id: 'review', name: 'Review room' });
  data.tools.push({
    id: 'review-tool',
    category: 'review',
    name: { 'zh-TW': '球路複查', en: 'Bullpen review' },
    desc: 'A second entry for this sample.',
    url: './analysis.html?tool=movement',
    defaultFavorite: true,
    tags: [{ type: 'sample', text: 'Review sample' }],
    notice: 'Uses synthetic data.'
  });
  assert.equal(validateConfiguration(data), data);
  const results = filterTools(data, { term: 'review sample', category: allCategories, favoritesOnly: false, favorites: [], locale: 'en' });
  assert.deepEqual(results.map(entry => entry.id), ['review-tool']);
  assert.equal(localized(results[0].name, 'zh-Hant'), '球路複查');
  assert.equal(localized(results[0].name, 'zh-Hans'), 'Bullpen review');
});

test('the configuration rejects broken references, duplicates, unsafe links and malformed fields', () => {
  for (const mutate of [
    config => config.categories[0].id = allCategories,
    config => config.categories[0].id = config.categories[1].id,
    config => config.tools[0].id = config.tools[1].id,
    config => config.tools[0].category = 'missing',
    config => config.tools[0].url = 'javascript:alert(1)',
    config => config.tools[0].name = { en: 1 },
    config => config.tools[0].defaultFavorite = 'yes',
    config => config.tools[0].tags = [{ text: 'Sample', type: 'unknown' }],
    config => config.announcement = { enabled: true }
  ]) {
    const invalid = structuredClone(configuration);
    mutate(invalid);
    assert.throws(() => validateConfiguration(invalid), ConfigurationError);
  }
  assert.doesNotThrow(() => validateConfiguration({ categories: [], tools: [] }));
});

test('URL validation preserves HTTP and HTTPS links and blocks other schemes and credentials', () => {
  for (const protocol of ['http:', 'https:']) {
    assert.ok(safeToolUrl([protocol, '', 'example.test', 'demo'].join('/')));
    assert.ok(!safeToolUrl([protocol, '', ['name', 'example.test'].join('@'), 'demo'].join('/')));
  }
  assert.ok(safeToolUrl('./analysis.html?tool=release'));
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'file:config', '//example.test', '/absolute', './\\path', ' ./path']) {
    assert.ok(!safeToolUrl(url));
  }
});

test('configuration can be retried after HTTP, JSON and schema failures', async () => {
  let count = 0;
  const responses = [
    new Response('missing', { status: 404 }),
    new Response('{'),
    Response.json({ tools: [] }),
    Response.json(configuration)
  ];
  const fetchConfiguration = async (path, options) => {
    assert.equal(path, './tools.json');
    assert.equal(options.cache, 'no-store');
    assert.equal(options.redirect, 'error');
    assert.ok(options.signal instanceof AbortSignal);
    return responses[count++];
  };
  await assert.rejects(loadConfiguration(fetchConfiguration), /404/);
  await assert.rejects(loadConfiguration(fetchConfiguration), SyntaxError);
  await assert.rejects(loadConfiguration(fetchConfiguration), ConfigurationError);
  assert.deepEqual(await loadConfiguration(fetchConfiguration), configuration);
});

test('announcement dismissal is stable when translations are reordered', () => {
  const announcement = { id: 'sample', text: { en: 'Sample', 'zh-TW': '範例' } };
  assert.equal(announcementVersion(announcement), announcementVersion({ ...announcement, text: { 'zh-TW': '範例', en: 'Sample' } }));
  assert.notEqual(announcementVersion(announcement), announcementVersion({ ...announcement, type: 'warning' }));
});

test('measurement means are calculated for each column', () => {
  assert.deepEqual(meanMeasurements([[6, 3], [4, 9], [2, 6]]), [4, 6]);
});

test('the bundled portal uses local references and limits browser connections', async () => {
  for (const path of ['index.html', 'analysis.html', 'styles.css', 'app.mjs', 'analysis.mjs', 'portal-config.mjs', 'lab-data.mjs', 'tools.json']) {
    const source = await readFile(new URL(path, root), 'utf8');
    assert.doesNotMatch(source, /https?:\/\/|(?:href|src)=["']\/\/|@import\b/i, path);
    if (path === 'index.html') assert.match(source, /connect-src 'self'/);
    if (path === 'analysis.html') assert.match(source, /connect-src 'none'/);
  }
  assert.deepEqual(configuration.tools.map(tool => tool.url), tools.map(tool => './analysis.html?tool=' + tool.id));
});

test('the WebP ships without EXIF, XMP, or embedded profiles', async () => {
  const image = await readFile(new URL('assets/baseball.webp', root));
  assert.equal(image.toString('ascii', 0, 4), 'RIFF');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  assert.equal(image.readUInt32LE(4) + 8, image.length);
  let offset = 12;
  const chunks = [];
  while (offset + 8 <= image.length) {
    const kind = image.toString('ascii', offset, offset + 4);
    const length = image.readUInt32LE(offset + 4);
    chunks.push(kind);
    offset += 8 + length + length % 2;
  }
  assert.equal(offset, image.length);
  assert.deepEqual(chunks, ['VP8 ']);
});
