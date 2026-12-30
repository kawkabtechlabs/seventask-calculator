import fs from 'node:fs/promises';
import path from 'node:path';
import tools from '../server/calculator-tools-data.mjs';
import {categoryFor,contentFor,categorySets} from './calculator-guide-content.mjs';

const root=path.resolve(import.meta.dirname,'..');
const outDir=path.join(root,'calculators');
const today=new Date().toISOString().slice(0,10);
const origin = "https://seventaskcalculator.in";
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const adsenseLoader='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2813763603101357" crossorigin="anonymous"></script>';
const urlFor=id=>`/calculators/${id}-calculator`;
const calculatorUrl=id=>`/calculator?mobile-preview=1&feature=${encodeURIComponent(id)}`;
const badgeName={finance:'Money & finance',health:'Health & wellness',dates:'Date & time',business:'Business & work',science:'Science & engineering',math:'Math & geometry',travel:'Travel & movement',general:'Everyday calculator'};

const groups=new Map();
for(const tool of tools){const group=categoryFor(tool.id);if(!groups.has(group))groups.set(group,[]);groups.get(group).push(tool)}

const searchAliases = {
  emi: 'monthly loan payment equated monthly instalment installment',
  gst: 'goods services tax inclusive exclusive cgst sgst igst',
  sip: 'systematic investment plan mutual fund monthly',
  bmi: 'body mass index weight height',
  bmr: 'basal metabolic rate resting energy',
  age: 'date of birth birthday years months days',
  percentage: 'percent fraction portion discount',
  unitconverter: 'unit conversion convert length temperature weight metres',
  incometax: 'income tax estimate India old new regime',
};
const orderedGroups = Object.keys(badgeName).filter(group => groups.has(group));
const groupSections = orderedGroups.map(group => {
  const cards = groups.get(group).map(tool => {
    const summary = contentFor(tool).use;
    const search = [tool.name, badgeName[group], searchAliases[tool.id], ...tool.fields.map(field => field.label)]
      .filter(Boolean).join(' ').toLowerCase();
    return `<a class="tool-card" href="${urlFor(tool.id)}" data-search="${esc(search)}"><strong>${esc(tool.name)}</strong><span>${esc(summary)}</span><span class="card-link">See guide <span aria-hidden="true">↗</span></span></a>`;
  }).join('\n');
  return `<section class="guide-group" data-guide-group="${group}" aria-labelledby="group-${group}"><h2 id="group-${group}">${esc(badgeName[group])}</h2><div class="grid">${cards}</div></section>`;
}).join('\n');

const navigation = `<header class="shell top">
  <a class="brand" href="/"><img src="/icon.svg" alt="" width="34" height="34"><span class="stc-wordmark"><b>SevenTask</b><span>Calculator</span></span></a>
  <nav class="nav" aria-label="Main navigation">
    <a href="/calculators/">All Calculators</a><a href="/calculator">Calculator</a>
    <a href="/ai-calculator/">AI Calculator</a><a href="/keyboard-shortcuts">Keyboard shortcuts</a>
    <a href="/help-center">Help Center</a><a href="/privacy-policy">Privacy Policy</a>
  </nav>
</header>`;
const footerLinks = `<a href="/privacy-policy">Privacy Policy</a> · <a href="/terms-of-use">Terms of Use</a> · <a href="/contact">Contact</a> · <a href="/help-center">Help Center</a>`;

function socialMetadata(title, description, url, type = 'website') {
  const image = origin + '/icon-512.png';
  return `<meta property="og:type" content="${type}"><meta property="og:site_name" content="SevenTask Calculator">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${image}">
<meta property="og:image:alt" content="SevenTask Calculator logo">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${image}">`;
}

const indexHtml=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Calculator Guides & Examples | SevenTask Calculator</title><meta name="description" content="Browse ${tools.length} calculator guides with working calculators, formulas, step-by-step instructions, worked examples or sample inputs, FAQs and related tools."><link rel="canonical" href="https://seventaskcalculator.in/calculators/"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#ffffff">${socialMetadata("All Calculators | SevenTask Calculator", "Find a calculator by name or category. Open a tool with its formula, examples and related guides.", origin + "/calculators/")}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fjalla+One&display=swap" rel="stylesheet"><link rel="stylesheet" href="/assets/calculator-directory.css"><link rel="stylesheet" href="/assets/seventask-brand.css"><link rel="stylesheet" href="/assets/calculator-discovery.css">${adsenseLoader}</head><body class="directory-page"><a class="skip-link" href="#main-content">Skip to main content</a>${navigation}<main class="shell" id="main-content" tabindex="-1"><section class="hero"><div class="eyebrow">${tools.length} calculator guides</div><h1>All calculators</h1><p>Search by calculator name, input or common term. Each guide includes a working calculator, its method and example inputs.</p></section><div class="controls"><input id="guide-search" type="search" aria-label="Search calculator guides" placeholder="Search by calculator or input"><select id="guide-category" aria-label="Filter by category"><option value="all">All categories · ${tools.length}</option>${orderedGroups.map(key=>`<option value="${key}">${esc(badgeName[key])} · ${groups.get(key).length}</option>`).join('')}</select></div><p class="count" id="guide-count" aria-live="polite">Showing ${tools.length} calculator guides</p><p class="empty" id="guide-empty" hidden>No calculators match. Try a different search or category.</p><div class="guide-groups">${groupSections}</div></main><footer><div class="shell">SevenTask Calculator · ${footerLinks}</div></footer><script src="/assets/calculator-directory.js" defer></script></body></html>`;

