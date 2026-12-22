// Builds one self-contained page. Run: node build.mjs
//   dist/index.html    the page for /tools/clear-profile/ (strict content security policy, fonts inside)
//   dist/preview.html  the same page for a private preview (no policy tag, downloads through the preview's own save window)
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const here = new URL('.', import.meta.url);
const f = p => read(new URL(p, here), 'utf8');
const b64 = p => read(new URL('fonts/' + p, here)).toString('base64');
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (name, file, weight, range) => `@font-face{font-family:"${name}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64(file)}) format("woff2");unicode-range:${range}}`;
const fonts = [
  face('Bricolage Grotesque', 'bricolage-grotesque-latin-800-normal.woff2', '600 800', LATIN),
  ...[400, 600].flatMap(w => [face('IBM Plex Sans', `ibm-plex-sans-latin-${w}-normal.woff2`, w === 600 ? '600 800' : w, LATIN), face('IBM Plex Sans', `ibm-plex-sans-cyrillic-${w}-normal.woff2`, w === 600 ? '600 800' : w, CYR)]),
  face('IBM Plex Mono', 'ibm-plex-mono-latin-400-normal.woff2', 400, LATIN), face('IBM Plex Mono', 'ibm-plex-mono-cyrillic-400-normal.woff2', 400, CYR)
].join('\n');
const style = fonts + '\n' + f('src/style.css');
const scripts = ['engine.js', 'starters.js', 'example.js', 'addons.js', 'words.js', 'app.js'].map(n => f('src/' + n));
const sha = s => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const tag = s => { if (/<\/script/i.test(s)) throw new Error('closing script tag inside a script'); return `<script>${s}</script>`; };
const page = (csp, site, list) => {
  const put = { '<!--CSP-->': csp, '<!--SITE-->': site, '/*STYLE*/': style, '<!--SCRIPTS-->': list.map(tag).join('\n') };
  return f('src/index.html').replace(/<!--(?:CSP|SITE|SCRIPTS)-->|\/\*STYLE\*\//g, k => put[k]);
};
const policy = `default-src 'none'; script-src ${scripts.map(sha).join(' ')}; style-src ${sha(style)}; img-src data:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'`;
const icon = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%231F4E79'/%3E%3Ctext x='32' y='43' font-family='Arial' font-size='30' font-weight='700' text-anchor='middle' fill='white'%3E42%3C/text%3E%3C/svg%3E">`;
const at = d => `https://answer42.co.${d}/tools/clear-profile/`, share = 'https://answer42.co.nz/images/clear-profile-share.jpg', ogTitle = 'Clear Profile: one profile for every AI you use', ogText = 'Say what you do, answer a few questions, and get ready-made instruction files for Claude, ChatGPT, Codex and Gemini. Free, no account, nothing leaves your browser.';
const site = `${icon}
<link rel="canonical" href="${at('nz')}">
<link rel="alternate" hreflang="en-NZ" href="${at('nz')}">
<link rel="alternate" hreflang="en-ZA" href="${at('za')}">
<link rel="alternate" hreflang="x-default" href="${at('nz')}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Answer 42">
<meta property="og:title" content="${ogTitle}">
<meta property="og:description" content="${ogText}">
<meta property="og:url" content="${at('nz')}">
<meta property="og:image" content="${share}">
<meta property="og:image:alt" content="Clear Profile: the start page beside a finished CLAUDE.md with its score">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${share}">
<meta name="twitter:title" content="${ogTitle}">
<meta name="twitter:description" content="${ogText}">`;
mkdirSync(new URL('dist/', here), { recursive: true });
write(new URL('dist/index.html', here), page(`<meta http-equiv="Content-Security-Policy" content="${policy}">`, site, scripts));
const search = '<meta name="claude:search" content="Clear Profile, a questionnaire tool in English and Bulgarian. A person chooses a type of work, answers about 15 questions, or opens an existing file, and gets CLAUDE.md, AGENTS.md, GEMINI.md, ChatGPT and Claude instructions with a quality score, a list of problems and a compare view. An AI profile or custom instructions builder in blue and white.">';
const shim = f('src/preview.js');
let preview = page('', icon, [...scripts.slice(0, -1), shim, scripts.at(-1), 'window.ClearProfilePreview();']).replace(/<title>.*<\/title>/, '<title>Clear Profile</title>\n' + search);
preview = preview.replace(/href="\/([^"]*)"/g, 'href="https://answer42.co.nz/$1"');
write(new URL('dist/preview.html', here), preview);
console.log('built', policy.length, 'policy characters');
