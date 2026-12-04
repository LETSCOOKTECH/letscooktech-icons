import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';

const dist = new URL('./dist/', import.meta.url);
const file = path => new URL(path.replace(/^\//, ''), dist);
const read = path => readFile(file(path), 'utf8');
const json = async path => JSON.parse(await read(path));

const index = await json('/api/v1/index.json');
const catalog = await json('/catalog.json');
assert.equal(index.schemaVersion, 1);
assert.equal(index.collections.length, 3);
const routes = new Set(['/', '/collections/', '/developers/', '/api/v1/']);

for (const collection of index.collections) {
  const manifest = await json(collection.manifest);
  assert.equal(manifest.collection, collection.id);
  assert.equal(manifest.license, collection.license);
  assert.equal(manifest.icons.length, collection.icons);
  assert.equal(manifest.icons.reduce((total, icon) => total + icon.variants.length, 0), collection.variants);
  assert.equal(new Set(manifest.icons.map(icon => icon.id)).size, collection.icons);
  await access(file(manifest.notice));
  await access(file(`${collection.index}index.html`));
  const expected = new Set(collection.id === 'google' ? Object.values(catalog.google).flat() : catalog[collection.id]);
  assert.deepEqual(new Set(manifest.icons.map(icon => icon.name)), expected);

  for (let offset = 0; offset < manifest.icons.length; offset += 96) {
    await Promise.all(manifest.icons.slice(offset, offset + 96).map(async icon => {
      assert.equal(icon.id, `${collection.id}:${icon.name}`);
      routes.add(icon.page);
      const html = await read(`${icon.page}index.html`);
      assert.ok(html.includes(`href="${manifest.notice}"`), icon.page);
      if (process.env.SITE_URL) assert.ok(html.includes(`rel="canonical" href="${new URL(icon.page, process.env.SITE_URL)}"`));
      for (const variant of icon.variants) {
        assert.ok(html.includes(`href="${variant.asset}"`), variant.asset);
        if (variant.format === 'svg') {
          const svg = await read(variant.asset);
          assert.match(svg, /<path[^>]+ d="[^"]+"/);
          assert.match(svg, /prefers-reduced-motion/);
          await access(file(variant.font));
          assert.ok(catalog.google[variant.style].includes(icon.name));
        } else {
          await access(file(variant.asset));
        }
      }
    }));
  }
}

const robots = await read('/robots.txt');
assert.match(robots, /User-agent: \*\nAllow: \//);
assert.match(await read('/llms.txt'), /\/api\/v1\/index\.json/);
assert.match(await read('/404.html'), /name="robots" content="noindex"/);
if (process.env.SITE_URL) {
  const origin = new URL(process.env.SITE_URL).origin;
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  const sitemap = await read('/sitemap.xml');
  const locations = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
  for (const route of routes) assert.ok(locations.has(new URL(route, origin).href), route);
} else {
  assert.doesNotMatch(robots, /Sitemap:/);
  await assert.rejects(access(file('/sitemap.xml')), { code: 'ENOENT' });
}
const count = (await readdir(dist, { recursive: true, withFileTypes: true })).filter(entry => entry.isFile()).length;
assert.ok(count < 20_000, `Cloudflare Pages asset limit exceeded: ${count}`);
console.log(`Verified ${routes.size} core routes, all manifest assets and license links, robots and AI discovery, and ${count} deployable files.`);