await fs.mkdir(outDir,{recursive:true});
await fs.writeFile(path.join(outDir,'index.html'),indexHtml,'utf8');

function faqSchema(qas){return {'@context':'https://schema.org','@type':'FAQPage',mainEntity:qas.map(item=>({'@type':'Question',name:item.q,acceptedAnswer:{'@type':'Answer',text:item.a}}))}}

const resultNotes = {
  emi: 'EMI is the monthly installment. Multiply it by the payment count to estimate total scheduled payments, then subtract the principal to estimate interest. Compare those totals separately from lender fees.',
  gst: 'For an exclusive price, the result adds GST to the base amount. For an inclusive price, divide the total by 1 + rate ÷ 100 to recover the base, then subtract that base from the total to identify the tax.',
  sip: 'The projected balance combines your deposits and estimated growth. Compare it with monthly investment multiplied by the number of deposits to see how much of the projection comes from assumed growth.',
  percentage: 'The result is the part of the original amount. For a discount, subtract the result from the original price. In the example, ₹2,500 minus ₹450 leaves ₹2,050 before any other charges.',
  age: 'Years, months and days represent completed calendar intervals. For example, a person born on 15 June 2000 completes 26 years on 15 June 2026. Confirm the reference date when using age for eligibility.'
};

function toolPage(tool){
  const c=contentFor(tool),canonical=`https://seventaskcalculator.in${urlFor(tool.id)}`,calculator=calculatorUrl(tool.id);
  const pageName=/calculator$/i.test(tool.name)?tool.name:tool.name+" Calculator";
  const related=(tools.filter(other=>other.id!==tool.id&&categoryFor(other.id)===c.group).slice(0,4).length>=3?tools.filter(other=>other.id!==tool.id&&categoryFor(other.id)===c.group):tools.filter(other=>other.id!==tool.id)).slice(0,4);
  const description = c.use.length <= 155 ? c.use : c.use.slice(0, 153).replace(/\s+\S*$/, "") + "…";
  const schema=[faqSchema(c.qas),{'@context':'https://schema.org','@type':'SoftwareApplication',name:`SevenTask ${pageName}`,operatingSystem:'Web',url:canonical,description,offers:{'@type':'Offer',price:'0',priceCurrency:'INR'}}];
  const sources=c.info.sources.length?`<section class="content-card sources"><p class="eyebrow">Authoritative references</p><h2>Check current rules and guidance</h2><p>These references provide primary information related to this calculator. The tool is an estimate and does not replace the official source.</p><ul>${c.info.sources.map(([name,url])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} <span aria-hidden="true">↗</span></a></li>`).join('')}</ul></section>`:'';
  const inputHelp=f=>f.type==='select'||f.type==='pills'?'Choose the option that matches your case; check whether this selection changes the method.':f.type==='date'?'Use the calendar date in the format shown. Confirm whether the tool counts the first or last day.':f.type==='time'?'Enter the local clock time in the displayed format; check if the interval can cross midnight.':'Enter a number in the unit shown. Keep related amounts, rates and periods on a consistent basis.';
  const inputs=(tool.fields||[]).map(f=>`<li><strong>${esc(f.label)}</strong><span>${esc(inputHelp(f))}</span></li>`).join('');
  const sampleRows=c.sampleInputs.map(item=>`<tr><th scope="row">${esc(item.label)}</th><td>${esc(item.value)}</td></tr>`).join('');
  const exampleSection=c.hasWorkedExample?`<section class="content-card" id="example"><p class="eyebrow">Worked scenario</p><h2>Real-life example</h2><p class="example">${esc(c.example)}</p><p>Use this example as a check on your inputs, then replace the sample values with your own. Small changes in units, dates, rates or quantities can materially change the answer.</p></section>`:`<section class="content-card" id="example"><p class="eyebrow">Illustrative inputs</p><h2>Example inputs to try</h2><p>${esc(c.example)}</p><div class="table-wrap"><table class="sample-table"><caption>Starting values for an example run</caption><thead><tr><th scope="col">Calculator input</th><th scope="col">Sample value</th></tr></thead><tbody>${sampleRows}</tbody></table></div><p>These sample inputs are a starting point for ${esc(c.sampleInputs[0]?.label||'the first input')}. Run them, note the result, then change one input and recalculate to see how that value affects the output.</p></section>`;
  const relatedHtml=related.map(item=>`<a class="related-card" href="${urlFor(item.id)}"><span class="eyebrow">${esc(badgeName[categoryFor(item.id)])}</span><strong>${esc(item.name)}</strong><span>Method, example and FAQs ↗</span></a>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(pageName)}: Formula, Example & FAQs | SevenTask</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#ffffff">${socialMetadata(pageName, description, canonical, "article")}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fjalla+One&display=swap" rel="stylesheet"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script><link rel="stylesheet" href="/assets/calculator-guide.css"><link rel="stylesheet" href="/assets/seventask-brand.css"><link rel="stylesheet" href="/assets/calculator-discovery.css">${adsenseLoader}</head><body class="directory-page"><a class="skip-link" href="#main-content">Skip to main content</a>${navigation}<main class="shell" id="main-content" tabindex="-1"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/calculators/">Calculator guides</a><span>›</span><span aria-current="page">${esc(tool.name)}</span></nav><section class="hero"><p class="eyebrow">${esc(badgeName[c.group])} · SevenTask calculator guide</p><h1>${esc(pageName)}</h1><p class="lead">${esc(c.use)}</p><a class="button" href="#working-calculator">Use the calculator <span aria-hidden="true">↗</span></a><a class="button secondary" href="${calculator}" target="_blank" rel="noopener">Open full calculator</a></section><figure class="calculator" id="working-calculator"><iframe src="${calculator}" title="Working ${esc(tool.name)} calculator" loading="eager" allow="clipboard-read; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>The live calculator accepts the same inputs described below. Its results update using the calculator’s built-in method.</figcaption></figure><section class="content-card" id="how-to-use"><p class="eyebrow">Step-by-step</p><h2>How to use this calculator</h2><ol class="steps">${c.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol><h3>What each input means</h3><ul class="input-list">${inputs}</ul></section><section class="content-card" id="formula"><p class="eyebrow">Calculation methodology</p><h2>Formula and assumptions</h2><p class="formula">${esc(c.formula)}</p><p>Check that ${esc(c.sampleInputs.slice(0,3).map(item=>item.label.toLowerCase()).join(', '))} use the intended units and time basis. The formula above includes only the values and options shown in this calculator.</p></section>${exampleSection}<section class="content-card"><h2>Reading the result</h2><p>${esc(resultNotes[tool.id]??c.readingResult)}</p></section>${sources}<section class="content-card faq" id="faqs"><p class="eyebrow">Common questions</p><h2>${esc(tool.name)} FAQs</h2>${c.qas.map(item=>`<details><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join('')}</section><section class="content-card"><p class="eyebrow">Continue with a related tool</p><h2>Related calculators</h2><div class="related">${relatedHtml}</div><p><a href="/calculators/">Browse all ${tools.length} calculator guides</a></p></section><aside class="disclaimer"><strong>Important note</strong><p>${esc(c.info.disclaimer)}</p></aside></main><footer><div class="shell"><a href="/">SevenTask Calculator</a> · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms-of-use">Terms of Use</a> · <a href="/contact">Contact</a> · <a href="/help-center">Help Center</a> · © 2026 Kawkab Tech Labs</div></footer></body></html>`;
}

for(const tool of tools){
  if(!/^[a-z0-9_-]+$/.test(tool.id))throw new Error(`Unsafe calculator id: ${tool.id}`);
  await fs.writeFile(path.join(outDir,tool.id+'-calculator.html'),toolPage(tool),'utf8');
}

const sitemapPath=path.join(root,'sitemap.xml');
let sitemap=await fs.readFile(sitemapPath,'utf8');
const entries=[`  <url><loc>https://seventaskcalculator.in/calculators/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`,...tools.map(tool=>`  <url><loc>https://seventaskcalculator.in${urlFor(tool.id)}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.65</priority></url>`)].filter(line=>!sitemap.includes(line.match(/<loc>(.*?)<\/loc>/)[1]));
if(entries.length)sitemap=sitemap.replace('</urlset>',`${entries.join('\n')}\n</urlset>`);
sitemap=sitemap.replace(/(<url>\s*<loc>https:\/\/seventaskcalculator\.in\/calculators\/[^<]+<\/loc>\s*<lastmod>)[^<]+(<\/lastmod>)/g,`$1${today}$2`);
await fs.writeFile(sitemapPath,sitemap,'utf8');

console.log(`Generated ${tools.length} calculator guides and updated sitemap (${entries.length} new URLs).`);
