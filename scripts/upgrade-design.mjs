/**
 * Surgical design-system upgrades across all public pages.
 * Safe to re-run. Does not rewrite page content structure wholesale.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const FONT_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Syne:wght@600;700;800&display=swap" rel="stylesheet">`;

const DESIGN_CSS_REL = {
  'index.html': 'assets/site-design.css',
  'privacy/index.html': '/assets/site-design.css',
  'ai/index.html': '/assets/site-design.css',
  'nonprofitai/index.html': '/assets/site-design.css',
  'serviceai/index.html': '/assets/site-design.css',
  'serviceai/garage-door/index.html': '/assets/site-design.css',
};

const STUDIO_ROOT_VARS = `:root{
  --white:#FFFFFF;
  --paper:#F2F3F0;
  --gray:#E4E6E1;
  --ink:#0C0F14;
  --body-c:#3A3F48;
  --muted:#5C626C;
  --faint:#8A909A;
  --line:#D7DAD4;
  --line-dark:rgba(255,255,255,.12);
  --teal:#0E7A84;
  --teal-bright:#2BB8C4;
  --teal-dim:rgba(14,122,132,.1);
  --amber:#B45309;
  --header-h:76px;
  --r:6px;
  --font-display:'Syne',system-ui,sans-serif;
  --font-body:'DM Sans',system-ui,sans-serif;
}`;

const AI_ROOT_VARS = `:root {
    --bg: #F2F3F0;
    --bg-warm: #E6E8E3;
    --bg-cool: #E9EEF0;
    --bg-deep: #0C0F14;
    --ink: #0C0F14;
    --ink-soft: #3A3F48;
    --gray: #5C626C;
    --gray-light: #8A909A;
    --cyan: #2BB8C4;
    --cyan-deep: #0E7A84;
    --cyan-soft: rgba(14,122,132,.12);
    --amber: #B45309;
    --rule: rgba(12, 15, 20, 0.12);
    --font-display: 'Syne', system-ui, sans-serif;
    --font-body: 'DM Sans', system-ui, sans-serif;
    --font-mono: 'DM Mono', ui-monospace, monospace;
  }`;

function ensureFontsAndDesign(html, file) {
  // Remove broken stub font style blocks (serviceai family) and old font links
  html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com"[^>]*>\s*<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=[^"]+" rel="stylesheet">/g, '<!--FONTS-->');
  html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com"[^>]*>\s*<style>\/\* cyrillic-ext \*\/[\s\S]*?<\/style>/g, '<!--FONTS-->');
  // Geist-only link
  html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com"[^>]*>\s*<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=Geist[^"]*" rel="stylesheet">/g, '<!--FONTS-->');

  if (!html.includes('family=Syne')) {
    if (html.includes('<!--FONTS-->')) {
      html = html.replace('<!--FONTS-->', FONT_LINK);
    } else if (html.includes('site-chrome.css')) {
      html = html.replace(/(<link rel="stylesheet" href="[^"]*site-chrome\.css">)/, `${FONT_LINK}\n$1`);
    } else if (html.includes('</title>')) {
      html = html.replace('</title>', `</title>\n${FONT_LINK}`);
    }
  }

  const designHref = DESIGN_CSS_REL[file];
  if (designHref && !html.includes('site-design.css')) {
    if (html.includes('site-chrome.css')) {
      html = html.replace(
        /(<link rel="stylesheet" href="[^"]*site-chrome\.css">)/,
        `$1\n<link rel="stylesheet" href="${designHref}">`
      );
    } else {
      // ai/nonprofit load chrome later; inject after fonts
      html = html.replace(FONT_LINK, `${FONT_LINK}\n<link rel="stylesheet" href="${designHref}">`);
    }
  }
  return html;
}

function patchStudioTokens(html) {
  html = html.replace(/:root\{[\s\S]*?--r:\d+px;\n\}/, STUDIO_ROOT_VARS);
  // font-family declarations
  html = html.replace(/font-family:'Inter',system-ui,sans-serif/g, "font-family:var(--font-body)");
  html = html.replace(/font-family:'Inter Tight','Inter',sans-serif/g, "font-family:var(--font-display)");
  html = html.replace(/font-family:'Inter Tight',sans-serif/g, "font-family:var(--font-display)");
  html = html.replace(/font-family:'Inter Tight',system-ui,sans-serif/g, "font-family:var(--font-display)");
  return html;
}

function patchAiTokens(html) {
  html = html.replace(/:root \{[\s\S]*?--rule: [^;]+;\n  \}/, AI_ROOT_VARS);
  html = html.replace(/font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;/g, "font-family: var(--font-body);");
  html = html.replace(/font-family: 'Geist', sans-serif;/g, "font-family: var(--font-display);");
  html = html.replace(/font-family: 'Geist Mono', monospace;/g, "font-family: var(--font-mono);");
  // Reduce noise overlay
  html = html.replace(/opacity: 0\.18;/g, 'opacity: 0.08;');
  // Soften pill-heavy CTAs toward studio radius
  html = html.replace(/border-radius:\s*100px;/g, 'border-radius: 6px;');
  html = html.replace(/border-radius:\s*999px;/g, 'border-radius: 6px;');
  html = html.replace(/border-radius:\s*50px;/g, 'border-radius: 6px;');
  return html;
}

function addSkipLink(html) {
  if (html.includes('class="skip-link"')) return html;
  return html.replace(/<body([^>]*)>/, `<body$1>\n<a class="skip-link" href="#main">Skip to content</a>`);
}

function ensureMain(html) {
  // Wrap first major content after SITE_NAV_END if no <main>
  if (html.includes('<main')) return html;
  if (html.includes('<!-- SITE_NAV_END -->')) {
    html = html.replace('<!-- SITE_NAV_END -->', '<!-- SITE_NAV_END -->\n<main id="main">');
    // close before footer if present
    if (html.includes('<footer')) {
      html = html.replace(/<footer/, '</main>\n<footer');
    } else {
      html = html.replace('</body>', '</main>\n</body>');
    }
  }
  return html;
}

function fixMojibake(html) {
  return html
    .replace(/âœ“/g, '✓')
    .replace(/â€”/g, '—')
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"')
    .replace(/Ã—/g, '×');
}

function optimizeMediaRefs(html, file) {
  // Prefer optimized JPEG/WebP with picture where simple img tags exist
  html = html.replace(
    /src="\/assets\/serviceai-collage\.png"/g,
    'src="/assets/serviceai-collage.jpg"'
  );
  html = html.replace(
    /src="\/assets\/garage-door-hero\.png"/g,
    'src="/assets/garage-door-hero.jpg"'
  );
  html = html.replace(
    /content="https:\/\/solutionstud\.io\/assets\/og-serviceai\.png"/g,
    'content="https://solutionstud.io/assets/og-serviceai.jpg"'
  );
  // Homepage hero: use CSS that prefers webp via JS later; keep jpg path
  return html;
}

function stripDeadHdrCss(html) {
  // Remove unused .hdr / .mnav blocks that remain after chrome migration (home/serviceai)
  // Conservative: only remove if site-hdr is present and .hdr{ appears as dead styles
  if (!html.includes('site-hdr') || !html.includes('.hdr{')) return html;
  // Don't strip if page still uses class="hdr"
  if (/class="hdr[\s"]/.test(html)) return html;
  html = html.replace(/\/\* ============ HEADER ============ \*\/[\s\S]*?(?=\/\* ============ HERO)/, '/* header moved to site-chrome.css */\n');
  html = html.replace(/\/\* header \*\/\n\.hdr\{[\s\S]*?(?=\/\* hero|\.hero\{)/, '/* header moved to site-chrome.css */\n');
  return html;
}

const pages = [
  { file: 'index.html', family: 'studio' },
  { file: 'privacy/index.html', family: 'studio' },
  { file: 'serviceai/index.html', family: 'studio' },
  { file: 'serviceai/garage-door/index.html', family: 'studio' },
  { file: 'ai/index.html', family: 'ai' },
  { file: 'nonprofitai/index.html', family: 'ai' },
];

for (const page of pages) {
  const fp = path.join(root, page.file);
  let html = fs.readFileSync(fp, 'utf8');
  html = ensureFontsAndDesign(html, page.file);
  if (page.family === 'studio') html = patchStudioTokens(html);
  if (page.family === 'ai') html = patchAiTokens(html);
  html = addSkipLink(html);
  html = ensureMain(html);
  html = fixMojibake(html);
  html = optimizeMediaRefs(html, page.file);
  html = stripDeadHdrCss(html);
  // Logo alt text if empty
  html = html.replace(/src="([^"]*logo\.png)" alt=""/g, 'src="$1" alt="Solution Studio"');
  fs.writeFileSync(fp, html);
  console.log('upgraded', page.file);
}
