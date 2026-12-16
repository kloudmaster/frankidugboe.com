# Technical quality and SEO

The build validates local links and fragments, generated canonicals, sitemap coverage, page landmarks, error-page indexing and the optimised homepage portrait. Run `cd app && npm ci && npm run build`. The checker targets generated HTML and does not replace browser accessibility testing or real-user monitoring.

## Production checks (after approved deployment)

- Verify HTTP to HTTPS and www to apex redirects (including paths and query strings).
- Check representative routes, both PDF downloads, robots.txt, sitemap-index.xml and an intentionally missing route.
- Check HSTS and the other security response headers, and validate certificate status.
- Validate the two ScholarlyArticle objects in the research page with Schema.org Validator; these describe published journal articles, not a guarantee of search rich results.
- Submit https://frankidugboe.com/sitemap-index.xml in the verified Google Search Console property and inspect the homepage, research and CV pages. Search Console requires property-owner access.
- Test keyboard-only navigation (skip link, mobile menu, visible focus, contact form), reduced motion, zoom and screen-reader landmarks. Automated checks are not a WCAG conformance certification.
- Measure mobile and desktop Lighthouse in an incognito Chrome window or use PageSpeed Insights. Record performance, accessibility, best practices, SEO, lab LCP and CLS; distinguish lab results from field Core Web Vitals. Do not claim field INP without CrUX or RUM data.
- The existing production smoke test validates HTTP 200, HSTS and the contact API's HTTP 422 response to invalid data without sending an email.

## Performance budget

The displayed homepage portrait is generated as a 576px WebP from the existing original image, with a 200 KB build-time size limit. The original PNG remains available for social previews. The contribution graph has explicit dimensions and a truthful fallback. Content remains visible without JavaScript.

The apex domain is canonical and trailing-slash URLs are used for generated metadata. CloudFront currently serves both slash variants via its existing viewer-request rewrite; enforcing a redirect for slash variants is a separate infrastructure decision.
