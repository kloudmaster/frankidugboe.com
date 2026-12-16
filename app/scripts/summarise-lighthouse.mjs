import { readdirSync, readFileSync } from 'node:fs';
const folder = 'lighthouse-reports';
const reports = readdirSync(folder).filter((name) => name.endsWith('.json')).sort();
if (reports.length !== 4) throw new Error('Expected four Lighthouse reports');
const keys = ['performance', 'accessibility', 'best-practices', 'seo'];
console.log('## Lighthouse lab baseline');
console.log('Scores are measured against the local production build. No score threshold is enforced until a baseline has been reviewed.');
console.log('| Report | Performance | Accessibility | Best practices | SEO | LCP (ms) | CLS |');
console.log('|---|---:|---:|---:|---:|---:|---:|');
for (const name of reports) {
  const report = JSON.parse(readFileSync(folder + '/' + name, 'utf8'));
  if (report.runtimeError) throw new Error(name + ': ' + report.runtimeError.message);
  const scores = keys.map((key) => {
    const score = report.categories?.[key]?.score;
    if (typeof score !== 'number' || !Number.isFinite(score)) throw new Error(name + ': missing ' + key + ' score');
    return Math.round(score * 100);
  });
  const lcp = report.audits?.['largest-contentful-paint']?.numericValue;
  const cls = report.audits?.['cumulative-layout-shift']?.numericValue;
  console.log('| ' + name + ' | ' + scores.join(' | ') + ' | ' + (typeof lcp === 'number' ? Math.round(lcp) : 'N/A') + ' | ' + (typeof cls === 'number' ? cls.toFixed(3) : 'N/A') + ' |');
}
console.log('\nThese are lab measurements, not field Core Web Vitals or WCAG certification.');
