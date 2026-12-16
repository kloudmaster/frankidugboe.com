# December 2026 npm security remediation

Baseline: 25 npm audit findings (1 critical, 6 high, 18 moderate). A read-only CI job generated a candidate using `npm audit fix --package-lock-only --ignore-scripts --no-fund`, without --force, and verified that package.json remained unchanged. The generated lockfile Git blob is d4b362dddfc5386ce98f5f251402d5b6245f3266. Candidate generation and clean install, Astro check, lint, tests, and build passed in [run 49760438375](https://github.com/kloudmaster/frankidugboe.com/actions/runs/49760438375).

## Remaining findings

The candidate audit reports 4 moderate, zero high, zero critical. The remaining four package entries share one dependency chain: Astro -> SVGO -> css-select/css-what. Advisory IDs: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff. The resolver proposes a forced downgrade to Astro 5.15.9, outside the existing Astro 7 requirement. Do not apply this breaking change automatically. A compatible upstream resolution or separately tested migration is required to reach zero reported findings.

This portfolio builds static HTML and uses an existing repository-controlled image; the vulnerable selector processing is principally a build-time concern. This does not establish absence of exploitable paths in all environments. Do not introduce untrusted SVG or CSS inputs into the build. Recheck advisories regularly. The contact function and GitHub Actions tooling are distinct audit surfaces.

## Review

Inspect the complete dependency-lock diff, verify the committed candidate with npm ci, frontend CI, Lighthouse and a fresh npm audit. Do not treat diagnostic audit success as zero vulnerabilities. The remaining moderate findings require explicit risk review before release under a zero-finding policy.
