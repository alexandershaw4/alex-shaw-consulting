// Run in staged brackentown/ after the Discovery checks.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const read = f => fs.readFileSync(f, 'utf8');
const source = file => read(path.join(__dirname, file));
let html = read('naturalist.html');
const cut = (a,b) => {
  const start = html.indexOf(a), end = html.indexOf(b,start+a.length);
  assert(start >= 0 && start === html.lastIndexOf(a) && end > start, 'Missing or ambiguous '+a);
  return html.slice(start,end);
};
function replace(from,to) {
  assert(from && html.includes(from) && html.indexOf(from)===html.lastIndexOf(from),'Check '+from.slice(0,60));
  html = html.replace(from,()=>to);
}
const { applyHobbies } = require('./hobbies.cjs');
const { applyUi } = require('./apply-ui.cjs');
const transition = require('./transition.json');
const legacyEngine = cut('var gt=', 'var bp=') + cut('function Ws(n)', 'var Qt=');
const engine = applyHobbies(legacyEngine,transition.activationTick);
const clock = Function(engine + '\n'+source('clock.js')+'\nreturn publicClock(Ou,hi,Bs,Vp)')();
const target = Math.floor(clock.tickAt(Date.now()));
const cache = process.argv[2] && path.join(process.argv[2],'public-v2.json');
const clone = x => JSON.parse(JSON.stringify(x));

// Prove that a day boundary and a JSON round trip preserve the same trajectory.
const direct = clock.start(), partial = clock.start();
clock.advance(direct,7753);
clock.advance(partial,3671);
const resumed = clock.check(clone(partial));
clock.advance(resumed,7753);
assert.deepEqual(clone(direct), clone(resumed));
assert.throws(()=>clock.check({...partial,seed:0}));
assert.throws(()=>clock.advance(partial,1));
// Roll the existing shared life forward to its last legacy tick. Preserve the
// legacy checkpoint as a generated Pages asset, just as in the v1 workflow.
const legacyTarget = Math.min(target,transition.activationTick);
const legacyCache = cache && path.join(path.dirname(cache),'public.json');
let archived = clock.start();
if (legacyCache && fs.existsSync(legacyCache)) {
  try {
    const prior = clock.check(JSON.parse(read(legacyCache)));
    if (prior.tick <= legacyTarget) archived = prior;
  } catch { console.warn('Rebuilding legacy checkpoint from the original seed.'); }
}
clock.advance(archived,legacyTarget);
const boundary = JSON.stringify(archived);
fs.writeFileSync('shared-v1.json',boundary);
if (legacyCache) {
  fs.mkdirSync(path.dirname(legacyCache),{recursive:true});
  fs.writeFileSync(legacyCache,boundary);
}
let snap = clock.check(JSON.parse(boundary));
if(cache && fs.existsSync(cache)){
  try {
    const old = clock.check(JSON.parse(read(cache)));
    if (old.tick >= archived.tick && old.tick <= target) snap = old;
  } catch { console.warn('Invalid v2 cache. Resuming from the archived public checkpoint.'); }
}
console.log('Public ticks',snap.tick,'to',target);
clock.advance(snap,target);
const json = JSON.stringify(clock.check(snap));
assert(json.length < 15000000);
if(cache) {
  fs.mkdirSync(path.dirname(cache),{recursive:true});
  fs.writeFileSync(cache,json);
}
fs.writeFileSync('shared-v2.json',json);

// Link to the static guide without replacing an open town or touching its save.
const guide = '<a class="pill guide-link" href="./guide/" target="_blank" rel="noopener" aria-label="How Moss works (opens in a new tab)">How Moss works <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg></a>';
const guideStyle = `
.guide-link{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;text-decoration:none;font-size:13px;font-weight:550;padding:14px 16px}
.guide-link svg{color:var(--gold);width:14px;height:14px}
#hide{left:min(50%,calc(97% - 855px))}
.guide-link:hover,.guide-link:focus-visible{background:#234036}
.guide-link:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.top > .guide-link{position:absolute;left:0;top:calc(100% + 8px);padding:10px 14px}
@media(max-width:1110px){.top .guide-link{position:absolute;left:0;top:calc(100% + 8px);padding:10px 14px}}
@media(max-width:720px){.top .guide-link{font-size:12px;padding:9px 12px}}
`;
for(const file of ['index.html','guide.css','guide.js','harbour.webp'])
  assert(fs.statSync('guide/'+file).size>0,'Missing guide asset '+file);
Function(read('guide/guide.js'));
// Keep naturalist.html byte-for-byte for existing links and reproducible work.
// personal.html uses that same storage key and adds a route back to the public life.
const personal = html.replace('Bracken Town · Autonomous discovery','Bracken Town · Personal life')
  .replace('<nav class="flex">','<nav class="flex"><a class="pill personal-return" href="./" aria-label="Watch shared Moss">Watch Moss</a>')
  .replace('</nav>','</nav>'+guide)
  .replace('</head>','<style>'+guideStyle+'.personal-return{color:inherit;font-size:13px;text-decoration:none;padding:13px 15px;white-space:nowrap}.personal-return:hover{background:#234036}@media(max-width:820px){.personal-return{position:absolute;top:calc(100% + 8px);right:0;font-size:12px;padding:9px 12px}}</style></head>');
assert(personal.includes('personal-return" href=') && personal.includes('</nav>'+guide));
fs.writeFileSync('personal.html',personal);

