import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const homepage = readFileSync(
  resolve(process.cwd(), 'src/pages/index.astro'),
  'utf8',
);

const footer = readFileSync(
  resolve(process.cwd(), 'src/components/SiteFooter.astro'),
  'utf8',
);

const githubSection = readFileSync(
  resolve(process.cwd(), 'src/components/GitHubSection.astro'),
  'utf8',
);

describe('homepage hero', () => {
  test('links to the CV selection page', () => {
    expect(homepage).toContain('href="/cv/"');
  });

  test('offers three existing PDF downloads on the CV selection page', () => {
    const selection = readFileSync(resolve(process.cwd(), 'src/pages/cv/index.astro'), 'utf8');
    const filenames = [
      'frank-idugboe-devops-cv.pdf',
      'frank-idugboe-academic-cv.pdf',
      'frank-osasere-idugboe-resume.pdf',
    ];
    for (const filename of filenames) {
      expect(selection).toContain('/cv/' + filename);
      const pdf = readFileSync(resolve(process.cwd(), 'public/cv', filename));
      expect(pdf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    }
    expect(selection).toContain('download');
  });

  test('shows the profile photo', () => {
    expect(homepage).toContain('../assets/frank-idugboe.png');
    expect(homepage).toContain('format="webp"');
    expect(homepage).toMatch(/alt="Frank Osasere Idugboe"/);
  });

  test('includes the GitHub section', () => {
    expect(homepage).toContain('GitHubSection');
  });
});

describe('GitHub section', () => {
  test('links to the GitHub profile', () => {
    expect(githubSection).toContain('https://github.com/kloudmaster');
  });

  test('embeds the self-hosted contribution graph with a fallback', () => {
    expect(githubSection).toContain('/images/github-contributions.svg');
    expect(githubSection).toContain('gh-fallback');
  });
});

describe('site footer', () => {
  test('links to GitHub, LinkedIn and the contact page', () => {
    expect(footer).toContain('https://github.com/kloudmaster');
    expect(footer).toContain('https://www.linkedin.com/in/kloudmaster/');
    expect(footer).toContain('/contact');
  });

  test('does not expose a public email address', () => {
    expect(footer).not.toMatch(/mailto:/i);
  });
});
