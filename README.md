# SevenTask Calculator

SevenTask Calculator is a static website and installable web app published on Cloudflare Pages. The calculator is implemented as a custom element in `calculator-core.js`; `calculator.html` hosts the full calculator and `index.html` is the public homepage.

## Calculator guides

The 136 calculator definitions are maintained in `calculator-core.js` and `server/calculator-tools-data.mjs`. Guide content and page generation live in `scripts/calculator-guide-content.mjs` and `scripts/build-calculator-guides.mjs`. Generate the guide directory and update its sitemap entries with:

```sh
node scripts/build-calculator-guides.mjs
```

Each guide has its own route under `/calculators/`, explanatory content, a working calculator deep link, a formula, examples, FAQs and related calculators.

## Checks

```sh
node audit-calculators.cjs
node scripts/verify-seo.cjs
node scripts/smoke-web.cjs
node scripts/verify-service-worker.cjs
node scripts/sync-release.cjs --check
```

`audit-calculators.cjs` checks the catalog calculations and unit conversions. The scripts in `scripts/` check route metadata, website regressions, service-worker updates and release labels.

## Releases

`release.json` records the current web release and the latest Android version code recorded by this repository. The web app and Android APK are separate release artifacts; do not infer the APK version from the web version. `node scripts/sync-release.cjs` updates website release labels and service-worker cache names from `release.json`; it does not build or modify Android packages.

Cloudflare Pages publishes the repository root. Native APK/AAB builds and desktop installers are maintained and released through their respective app build workflows. Do not publish native download metadata until the matching package has been built and verified.
