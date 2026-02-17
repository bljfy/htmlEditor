/* eslint-env node */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const distDir = resolve(root, 'dist');
const indexPath = resolve(distDir, 'index.html');

const html = readFileSync(indexPath, 'utf8');

const cssMatch = html.match(/<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/i);
const jsMatch = html.match(/<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/i);

if (!cssMatch || !jsMatch) {
  throw new Error('Unable to find CSS/JS asset references in dist/index.html');
}

const cssAssetPath = resolve(distDir, cssMatch[1].replace(/^\//, ''));
const jsAssetPath = resolve(distDir, jsMatch[1].replace(/^\//, ''));

const cssContent = readFileSync(cssAssetPath, 'utf8');
const jsContent = readFileSync(jsAssetPath, 'utf8');

let singleHtml = html;
singleHtml = singleHtml.replace(cssMatch[0], `<style>\n${cssContent}\n</style>`);
singleHtml = singleHtml.replace(jsMatch[0], `<script type="module">\n${jsContent}\n</script>`);

const outputPath = resolve(distDir, 'index.single.html');
writeFileSync(outputPath, singleHtml, 'utf8');

console.log(`Generated single-page build: ${outputPath}`);
