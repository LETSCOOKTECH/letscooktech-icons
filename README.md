# LetsCookTech Icons

![LetsCookTech Open Source Team banner](docs/brand/team-banner.png)

Browse and download animated SVG, React/Motion components, or Lottie JSON. Start with [the collections](#collections) or use the [catalog API](#catalog-api-for-apps-and-ai).

[Meet the team (MP4)](docs/brand/team-intro.mp4) · [Explore the studio](https://github.com/letscooktech-studio)

An open-source motion icon library by the **LetsCookTech Open Source Team**. Search and preview icons in the browser, download an asset for your project, or fetch the public catalogs from code and AI assistants.

[Run locally](#run-locally) · [Use icons](#use-icons-in-your-project) · [Catalog API](#catalog-api-for-apps-and-ai) · [Deploy](#deploy-to-cloudflare-pages) · [Contribute](#contribute) · [Licenses](#licenses)

## Collections

| Collection | Coverage | Downloads | License |
| --- | ---: | --- | --- |
| Google Material Symbols | 12,912 variants across Outlined, Rounded, and Sharp | Standalone animated SVG and original variable WOFF2 | [Apache-2.0](site/assets/google-LICENSE.txt) |
| Pqoqubbw Icons | 469 icons | Original React and Motion TSX | [MIT](site/assets/tsx-LICENSE.txt) |
| useAnimations | 300 animations | Original Lottie JSON | [MIT](site/assets/json-LICENSE.txt) |

Google SVGs use the upstream vector outlines with a shared movement animation. The imported React and Lottie collections retain their original animations. Search accepts case, spaces, underscores, and hyphens. The interactive library supports keyboard previews, animation replay, and reduced motion. The static index and all downloads work with JavaScript disabled.

## Run locally

Use **Node.js 22+** and npm. The optional local preview command uses Python 3.

```sh
npm ci
npm run verify
npm run preview
```

Open `http://127.0.0.1:4173`. The build writes to `dist/`. Build assets are checked into the repository, so compilation does not fetch fonts, icons, or brand images.

## Use icons in your project

### Animated SVG

Download an individual SVG from a Google icon page and copy it into your application.

```html
<img src="/icons/arrow_back.svg" width="24" height="24" alt="Back">
```

The SVG plays a short animation when shown and honors reduced motion. Append `#still` to its URL for a static image. When an icon is decorative, use an empty `alt` attribute and give its surrounding control a text label. Google variable fonts are also available per style for ligatures and adjustable fill, weight, grade, and optical size.

### React and Motion

Download the TSX file and install React and Motion. The source imports `cn` from `@/lib/utils`. Map that alias to a local helper such as [the catalog's class-name helper](vendor/utils.js), or update the import to point to your project's equivalent.

```tsx
import { ActivityIcon } from './activity';

export function ActivityIndicator() {
  return <ActivityIcon size={24} aria-hidden="true" />;
}
```

The components expose `startAnimation()` and `stopAnimation()` through their ref handles. Honor your application's reduced-motion setting when triggering them.

### Lottie

Download an icon JSON and pass it to your Lottie player. Set autoplay and looping according to the interaction. Preserve the named collection's license notice when redistributing its assets.

## Catalog API for apps and AI

The API consists of versioned static JSON files. It accepts unauthenticated GET requests and supports browser cross-origin access on Cloudflare Pages. It uses the same source inventory as the website.

| Route | Content |
| --- | --- |
| `/api/v1/index.json` | Collection IDs, entry counts, manifests, and license URLs |
| `/api/v1/google.json` | Names, SVG variants, style, code point, WOFF2, and original revision |
| `/api/v1/motion.json` | Names and React component URLs |
| `/api/v1/lottie.json` | Names and Lottie JSON URLs |
| `/llms.txt` | Plain-text discovery and reuse instructions |
| `/collections/` | JavaScript-free browsing and individual icon pages |

```js
const origin = 'http://127.0.0.1:4173';
const response = await fetch(new URL('/api/v1/google.json', origin));
if (!response.ok) throw new Error(`Catalog returned HTTP ${response.status}`);

const catalog = await response.json();
const icon = catalog.icons.find(({ id }) => id === 'google:arrow_back');
const outlined = icon?.variants.find(({ style }) => style === 'outlined');
if (!outlined) throw new Error('Icon variant unavailable');

console.log({
  asset: new URL(outlined.asset, response.url).href,
  license: catalog.license,
  notice: new URL(catalog.notice, response.url).href,
});
```

Resolve asset, page, manifest, and notice paths against the response URL. Use the namespaced `id` field to identify an icon and the variant's `style` or `format` to select a file. Respect the license notice for each source. Crawlers can discover content without JavaScript. Indexing and citations are decided by each provider.

## Architecture

- [build.mjs](build.mjs) validates source catalogs, builds the lightweight search index, and bundles the React previews with esbuild.
- [catalog-site.mjs](catalog-site.mjs) renders the homepage, static collection and icon pages, download files, API manifests, crawler documents, and the production sitemap.
- [site/app.js](site/app.js) adds search, pagination, dialogs, and interactive previews. React and Lottie players load only when those collections are selected.
- [site/styles.css](site/styles.css) contains the responsive interface, focus styles, local fonts, and reduced-motion behavior.
- [site/_headers](site/_headers) defines Pages security headers and asset caching. The catalog and downloads permit cross-origin requests.
- [verify-site.mjs](verify-site.mjs) checks manifests, routes, downloads, licenses, crawler files, and the static asset budget.

The site is static on Cloudflare Pages. It has no API server, application database, user tracking, or per-request rendering. Google SVG previews load individually so browsing does not pull in the full variable font.

## Deploy to Cloudflare Pages

Connect this repository in Cloudflare Pages, choose `main` as the production branch, and use the following settings.

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run verify` |
| Build output directory | `dist` |
| `NODE_VERSION` | `22` |
| `SITE_URL` | Final HTTPS origin, such as `https://icons.example.com` |

Set `SITE_URL` in the production environment. It supplies absolute canonical URLs, social image addresses, and `sitemap.xml`, which is advertised in `robots.txt`. Local builds omit canonical URLs and the sitemap until an origin is configured. After deployment, verify the live `robots.txt`, `sitemap.xml`, `llms.txt`, and catalog API. If Cloudflare Bot Management is enabled, check that its rules allow the crawlers you intend to serve.

## Contribute

Open an [issue](https://github.com/letscooktech-studio/letscooktech-icons/issues) for a broken preview, asset discrepancy, or accessibility problem. Include the affected collection, icon name, and steps to reproduce. For a pull request, run `npm run verify`, check keyboard and reduced-motion behavior for UI changes, and identify the source and license of any new assets.

To refresh source archives, use `python import-icons.py path/to/icons-main.zip path/to/react-useanimations-main.zip`. To regenerate Google outlines from the checked-in WOFF2 files, install `fonttools[woff]` in an isolated Python environment and run `python export-google.py`. Review the inventory and update the build's completeness checks alongside any upstream version change.

## Licenses

The LetsCookTech site code and documentation are released under the [MIT License](LICENSE). Third-party files retain their respective notices.

- Google Material Symbols and the derived SVGs use [Apache-2.0](site/assets/google-LICENSE.txt). The [pinned upstream revision](site/assets/google-revision.txt) identifies the source.
- Pqoqubbw Icons, useAnimations, and the Lottie player have separate MIT notices in [site/assets](site/assets).
- Inter, Orbitron, and JetBrains Mono use the SIL Open Font License. Their notices are bundled with the fonts.
- The LetsCookTech logo and team banner are brand assets. The code license does not grant trademark rights. Third-party marks in the banner belong to their respective owners.
