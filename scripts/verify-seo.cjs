#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
for (const [file, route] of [
  ['index.html', '/'],
  ['ai-calculator/index.html', '/ai-calculator/'],
  ['calculator.html', '/calculator'],
  ['max.html', '/max'],
  ['keyboard-shortcuts.html', '/keyboard-shortcuts'],
  ['pricing.html', '/pricing'],
  ['install.html', '/install'],
  ['privacy-policy.html', '/privacy-policy'],
]) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert.ok(html.includes(`rel="canonical" href="https://seventaskcalculator.in${route}"`), `${file}: missing canonical URL`);
  assert.ok(/<meta\s+name="description"\s+content="[^"]+"/i.test(html), `${file}: missing description`);
  assert.ok(/<title>[^<]+<\/title>/i.test(html), `${file}: missing title`);
  if (file !== 'calculator.html') assert.ok(/<h1[\s>]/i.test(html), `${file}: missing H1`);
}
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const origin = 'https://seventaskcalculator.in';
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const titles = new Set();
const descriptions = new Set();
assert.equal(new Set(urls).size, urls.length, 'sitemap URLs are unique');
assert.match(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), /^Sitemap: https:\/\/seventaskcalculator\.in\/sitemap\.xml$/m);
for (const address of urls) {
  const url = new URL(address);
  assert.equal(url.origin, origin);
  assert.ok(!url.search && !url.hash && !url.pathname.endsWith('.html'), address);
  const route = url.pathname.slice(1);
  const file = route.endsWith('/') || !route ? path.join(route, 'index.html') : route + '.html';
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1];
  assert.ok(title && !titles.has(title), file + ' has a missing or duplicate title');
  assert.ok(description && !descriptions.has(description), file + ' has a missing or duplicate description');
  titles.add(title);
  descriptions.add(description);
  assert.ok(html.includes('rel="canonical" href="' + address + '"'), file + ' canonical mismatch');
  assert.match(html, /<h1[\s>]/i, file + ' heading');
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, file + ' must be indexable');
  assert.match(html, /<meta property="og:image" content="https:\/\/seventaskcalculator\.in\//, file + ' sharing image');
  assert.match(html, /<meta name="twitter:card" content="/, file + ' sharing card');
  for (const [, script] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    for (const schema of [JSON.parse(script)].flat()) {
      assert.equal(schema['@context'], 'https://schema.org', file + ' schema context');
      assert.ok(schema['@type'], file + ' schema type');
    }
  }
}
const aiLanding = fs.readFileSync(path.join(root, 'ai-calculator', 'index.html'), 'utf8');
assert.ok(aiLanding.includes('href="/ai/"'), 'AI landing page must link to the interactive AI calculator');
assert.ok(fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('href="/ai-calculator/"'), 'homepage must link to the AI calculator landing page');
console.log('SEO metadata and structured data checked across ' + urls.length + ' sitemap pages');
