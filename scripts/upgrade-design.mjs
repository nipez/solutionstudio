/**
 * Ensure shared Inter fonts + design CSS links across pages.
 * Usage: node scripts/upgrade-design.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FONT_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">`;

const pages = [
  'index.html',
  'privacy/index.html',
  'ai/index.html',
  'nonprofitai/index.html',
  'serviceai/index.html',
  'serviceai/garage-door/index.html',
];

for (const file of pages) {
  const fp = path.join(root, file);
  let html = fs.readFileSync(fp, 'utf8');
  // Replace any Google font stylesheet block with Inter
  html = html.replace(
    /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com"[^>]*>\s*<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=[^"]+" rel="stylesheet">/g,
    FONT_LINK
  );
  // Strip leftover Syne/DM references in CSS vars if present
  html = html.replace(/'Syne'/g, "'Inter Tight'");
  html = html.replace(/'DM Sans'/g, "'Inter'");
  html = html.replace(/'DM Mono'/g, "'Inter'");
  html = html.replace(/var\(--font-mono\)/g, 'var(--font-body)');
  fs.writeFileSync(fp, html);
  console.log('fonts checked', file);
}
