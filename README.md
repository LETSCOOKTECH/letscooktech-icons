# LetsCookTech Icons

A static icon catalog with three Google Material Symbols styles, the Pqoqubbw React/Motion collection, and the useAnimations Lottie collection. Material Symbols use a shared animation that varies fill and weight as well as position. The other two collections use the animations supplied by their authors.

## Development

Use Node.js 22 or newer. Run `npm ci`, then `npm run build`. To preview, run `npm run preview` and open `http://127.0.0.1:4173`. The preview server uses Python 3.

The two archives are imported with `python import-icons.py path/to/icons-main.zip path/to/react-useanimations-main.zip`. The repository contains the imported assets, so builds run without the archives. The build downloads no assets. It writes the complete site to `dist/`.

## Cloudflare Pages

Connect this private repository to a Cloudflare Pages project. Select the default branch, set the build command to `npm run build`, set the build output directory to `dist`, and set `NODE_VERSION` to `22`. Cloudflare Pages serves the site publicly by default. Repository visibility is configured separately in GitHub.

## Reusing icons

- Google Material Symbols use variable WOFF2 fonts. Use an icon name as the ligature in the matching font. See `site/styles.css` for the animation and `site/assets/google-revision.txt` for the upstream revision.
- React downloads contain the original TSX. Install React and Motion in your application. The original imports use `@/lib/utils` for the class-name helper. See `vendor/utils.js` for the helper used by this site.
- Lottie downloads contain animation JSON. Open them with a Lottie player and play the animation on demand.

## Licenses

Third-party notices are in `site/assets/`. Google Material Symbols are Apache-2.0. Pqoqubbw Icons, useAnimations, and lottie-web are MIT. Inter, Orbitron, and JetBrains Mono are distributed under the SIL Open Font License. The LetsCookTech logo comes from the existing LetsCookTech website repository.
