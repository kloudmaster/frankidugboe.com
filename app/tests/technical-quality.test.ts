import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { publications } from '../src/data/academic';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('technical quality', () => {
  test('publishes scholarly metadata from the shared publication records', () => {
    const layout = read('src/layouts/BaseLayout.astro');
    expect(layout).toContain('"ScholarlyArticle"');
    expect(layout).toContain('publications.map');
    for (const publication of publications) {
      expect(publication.doi).toMatch(/^https:\/\/doi\.org\//);
      expect(publication.volume).toBeTruthy();
      expect(publication.issue).toBeTruthy();
    }
  });
  test('supports keyboard navigation without hiding content on script failure', () => {
    expect(read('src/layouts/BaseLayout.astro')).toContain('href="#main-content"');
    const css = read('src/styles/global.css');
    expect(css).toContain(':focus-visible');
    expect(css).not.toContain('.js .reveal');
    expect(css).toContain('prefers-reduced-motion');
  });
  test('matches the visible site name in the home link accessible label', () => {
    expect(read('src/components/SiteHeader.astro')).toContain('aria-label="Frank Idugboe home"');
  });
  test('keeps the error page out of indexing', () => {
    expect(read('src/pages/404.astro')).toContain('noindex');
    expect(read('astro.config.mjs')).toContain("trailingSlash: 'always'");
  });
  test('uses an honest contribution graph fallback', () => {
    const graph = read('src/components/GitHubSection.astro');
    expect(graph).toContain('Contribution graph unavailable');
    expect(graph).not.toContain('Array.from({ length: 84 }');
  });
  test('runs the built-site audit on every production build', () => {
    expect(JSON.parse(read('package.json')).scripts.build).toContain('check-built-site.mjs');
  });
});
