const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const release = JSON.parse(read('release.json'));
const core = read('calculator-core.js');

for (const file of ['index.html', 'calculator.html', 'max.html', 'keyboard-shortcuts.html', 'pricing.html']) {
  const html = read(file);
  for (const [, attributes, content] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=|\btype\s*=\s*["']application\/ld\+json/i.test(attributes)) continue;
    new vm.Script(content, { filename: file });
  }
  for (const [, url] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    if (!url.endsWith('.html')) continue;
    assert.ok(fs.existsSync(path.join(root, url.replace(/^\//, ''))), `${file}: missing link ${url}`);
  }
}

assert.ok(read('index.html').includes('href="/privacy-policy">Privacy Policy'));
assert.ok(read('calculators/index.html').includes('href="/keyboard-shortcuts">Keyboard shortcuts'));
assert.ok(read('index.html').includes('href="/calculators/">All Calculators'));
assert.ok(read('calculators/index.html').includes('href="/calculators/">All Calculators'));
assert.ok(read('calculators/index.html').includes('href="/privacy-policy">Privacy Policy'));
assert.ok(!read('calculators/index.html').includes('<nav> class='), 'calculator directory navigation markup is valid');
const guideIds = fs.readdirSync(path.join(root, 'calculators')).filter(file => file.endsWith('-calculator.html'));
assert.equal(guideIds.length, 136, 'all calculator guides are generated');
for (const file of guideIds) {
  const guide = read(`calculators/${file}`);
  const id = file.replace(/-calculator\.html$/, '');
  assert.ok(guide.includes(`feature=${encodeURIComponent(id)}`), `${file}: calculator iframe targets its calculator`);
  assert.ok(guide.includes('href="/privacy-policy">Privacy Policy'), `${file}: privacy policy is accessible`);
  assert.ok(!guide.includes('<nav> class='), `${file}: navigation markup is valid`);
}
const routeFeatureAt = core.indexOf('if(routeFeature)this.feature=routeFeature;');
const stateRestoreAt = core.indexOf('this.loadState();', core.indexOf('connectedCallback(){'));
const blankInputsAt = core.indexOf('this.blankFormInputs();', stateRestoreAt);
assert.ok(stateRestoreAt >= 0 && routeFeatureAt > stateRestoreAt && blankInputsAt > routeFeatureAt,
  'valid guide feature is restored after saved preferences and before its input form initializes');
assert.ok(!core.includes('new Function('), 'calculator expressions use the restricted parser, not dynamic code generation');
const mathMethods = [
  core.slice(core.indexOf('    sanitize(raw){'), core.indexOf('    mathCtx(){')),
  core.slice(core.indexOf('    mathCtx(){'), core.indexOf('    evalExpr(raw){')),
  core.slice(core.indexOf('    evalExpr(raw){'), core.indexOf('    evaluate(){')),
].join(',');
assert.ok(mathMethods[0] && mathMethods[1] && mathMethods[2], 'safe expression parser methods exist');
const expressionParser = vm.runInNewContext(`({${mathMethods}})`);
expressionParser.mode = 'deg';
for (const [expression, expected] of [
  ['7*8', 56], ['18%*2500', 450], ['2^3^2', 512], ['1e3+2', 1002],
  ['sqrt(81)', 9], ['pow(2,3)', 8], ['sin(30)', .5], ['fact(5)', 120],
  ['2*e', 2*Math.E], ['-2^2', -4], ['(-2)^2', 4], ['2^-2', .25],
]) assert.ok(Math.abs(expressionParser.evalExpr(expression)-expected)<1e-10, `${expression}: expression result`);
assert.throws(() => expressionParser.evalExpr('1+window.alert(1)'), 'unsafe identifiers are rejected');
assert.throws(() => expressionParser.evalExpr('2**'), 'incomplete expressions are rejected');
assert.match(read('index.html'), /href="pricing\.html"/);
assert.match(read('calculator.html'), /href="\/ai\/workspaces\/max\.html"/);
assert.match(read('max.html'), /href="\/calculator\?launch=bubble"/);
assert.match(read('calculator-core.js'), new RegExp(`class="version-number">${release.versionName.replaceAll('.', '\\.')}<`));
assert.match(read('calculator.html'), new RegExp(`TOUHID<\\/span><b>${release.versionName.replaceAll('.', '\\.')}<`));
assert.match(read('sw.js'), new RegExp(`shell-${release.versionName.replaceAll('.', '\\.')}`));

// Exercise the copy action in both floating and regular website modes. A
// floating calculator used to leave the button visible but return early.
const duplicateSource = core.slice(core.indexOf('    duplicate(){'), core.indexOf('    setPreviewTheme('));
assert.ok(duplicateSource.startsWith('    duplicate(){'), 'copy action exists');
for (const popupMode of [false, true]) {
  const created = [];
  const storage = new Map();
  const context = {
    window: { innerWidth: 1280, innerHeight: 800 },
    location: { search: '' },
    URLSearchParams,
    Math,
    document: {
      querySelectorAll: () => [{ shadowRoot: { querySelector: () => ({}) } }],
      createElement: () => ({
        id: '', feature: '', attributes: [],
        setAttribute(name) { this.attributes.push(name); },
        open() { this.opened = true; },
        saveState() { this.saved = true; },
        $win: { style: { setProperty(name, value) { this[name] = value; } } },
      }),
      body: { appendChild(element) { created.push(element); } },
    },
    localStorage: {
      getItem(key) { return storage.get(key) ?? null; },
      setItem(key, value) { storage.set(key, value); },
    },
  };
  const { duplicate } = vm.runInNewContext(`({${duplicateSource}})`, context);
  duplicate.call({
    popupMode, nativeAppMode: false, feature: 'scientific',
    $win: { getBoundingClientRect: () => ({ left: 440, top: 80, width: 600, height: 650 }) },
  });
  assert.equal(created.length, 1, `copy creates a calculator when popupMode=${popupMode}`);
  assert.equal(created[0].opened, true);
  assert.equal(created[0].feature, 'scientific');
  assert.equal(created[0].saved, true);
  assert.equal(created[0].$win.style['--tai7-w'], popupMode ? '400px' : '600px');
}
console.log(`Web smoke checks passed for ${release.versionName}`);
