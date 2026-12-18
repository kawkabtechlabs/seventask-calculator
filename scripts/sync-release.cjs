#!/usr/bin/env node
// Web version labels follow release.json. Native downloads follow actual builds.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const version=JSON.parse(fs.readFileSync(path.join(root,'release.json'),'utf8')).versionName;
if(!/^\d+\.\d+\.\d+$/.test(version))throw new Error('Invalid web release version');
const check=process.argv.includes('--check');let changed=false;
function update(relative,transform){const file=path.join(root,relative);if(!fs.existsSync(file))return;const current=fs.readFileSync(file,'utf8'),next=transform(current);if(current===next)return;changed=true;console.log((check?'Out of sync: ':'Updated: ')+relative);if(!check)fs.writeFileSync(file,next)}
const webCalculatorFiles = [
  'calculator-core.js',
  'ai/calculator-core.js',
  'ai/workspaces/calculator-core.js',
  'SevenTask-Calculator-Last-Final-Design-Preview.html',
];
for (const file of webCalculatorFiles) {
  update(file, text => text.replace(/(class="version-number">)[^<]+/g, '$1' + version));
}
for (const file of ['index.html', 'SevenTask-Calculator-Last-Final-Design-Preview.html']) {
  update(file, text => text.replace(/(<span class="version-mark"><span>TOUHID<\/span><b>)[^<]+/, '$1' + version));
}
update('calculator.html',text=>text.replace(/(<span class="web-page-footer-right">[\s\S]*?<span class="version-mark"><span>TOUHID<\/span><b>)[^<]+/,'$1'+version));
for(const file of ['index.html','calculator.html','ai/index.html','max.html'])update(file,text=>text.replace(/data-web-version="[^"]+"/g,'data-web-version="'+version+'"'));
update('ai/assistant-demo.js',text=>text.replace(/document\.documentElement\.dataset\.webVersion\|\|'[0-9.]+'/,"document.documentElement.dataset.webVersion||'"+version+"'"));
update('ai/index.html',text=>text.replace(/(<span class="version-mark"><span>TOUHID<\/span><b>)[^<]+/,'$1'+version));
const policyDate=new Date().toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'long',year:'numeric'});
for (const file of ['privacy-policy.html', 'terms-of-use.html', 'ai/workspaces/privacy-policy.html']) update(file, text => {
  const synced = text.replace(/Web release [0-9.]+/g, 'Web release ' + version);
  if (synced === text || file.startsWith('ai/')) return synced;
  return synced.replace(/(Updated: )\d{1,2} [A-Za-z]+ \d{4}/g, '$1' + policyDate);
});
for(const file of ['sw.js','sw-v103.js'])update(file,text=>text.replace(/const CACHE = "[^"]+"/,'const CACHE = "seventask-calculator-shell-'+version+'"'));
if(check&&changed)process.exitCode=1;
