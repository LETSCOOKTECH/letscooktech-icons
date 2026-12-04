import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('./dist/', import.meta.url);
const brand = 'LetsCookTech Icons';
const repository = 'https://github.com/LETSCOOKTECH/letscooktech-icons';
const styles = ['outlined', 'rounded', 'sharp'];
const styleNames = { outlined: 'Outlined', rounded: 'Rounded', sharp: 'Sharp' };
const sources = {
  google: { title: 'Google Material Symbols', license: 'Apache-2.0', notice: '/assets/google-LICENSE.txt' },
  motion: { title: 'Pqoqubbw Icons', license: 'MIT', notice: '/assets/tsx-LICENSE.txt' },
  lottie: { title: 'useAnimations', license: 'MIT', notice: '/assets/json-LICENSE.txt' },
};

const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const displayName = name => name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
const titleCase = name => displayName(name).replace(/\b\w/g, character => character.toUpperCase());
const iconPage = (source, name) => `/icons/${source}/${name}/`;
const catalogPage = (source, index) => `/collections/${source}/${index > 0 ? `page-${index + 1}/` : ''}`;
const svgPath = (style, name) => `/svg/${style}/${name}.svg`;

function productionOrigin(value) {
  if (!value) return '';
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be the HTTPS origin of the public website.');
  }
  return url.origin;
}

const origin = productionOrigin(process.env.SITE_URL);
const canonical = route => origin && route ? origin + route : '';
const openGraph = (title, description, route) => `
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${brand}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta name="twitter:card" content="summary_large_image">${canonical(route) ? `
  <meta property="og:url" content="${escape(canonical(route))}">
  <meta property="og:image" content="${escape(origin)}/assets/open-source-team.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="800">
  <meta property="og:image:alt" content="LetsCookTech Open Source Team banner">
  <link rel="canonical" href="${escape(canonical(route))}">` : ''}`;

const header = `<a class="skip-link" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="/"><img src="/assets/lct-logo.png" width="38" height="38" alt="">LetsCookTech <strong>Icons</strong></a>
  <nav aria-label="Main navigation"><a href="/#catalog">Library</a><a href="/collections/">Collections</a><a href="/developers/">Developers</a></nav>
  <a class="source-link" href="${repository}">GitHub <span aria-hidden="true">↗</span></a>
</header>`;
const footer = `<footer class="footer"><div><a href="/" class="footer-brand">LetsCookTech Icons</a><p>An open-source project by the LetsCookTech team.</p></div><nav aria-label="Resources"><a href="/developers/">Developer docs</a><a href="/llms.txt">AI access</a><a href="${repository}">Source code</a></nav></footer>`;

function page({ title, description, route, body, script = '', data, noIndex = false }) {
  const documentTitle = route === '/' ? title : `${title} | ${brand}`;
  const jsonLd = data ? `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(documentTitle)}</title><meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#100e0c">
${openGraph(documentTitle, description, route)}
${noIndex ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="/assets/lct-logo.png">
<link rel="stylesheet" href="/styles.css">
${jsonLd}
${script ? `<script type="module" src="${script}"></script>` : ''}
</head><body>${header}<main id="main">${body}</main>${footer}</body></html>\n`;
}

async function put(relative, body) {
  await writeFile(new URL(relative, root), body);
}

async function directory(relative) {
  await mkdir(new URL(relative, root), { recursive: true });
}

function animatedSvg(name, path) {
  return `<!-- Derived from Google Material Symbols, Apache-2.0. Added motion by LetsCookTech. https://www.apache.org/licenses/LICENSE-2.0 -->
<svg xmlns="http://www.w3.org/2000/svg" id="still" viewBox="0 0 960 960" fill="currentColor" role="img">
  <title>${escape(titleCase(name))}</title>
  <style>@media(prefers-reduced-motion:no-preference){:root:not(:target) g{transform-origin:center;animation:lift .72s both cubic-bezier(.2,.75,.28,1)}@keyframes lift{42%{transform:translateY(-66px) rotate(-11deg) scale(1.09)}70%{transform:translateY(18px) rotate(4deg) scale(.97)}}}</style>
  <g><path transform="translate(0 960) scale(1 -1)" d="${path}"/></g>
</svg>\n`;
}

