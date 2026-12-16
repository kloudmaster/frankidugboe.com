import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('recruitment portfolio', () => {
  const homepage = read('src/pages/index.astro');
  const projects = read('src/pages/projects/index.astro');
  const articles = read('src/pages/articles.astro');
  const experience = read('src/pages/experience.astro');
  for (const slug of ['rancher-ebs-recovery', 'eks-security-forensics']) {
    test(`links the ${slug} published case study across the portfolio`, () => {
      for (const source of [homepage, projects, articles, experience]) {
        expect(source).toContain('/projects/' + slug);
      }
      const detail = read('src/pages/projects/' + slug + '.astro');
      expect(detail).toContain('BaseLayout');
      expect(detail).toContain('Investigation');
      expect(detail).toContain('Lessons and safeguards');
      expect(detail).toContain('https://dev.to/aws-builders/');
    });
  }
  test('provides recruitment and academic contact routes', () => {
    expect(homepage).toContain('/cv/frank-idugboe-devops-cv.pdf');
    expect(homepage).toContain('href="/contact"');
    expect(read('src/pages/contact.astro')).toContain('doctoral research');
  });
  test('keeps the consultancy in a separate About section', () => {
    expect(read('src/pages/about.astro')).toContain('https://brasilgatewayconsulting.com/');
    expect(experience).not.toContain('Brasil Gateway Consulting');
  });
});