replace('Bracken Town · Autonomous discovery','Bracken Town · Shared Moss');
replace('</head>', '<style>\n'+source('view.css')+guideStyle+'\n</style></head>');
replace(cut('<button id="scanOpen"', '<button data-open="map"'),'');
replace(cut('<button data-open="mind"', '<button data-open="model"'),'');
replace(cut('<button class="pill round" data-glyph="tune"', '</nav>'),
  guide+'<a class="pill own" href="./personal.html" title="Open the simulation saved in your browser">Your town <span aria-hidden="true">↗︎</span></a>');
replace(cut('<div class="pill flex actions slim" id="rate">','<button id="loc"'),
  '<button class="pill shared" id="about" aria-label="About shared Moss"><span id="signal"></span><strong id="sync">Joining</strong><span class="shared-name">Shared Moss</span><span class="info">i</span></button>');
replace('Preparing the waterfront…','Joining Moss in Bracken Town…');
replace('</p></div></div>\n<section id="garden"', '</p><a class="fallback" href="./guide/" target="_blank" rel="noopener">How Moss works ↗︎</a> &nbsp; · &nbsp; <a class="fallback" href="./personal.html">Open your personal town</a></div></div>\n<section id="garden"');

// Remove all public paths into storage, commands and the Qwen controller.
replace(cut('// Leave the Naturalist save untouched.', 'var Tr='), '');
replace(cut('Oo={get(n)', 'C1=()=>'), '');
replace(cut('P1=j0(()=>Oe.mind.sight)', 'E1=-1'), 'Oe=null,ai,Ts="",Do=null,T1,_h=false,Io=1,A1=0,Sr=null,');
replace(cut(',cl=Zp(()=>Oe', 'function Ar(n,'),';');
replace(cut('async function Ei(n,e=null)', 'function hl()'),'');
replace(cut('We("#pause").dataset.state!==', 'Ts==="map"&&'),'');
replace('Ts==="mind"&&oM(),','');
replace(cut('Ts==="life"&&(Oe.coast.project', '}function L1()'),'Ts==="life"&&aM()');
replace('<button class="chip solid" id="suggest">Suggest a visit</button>','');
replace(cut('if(We("#locate").innerHTML=', 'We("#peek").onclick'),
  cut('if(We("#locate").innerHTML=', ',n==="garden"){let').slice(3)+';');
replace(cut(',We("#suggest").onclick', ',L1(),As("[data-place]")'),'');
replace(cut('function rM()', 'function aM()'),'');
replace(cut('function ll(n){', 'lM().catch(n=>'), '\n'+source('clock.js')+'\n'+source('view.js')+'\n');
replace('Could not start 3D. Open this file with WebGL 2 and hardware acceleration enabled. ', 'Could not join Moss. Refresh to reconnect and check that WebGL 2 is enabled. ');

// Comparison is for inspection only, even when a visitor is viewing a live frame.
replace(cut('live:X,redraw:()=>D(),save:Zi,advance:', '\n       });'),'live:X,redraw:()=>D()');
replace(cut('  bind(\'focus\',', '\n}'),'');
replace(cut('<div class="mr-header"><button','</div></div>\'+'),'<span class="wm-tag">Shared life</span>');
replace('<span class="wm-tag">Shared life</span></div></div>', '<span class="wm-tag">Shared life</span></div>');
replace(cut('<button class="wm-btn" type="button" id="mr-focus"', '<button class="wm-link" data-view="policy">'),'');
replace('const trust=mossTrust.summary(s);', 'const trust=mossTrust.summary(s).filter(row=>row.origin==="Moss");');
replace('Source reliability · Moss & Qwen','How reliable are Moss’s forecasts?');
replace('Qwen is optional. Existing Qwen ideas are scored even if the adviser is off.', 'In this shared life, Moss comes up with his own ideas.');
replace('+" neighbours met</p>', '+(Object.keys(n.met).length===1?" neighbour":" neighbours")+" met</p>');
replace('Advance a day to see what he discovers, or watch his first ideas in Network.', 'Watch his first ideas in Network and return later to see which ones he has tested.');
replace('Day steps pause the town after simulating every action. Qwen cannot make new proposals during a step.', 'Moss chooses his own tests. Open Your town to run experiments with Qwen.');
assert(html.includes(guide));
assert(!/localStorage|mr-day|mr-play|mr-focus|mossStart\(|id="pause"/.test(html));
html=applyUi(applyHobbies(html,transition.activationTick));
const guidePath='guide/index.html';
const guidePage=read(guidePath);
assert(guidePage.includes('../shared-v1.json'));
fs.writeFileSync(guidePath,guidePage.replaceAll('../shared-v1.json','../shared-v2.json'));
const script=html.slice(html.indexOf('<script>async function artwork')+8,html.lastIndexOf('</script>'));
Function(script);
fs.writeFileSync('index.html',html);

let home=read('../index.html');
assert(home.includes('Open <strong>World model → Compare</strong>'));
home=home.replace(/Open <strong>World model → Compare<\/strong>[^<]+/, 'Everyone sees the same Moss. A day in Bracken Town lasts 40 minutes. Follow his experiments in <strong>World model → Compare</strong>, or open your own town to change the pace and try Qwen.')
  .replaceAll('Explore Bracken Town</a>', 'Watch Moss in Bracken Town</a>')
  .replace('<a href="brackentown/previous.html">','<a href="brackentown/personal.html">Your own town</a> · <a href="brackentown/previous.html">');
fs.writeFileSync('../index.html',home);
console.log('Shared life ready',snap.tick,snap.state.done,json.length,'bytes');