function assetCard(label, url) {
  return `<a class="button secondary" href="${url}" download>${label} <span aria-hidden="true">↓</span></a>`;
}

function formatCard(source, name, variants) {
  if (source === 'google') {
    return variants.map(({ style, asset, font, codepoint }) => `<article class="format-card">
    <img class="vector detail-vector" width="80" height="80" src="${asset}" alt="">
    <h2>${styleNames[style]}</h2><p><code>U+${codepoint.toUpperCase()}</code> · Apache-2.0</p>
    <div class="actions">${assetCard('Animated SVG', asset)}${assetCard('WOFF2', font)}</div>
  </article>`).join('');
  }
  const asset = variants[0].asset;
  return `<article class="format-card">
    <h2>${source === 'motion' ? 'React component' : 'Lottie animation'}</h2>
    <p>${source === 'motion' ? 'React and Motion source with an imperative animation handle.' : 'Portable Lottie JSON for a compatible animation player.'}</p>
    <div class="actions">${assetCard(source === 'motion' ? 'Download TSX' : 'Download JSON', asset)}
    <a class="button primary" href="/?collection=${source}&amp;icon=${name}#catalog">Preview animation</a></div>
  </article>`;
}

function libraryHome(stats) {
  const showcase = [['bolt','spark'],['auto_awesome','gold'],['deployed_code','core'],['terminal','violet'],['favorite','rose'],['widgets','violet'],['motion_photos_on','gold']];
  const cards = [
    ['google', 'google', 'Material Symbols', 'Three Google styles with standalone animated SVGs and original variable fonts.', stats.google],
    ['motion', 'react', 'React + Motion', 'Interactive React components with their original Motion choreography.', stats.motion],
    ['lottie', 'lottie', 'Lottie', 'Portable motion graphics for web, mobile, and other Lottie players.', stats.lottie],
  ];
  return `<section class="hero" aria-labelledby="title">
  <div class="hero-copy"><a class="project-label" href="#open-source"><span></span> By the LetsCookTech Open Source Team</a>
  <h1 id="title">Icons with<br><em>character.</em></h1>
  <p class="intro">Find the right symbol, see it move, and take it into your project. Animated SVGs, React components, and Lottie files in one library.</p>
  <div class="actions"><a class="button primary" href="#catalog">Explore icons <span aria-hidden="true">↘</span></a><a class="button secondary" href="/developers/">Integrate the library</a></div></div>
  <div class="hero-art" aria-hidden="true">
    <div class="art-orbit orbit-a"></div><div class="art-orbit orbit-b"></div>
    <div class="art-grid">${showcase.map(([name, theme]) => `<span class="art-tile ${theme}"><img class="vector" src="${svgPath('rounded',name)}#still" width="64" height="64" alt=""></span>`).join('')}</div>
  </div>
  </section>
  <section id="collections" class="collection-showcase" aria-label="Icon collections">
  ${cards.map(([source, theme, title, description, count]) => `<a class="collection-card ${theme}" href="${catalogPage(source,0)}"><span class="collection-stat">${count.toLocaleString('en-US')}</span><span class="card-arrow" aria-hidden="true">↗</span><h2>${title}</h2><p>${description}</p></a>`).join('')}
  </section>
  <section id="catalog" aria-labelledby="catalog-title">
    <div class="section-title"><div><h2 id="catalog-title">Find your icon</h2><p>Hover or focus to preview. Open an icon to replay or download it.</p></div><a href="/collections/">Browse the static index ↗</a></div>
    <div class="controls">
      <label class="search">Search icons<input id="search" type="search" placeholder="Try arrow, cloud, or bookmark" autocomplete="off"></label>
      <label>Collection<select id="collection"><option value="google">Google Material Symbols</option><option value="motion">Pqoqubbw Icons</option><option value="lottie">useAnimations</option></select></label>
      <label id="style-control">Google style<select id="style"><option value="outlined">Outlined</option><option value="rounded">Rounded</option><option value="sharp">Sharp</option></select></label>
    </div>
    <p id="summary" role="status">Loading catalog…</p>
    <ul id="grid" class="grid"></ul>
    <nav id="pagination" class="pagination" aria-label="Catalog pages" hidden><button id="previous" type="button">← Previous</button><span id="page"></span><button id="next" type="button">Next →</button></nav>
    <noscript><p><a href="/collections/">Browse every collection and download icons</a> with JavaScript disabled.</p></noscript>
  </section>
  <section class="open-source" id="open-source" aria-labelledby="team-title">
    <div><h2 id="team-title">Built in the open.</h2><p>Browse the source, suggest a feature, or contribute an improvement. Each icon collection keeps its original license and attribution.</p><a class="button secondary" href="${repository}">Explore the repository <span aria-hidden="true">↗</span></a></div>
    <img src="/assets/open-source-team.webp" width="1200" height="800" loading="lazy" decoding="async" alt="LetsCookTech Open Source Team banner featuring the team logo and technology marks">
  </section>
  <section class="answers" aria-labelledby="questions-title"><h2 id="questions-title">Common questions</h2>
    <details><summary>Can I use these icons in commercial projects?</summary><p>Yes. The collections use MIT or Apache-2.0 licenses. Follow the terms and keep the notices linked on each icon page.</p></details>
    <details><summary>Which format should I download?</summary><p>Use animated SVG for a standalone image, React TSX when you need controls inside a React app, and Lottie JSON for a compatible player.</p></details>
    <details><summary>Can an AI assistant find and download the icons?</summary><p>Yes. Use the <a href="/api/v1/">versioned catalog</a> to find stable asset URLs and license notices. <a href="/llms.txt">LLM access instructions</a> are available as plain text.</p></details>
    <details><summary>Do animations respect reduced motion?</summary><p>The site and standalone Google SVGs respect the device setting. When using the raw React or Lottie source elsewhere, configure reduced motion in your app.</p></details>
  </section>
  <dialog id="detail" aria-labelledby="icon-title">
    <form method="dialog"><button class="close" aria-label="Close preview" autofocus>×</button></form>
    <div id="preview" class="preview" aria-hidden="true"></div><h1 id="icon-title"></h1><p id="icon-source"></p>
    <div class="actions"><button id="replay" type="button">Replay</button><button id="copy" type="button">Copy name</button><a id="download">Download</a></div>
    <p><a id="icon-page">Icon details and license ↗</a></p><p id="feedback" role="status"></p>
  </dialog>`;
}

