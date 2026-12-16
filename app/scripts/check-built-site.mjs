// Validate the generated static site without external packages or network calls.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';

const root = resolve('dist');
const origin = 'https://frankidugboe.com';
const failures = [];
const fail = (message) => failures.push(message);
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = resolve(dir, item.name);
    return item.isDirectory() ? walk(path) : [path];
  });
}
if (!existsSync(root)) throw new Error('Build output missing: run npm run build');
const files = walk(root);
const pages = files.filter((file) => file.endsWith('.html'));
const html = new Map(pages.map((file) => [file, readFileSync(file, 'utf8')]));
const routeFor = (file) => '/' + relative(root, file).split(sep).join('/').replace(/index\.html$/, '');
const decode = (value) => value.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"');
function localTarget(pathname) {
  const path = resolve(root, '.' + decodeURIComponent(pathname));
  if (path !== root && !path.startsWith(root + sep)) return null;
  for (const candidate of [path, resolve(path, 'index.html')]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}
const sitemapFiles = files.filter((file) => /sitemap.*\.xml$/.test(file));
const sitemapURLs = new Set(sitemapFiles.flatMap((file) => {
  const xml = readFileSync(file, 'utf8');
  return /<urlset\b/.test(xml) ? [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1])) : [];
}));
if (!sitemapURLs.size) fail('No sitemap URLs generated');
if (sitemapURLs.size !== pages.filter((file) => routeFor(file) !== '/404.html').length) fail('Sitemap must include exactly the indexable HTML routes');
for (const [file, source] of html) {
  const route = routeFor(file);
  const pageURL = new URL(route, origin);
  const is404 = route === '/404.html';
  const main = source.match(/<main\b[^>]*>/gi) ?? [];
  if (main.length !== 1 || !/id=["']main-content["']/.test(main[0])) fail(route + ': missing unique main landmark');
  if (!/href=["']#main-content["']/.test(source)) fail(route + ': missing skip link');
  if ((source.match(/<h1(?:\s|>)/gi) ?? []).length !== 1) fail(route + ': expected exactly one h1');
  if (!/<title>[^<]+<\/title>/i.test(source) || !/<meta\s+[^>]*name=["']description["']/i.test(source)) fail(route + ': missing SEO metadata');
  if (is404) {
    if (!/name=["']robots["'][^>]*content=["']noindex,\s*follow["']/i.test(source)) fail(route + ': missing noindex');
  } else {
    const canonical = source.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
    if (canonical !== pageURL.href) fail(route + ': canonical mismatch (' + canonical + ')');
    if (!sitemapURLs.has(pageURL.href)) fail(route + ': missing from sitemap');
  }
  for (const match of source.matchAll(/<(?:a|img|link|script|source)\b[^>]*\s(?:href|src)=["']([^"']+)["'][^>]*>/gi)) {
    const value = decode(match[1]);
    let url;
    try { url = new URL(value, pageURL); } catch { fail(route + ': malformed URL ' + value); continue; }
    if (url.origin !== origin || url.pathname.startsWith('/api/')) continue;
    const target = localTarget(url.pathname);
    if (!target) { fail(route + ': missing internal target ' + value); continue; }
    if (url.hash && html.has(target)) {
      const id = decodeURIComponent(url.hash.slice(1));
      const ids = [...html.get(target).matchAll(/\sid=["']([^"']+)["']/g)].map((m) => decode(m[1]));
      if (id && !ids.includes(id)) fail(route + ': missing fragment ' + value);
    }
  }
}
for (const url of sitemapURLs) {
  const parsed = new URL(url);
  if (parsed.origin !== origin || /^\/404(?:\.html|\/)?$/.test(parsed.pathname)) fail('Invalid sitemap entry ' + url);
  if (!localTarget(parsed.pathname)) fail('Missing sitemap target ' + url);
}
const home = html.get(resolve(root, 'index.html')) ?? '';
const portrait = [...home.matchAll(/<img\b[^>]*>/gi)].find((m) => /alt=["']Frank Osasere Idugboe["']/.test(m[0]))?.[0];
const portraitSrc = portrait?.match(/\ssrc=["']([^"']+)["']/)?.[1];
const portraitFile = portraitSrc && localTarget(new URL(portraitSrc, origin).pathname);
if (!portraitFile || !portraitFile.endsWith('.webp')) fail('Homepage portrait is not an optimised WebP');
else {
  const bytes = statSync(portraitFile).size;
  console.log('Homepage portrait: ' + bytes + ' bytes (budget: 200000)');
  if (bytes > 200000) fail('Homepage portrait exceeds 200 KB budget');
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Built-site checks passed: ' + pages.length + ' HTML pages, ' + sitemapURLs.size + ' sitemap entries');
}
