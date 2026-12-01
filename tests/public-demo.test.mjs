import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { categories, copy, filterTools, meanMeasurements, tools, validToolIds } from '../lab-data.mjs';

const root = new URL('../', import.meta.url);
const locales = ['en', 'zh-Hans', 'zh-Hant'];

function checkTranslation(value) {
  assert.deepEqual(Object.keys(value).sort(), locales);
  for (const text of Object.values(value)) {
    assert.equal(typeof text, 'string');
    assert.ok(text.trim());
  }
}

test('the HTML and data provide complete language coverage', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  for (const [, key] of html.matchAll(/data-(?:copy|label)="(\w+)"/g)) checkTranslation(copy[key]);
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
  assert.deepEqual(filterTools(criteria).map(tool => tool.id), ['movement']);
  assert.deepEqual(filterTools({ ...criteria, favoritesOnly: true }), []);
  assert.deepEqual(filterTools({ ...criteria, favoritesOnly: true, favorites: ['movement'] }).map(tool => tool.id), ['movement']);
  for (const locale of ['zh-Hant', 'zh-Hans']) {
    assert.deepEqual(filterTools({ ...criteria, term: '牛棚', locale }).map(tool => tool.id), ['release']);
  }
});

test('old or malformed preferences cannot add unexpected tool IDs', () => {
  const ids = tools.map(tool => tool.id);
  assert.deepEqual(validToolIds(ids), ids);
  assert.deepEqual(validToolIds(['unknown', ids[0], ids[0], null]), ids.slice(0, 1));
  assert.deepEqual(validToolIds({ id: ids[0] }), []);
});

test('measurement means are calculated for each column', () => {
  assert.deepEqual(meanMeasurements([[6, 3], [4, 9], [2, 6]]), [4, 6]);
});

test('browser source uses local references and blocks outbound connections', async () => {
  for (const path of ['index.html', 'styles.css', 'app.mjs', 'lab-data.mjs']) {
    const source = await readFile(new URL(path, root), 'utf8');
    assert.doesNotMatch(source, /https?:\/\/|(?:href|src)=["']\/\/|@import\b/i, path);
    if (path === 'index.html') assert.match(source, /connect-src 'none'/);
  }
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
