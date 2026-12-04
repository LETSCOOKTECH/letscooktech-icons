import { build } from 'esbuild';
import { publishCatalog } from './catalog-site.mjs';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';

const styles = ['outlined', 'rounded', 'sharp'];
const motionFiles = (await readdir('vendor/motion')).filter(file => file.endsWith('.tsx'));
const lottieFiles = (await readdir('site/lottie')).filter(file => file.endsWith('.json') && !['catalog.json', 'svg.json'].includes(file));
const motion = motionFiles.map(file => file.slice(0, -4));
const lottie = lottieFiles.map(file => file.slice(0, -5));
const google = {};
const codepoints = {};

for (const style of styles) {
  const rows = (await readFile(`site/assets/material-${style}.codepoints`, 'utf8')).trim().split(/\r?\n/);
  const entries = rows.map(row => {
    const match = /^([a-z0-9_]+) ([a-f0-9]+)$/.exec(row);
    if (!match) throw new Error(`Invalid Material Symbols row: ${row}`);
    return [match[1], match[2]];
  });
  const names = entries.map(([name]) => name);
  codepoints[style] = new Map(entries);
  if (names.length < 3000 || new Set(names).size !== names.length) throw new Error(`Invalid ${style} catalog`);
  google[style] = names;
}

const exports = [];
for (const [index, file] of motionFiles.entries()) {
  const source = await readFile(`vendor/motion/${file}`, 'utf8');
  const match = /export\s*\{\s*(\w+)(?:\s+as\s+(\w+))?\s*\}/.exec(source) ?? /export\s+(?:const|function)\s+(\w+)/.exec(source);
  if (!match) throw new Error(`Missing component export in ${file}`);
  exports.push(`import { ${match[2] ?? match[1]} as Icon${index} } from "./vendor/motion/${file}";`);
}
if (motion.length !== 469 || lottie.length !== 300) throw new Error('Incomplete archive import');

for (const file of lottieFiles) {
  const animation = JSON.parse((await readFile(`site/lottie/${file}`, 'utf8')).replace(/^﻿/, ''));
  if (!animation.layers?.length || animation.op <= animation.ip) {
    throw new Error(`Invalid Lottie animation: ${file}`);
  }
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('site', 'dist', { recursive: true });
await cp('vendor/motion', 'dist/motion-source', { recursive: true });
await writeFile('dist/catalog.json', JSON.stringify({ google, motion, lottie }));
await build({
  stdin: {
    contents: `${exports.join('\n')}
export { createElement } from "react";
export { createRoot } from "react-dom/client";
export const icons = {${motion.map((name, index) => `${JSON.stringify(name)}: Icon${index}`).join(',')}};`,
    resolveDir: process.cwd(),
  },
  alias: { '@/lib/utils': './vendor/utils.js' },
  outfile: 'dist/motion.js',
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  minify: true,
  legalComments: 'eof',
  define: { 'process.env.NODE_ENV': '"production"' },
});
await publishCatalog({ google, motion, lottie, codepoints });
console.log(`Built ${Object.values(google).reduce((total, names) => total + names.length, 0)} Google variants, ${motion.length} React icons and ${lottie.length} Lottie icons.`);