export async function publishCatalog({ google, motion, lottie, codepoints }) {
  const names = { google: [...new Set(styles.flatMap(style => google[style]))].sort(), motion, lottie };
  const stats = { google: styles.reduce((sum, style) => sum + google[style].length, 0), motion: motion.length, lottie: lottie.length };
  const routes = ['/', '/collections/', '/developers/', '/api/v1/'];
  const googleRevision = (await readFile('site/assets/google-revision.txt', 'utf8')).trim();
  await Promise.all(['collections/', 'developers/', 'api/v1/', 'icons/', ...styles.map(style => `svg/${style}/`)].map(directory));

  for (const style of styles) {
    const paths = JSON.parse(await readFile(`vendor/google/${style}.json`, 'utf8'));
    for (let index = 0; index < google[style].length; index += 96) {
      await Promise.all(google[style].slice(index, index + 96).map(name => {
        const path = paths[name];
        if (typeof path !== 'string' || !/^[Mm][MmZzLlHhVvCcSsQqTtAa0-9., +e-]+$/.test(path)) {
          throw new Error(`Invalid or missing SVG path for ${style}/${name}`);
        }
        return put(svgPath(style, name).slice(1), animatedSvg(name, path));
      }));
    }
  }

  for (const [source, entries] of Object.entries(names)) {
    const metadata = sources[source];
    const records = entries.map(name => ({
      id: `${source}:${name}`, name, title: titleCase(name), page: iconPage(source,name),
      variants: source === 'google'
        ? styles.filter(style => codepoints[style].has(name)).map(style => ({
          style, format: 'svg', asset: svgPath(style,name), font: `/assets/material-${style}.woff2`, codepoint: codepoints[style].get(name),
        }))
        : [{ format: source === 'motion' ? 'tsx' : 'lottie-json', asset: source === 'motion' ? `/motion-source/${name}.tsx` : `/lottie/${name}.json` }],
    }));
    await put(`api/v1/${source}.json`, JSON.stringify({
      schemaVersion: 1, collection: source, ...metadata,
      ...(source === 'google' ? { upstreamRevision: googleRevision } : {}),
      icons: records,
    }));

    const pageSize = 120;
    const pages = Math.ceil(records.length / pageSize);
    for (let index = 0; index < pages; index++) {
      const route = catalogPage(source,index);
      routes.push(route);
      await directory(route.slice(1));
      const title = `${metadata.title}${index ? ` · Page ${index+1}` : ''}`;
      const previous = index ? `<a href="${catalogPage(source,index-1)}">← Previous</a>` : '';
      const next = index + 1 < pages ? `<a href="${catalogPage(source,index+1)}">Next →</a>` : '';
      await put(`${route.slice(1)}index.html`, page({ title, route,
        description: `Browse and download icons from ${metadata.title} with asset formats and license information. Page ${index+1} of ${pages}.`,
        body: `<section class="interior"><p class="breadcrumbs"><a href="/collections/">Collections</a> / ${metadata.title}</p>
        <h1>${title}</h1><p>${records.length.toLocaleString('en-US')} named icons · <a href="${metadata.notice}">${metadata.license}</a></p>
        <ul class="index-grid">${records.slice(index*pageSize,(index+1)*pageSize).map(icon => `<li><a href="${icon.page}">${escape(icon.title)}</a></li>`).join('')}</ul>
        <nav class="pagination" aria-label="Index pages">${previous}<span>Page ${index+1} of ${pages}</span>${next}</nav></section>`,
      }));
    }

    for (let index = 0; index < records.length; index += 96) {
      await Promise.all(records.slice(index,index+96).map(async icon => {
        routes.push(icon.page);
        await directory(icon.page.slice(1));
        await put(`${icon.page.slice(1)}index.html`, page({
          title: `${icon.title} icon — ${metadata.title}`, route: icon.page,
          description: `Download the ${icon.title} animated icon from ${metadata.title}. Includes ${icon.variants.map(variant => variant.style ?? variant.format).join(', ')} and a ${metadata.license} license notice.`,
          body: `<section class="interior"><p class="breadcrumbs"><a href="/collections/">Collections</a> / <a href="${catalogPage(source,0)}">${metadata.title}</a></p>
          <h1>${escape(icon.title)}</h1><p><code>${escape(icon.name)}</code> · <a href="${metadata.notice}">${metadata.license} license and attribution</a></p>
          <div class="format-grid">${formatCard(source,icon.name,icon.variants)}</div></section>`,
        }));
      }));
    }
  }

  const links = Object.entries(sources).map(([key, source]) => `<li><a href="/api/v1/${key}.json">${source.title} JSON</a> · ${source.license}</li>`).join('');
  const title = 'LetsCookTech Icons — Animated SVG, React & Lottie';
  const description = 'Browse, preview and download animated SVG icons, Google Material Symbols, React Motion components, and Lottie animations from LetsCookTech Icons.';
  await Promise.all([
    put('index.html', page({ title, description, route: '/', body: libraryHome(stats), script: '/app.js',
      data: { '@context': 'https://schema.org', '@type': 'WebSite', name: brand, description, ...(origin ? { url: origin } : {}), publisher: { '@type': 'Organization', name: 'LetsCookTech', sameAs: 'https://github.com/LETSCOOKTECH' } },
    })),
    put('collections/index.html', page({ title: 'Icon collections', description: 'Explore the source collections and browse every icon without JavaScript.', route: '/collections/',
      body: `<section class="interior"><h1>Icon collections</h1><p>Browse and download every icon without JavaScript.</p><ul class="index-grid">${Object.entries(sources).map(([key,source]) => `<li><a href="${catalogPage(key,0)}">${source.title}</a></li>`).join('')}</ul></section>`,
    })),
    put('developers/index.html', page({ title: 'Developer documentation', description: 'Use LetsCookTech animated SVG, React and Lottie icons, or integrate the public catalog into an application or AI assistant.', route: '/developers/',
      body: `<article class="interior prose"><h1>Use the icon library</h1>
      <h2>Animated SVG</h2><p>Download an SVG from an icon page and use it in an image tag. Append <code>#still</code> to its URL for a static glyph. Keep the Google Apache-2.0 notice when distributing the asset.</p>
      <h2>React and Motion</h2><p>Download a TSX component, install React and Motion, and configure the <code>@/lib/utils</code> import. The <a href="${repository}#use-icons-in-your-project">repository instructions</a> include the class-name helper.</p>
      <h2>Lottie</h2><p>Download the JSON for an icon and give it to your Lottie player. Use the original license notice when redistributing the animation.</p>
      <h2>Machine-readable catalog</h2><p>Fetch the <a href="/api/v1/index.json">version 1 index</a>, then the collection manifest. Find a record by <code>id</code> or <code>name</code> and choose the desired <code>format</code> and <code>style</code> in <code>variants</code>. Resolve the returned paths against the URL you fetched.</p>
      <ul>${links}</ul><p><a href="/llms.txt">Plain-text instructions for agents</a></p></article>`,
    })),
    put('api/v1/index.html', page({ title: 'Icon catalog API', description: 'Version 1 static API manifests with stable icon asset and license URLs.', route: '/api/v1/',
      body: `<section class="interior prose"><h1>Icon catalog API</h1><p>Start with <a href="/api/v1/index.json">the JSON index</a>. The catalog is public and uses GET requests. No key is required.</p><ul>${links}</ul><p><a href="/developers/">Integration instructions</a></p></section>`,
    })),
    put('api/v1/index.json', JSON.stringify({
      schemaVersion: 1, name: brand, documentation: '/developers/',
      collections: Object.entries(sources).map(([id,value]) => ({
        id, ...value, manifest: `/api/v1/${id}.json`, index: catalogPage(id,0), icons: names[id].length, variants: stats[id],
      })),
    })),
    put('llms.txt', `# LetsCookTech Icons\n\n> Open-source catalog of animated SVGs, React Motion components and Lottie animations.\n\n## Find and use an icon\n\n1. Fetch the versioned JSON index and then the matching collection manifest.\n2. Match an icon by its name or namespaced ID, and choose the format and style.\n3. Resolve root-relative asset and notice URLs against the manifest URL. Fetch the asset and keep the collection's license notice when redistributing it. SVG files are standalone. TSX uses React and Motion. Lottie JSON requires a player.\n\n## Resources\n\n- [API index](${origin}/api/v1/index.json)\n- [Google Material Symbols](${origin}/api/v1/google.json): Apache-2.0\n- [Pqoqubbw React icons](${origin}/api/v1/motion.json): MIT\n- [useAnimations Lottie icons](${origin}/api/v1/lottie.json): MIT\n- [Developer documentation](${origin}/developers/)\n- [Source code](${repository})\n`),
    put('robots.txt', `User-agent: *\nAllow: /\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`),
    put('404.html', page({ title: 'Page not found', description: 'The requested icon page could not be found.', noIndex: true,
      body: '<section class="interior"><h1>Page not found</h1><p><a href="/#catalog">Search the icon library</a> or <a href="/collections/">browse all collections</a>.</p></section>',
    })),
    ...(origin ? [put('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + routes.sort().map(route => `<url><loc>${escape(origin+route)}</loc></url>`).join('') + '</urlset>\n')] : []),
  ]);
  const staticAssetCount = stats.google + routes.length + motion.length + lottie.length;
  if (staticAssetCount > 19_900) throw new Error('Catalog too large for the Pages free-tier asset budget.');
  console.log(`Published ${routes.length} indexable pages and ${stats.google} SVG variants.`);
}
