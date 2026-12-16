# December 2026 npm security remediation

Baseline: 25 npm audit findings (1 critical, 6 high, 18 moderate). A read-only CI job generated compatible updates using `npm audit fix --package-lock-only --ignore-scripts --no-fund`, without --force. Candidate generation, clean install, Astro check, lint, tests and build passed in [run 49760438375](https://github.com/kloudmaster/frankidugboe.com/actions/runs/49760438375). Four moderate findings remained through Astro -> SVGO -> css-select/css-what. No Astro downgrade was applied.

## Scoped selector dependency remediation

The scoped SVGO overrides retain Astro 7.5.2 and SVGO 4.1.0, and resolve css-select 7.0.0, css-what 8.1.0 and domutils 4.1.0. The approach is based on [upstream SVGO PR #2357](https://github.com/svg/svgo/pull/2357), which was not merged at the time of this assessment. Advisory IDs: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff. The override deliberately crosses existing transitive dependency ranges and is scoped to SVGO. Reassess and remove it when an official compatible upstream fix is available.

The first regression run exposed an existing unescaped ampersand in the Open Graph SVG label, corrected in commit 02acb7d. The corrected candidate in [run 49761958522](https://github.com/kloudmaster/frankidugboe.com/actions/runs/49761958522) reported zero npm vulnerabilities, passed clean installation and SVG selector processing (including all three public SVG assets), Astro check, lint, all test files, and the static build (17 HTML pages, 16 sitemap entries). The exact generated Git blob hashes were verified before committing: package.json 116abbab9353ae11ce14b5762d3032ef0163cb10 and package-lock.json aa4b2042869e3b10086f990fe4affa24d345aac5.

## Release verification

Repeat npm ci, CI, npm audit and Lighthouse on the committed final tree. Zero reported npm advisories is a point-in-time result for the audited app dependency tree, not proof of absolute security. Contact function and CI tooling are separate audit surfaces. Do not introduce untrusted SVG/CSS into the build. No production infrastructure changes are required.
