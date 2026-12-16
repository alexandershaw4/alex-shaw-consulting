// Run from the staged brackentown directory. Only synthetic lives enter CI.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(file,'utf8');
const game = read('index.html'), prior = read('previous.html');
assert.equal(game,read('naturalist.html'));
assert.ok(fs.statSync('classic.html').size > 1000000);
for(const html of [game,prior]) {
  assert.ok(html.includes("fetch('./classic.html',"));
  assert.ok(!html.includes('id="mr-seed"'));
  new Function(html.slice(html.indexOf('async function artwork()'),html.indexOf('</script>')));
}
assert.ok(prior.includes('lantern.bracken.previous.v1'));
assert.ok(!prior.includes('lantern.bracken.discovery.v2'));
assert.ok(game.includes('lantern.bracken.discovery.v2'));
assert.ok(game.includes('"Policy","Compare"'));
assert.ok(game.includes('Qwen2.5-0.5B-Instruct-Q4_K_M.gguf'));
function core(html) {
  return html.slice(html.indexOf('var gt='),html.indexOf('var bp='))+
    html.slice(html.indexOf('function Ws(n)'),html.indexOf('var Qt='));
}
const legacy = Function(core(prior)+';return {Ou,Vp}')();
const current = Function(core(game)+read('discovery/save.js')+`
const entries=new Map(), No='lantern.bracken.discovery.v2';
const Oo={get:k=>entries.get(k)??null,set:(k,v)=>{entries.set(k,v);return true}};
let Oe=Ou(51),Sr=null,Af=true;
const In=()=>{};
return {Ou,Vp,Zo,Ml,xp,mossReview,mossTrust,entries,No,ui,di,G1,load:()=>{mossStart();return Oe}};
`)();
const {Ou,Vp,Zo,Ml,mossReview,entries,No,xp}=current;
const oldKey='lantern.bracken.naturalist.v1', life=legacy.Ou(20);
legacy.Vp(life,3600);
const raw=JSON.stringify(life);
entries.set(oldKey,raw);
const first=current.load();
assert.equal(first.done,life.done);
assert.equal(first.lab.trials,life.lab.trials);
assert.deepEqual(first.lab.rules,life.lab.rules);
assert.equal(entries.get(oldKey),raw);
assert.equal(first.lab.review.probes,0);
assert.ok(first.lab.review.families.length);
assert.ok(current.mossTrust.summary(first).every(r=>r.n===0));
for(const f of first.lab.review.families) {
  const r=life.lab.rules.find(r=>r.id===f.id);
  assert.equal(f.replayed,r.n);
  assert.ok(Math.abs(f.models[0].logOdds-r.logOdds)<1e-7);
}
Vp(first,480);
entries.set(No,JSON.stringify(first));
assert.deepEqual(current.load(),JSON.parse(entries.get(No)));
assert.equal(entries.get(oldKey),raw);
const fresh=Ou(42);
assert.equal(fresh.t,0);assert.equal(fresh.done,0);assert.equal(fresh.paused,false);
Vp(fresh,1800);
assert.equal(current.G1(fresh.t),'Day 11 · 07:30');
assert.equal(current.di(fresh.t),'07:30');
assert.equal(current.di(123.75-1e-9),'00:00');
assert.equal(current.ui(123.75-1e-9),2);
assert.equal(current.di(123.70),'23:59');
assert.ok(fresh.done>100 && xp(fresh) && fresh.lab.review.probes>0);
const resumed=JSON.parse(JSON.stringify(fresh));
mossReview.init(resumed);
Vp(fresh,120);Vp(resumed,120);
assert.equal(JSON.stringify(fresh),JSON.stringify(resumed));
for(const separate of [true,false]){
  const s=Ou(20);
  const rule=Ml(s,'auction',{a:'netloft',op:'or',b:'florist'});
  const family=s.lab.review.families.find(f=>f.id===rule.id);
  for(let i=0;i<16&&family.status==='Open';i++){
    s.t+=100;s.done++;
    const yes=i%2===0;
    Zo(s,'auction',{netloft:yes,florist:separate?!yes:yes},.5,yes);
  }
  assert.equal(family.status==='Adopted',separate);
  if(separate){
    assert.equal(family.models[family.chosen].expr,'netloft');
    const audit=s.lab.review.history[0].test;
    assert.equal(audit.n,0);s.t+=100;Zo(s,'auction',{netloft:true,florist:false},.5,true);
    assert.equal(audit.n,1);
  }
}
console.log('Public entry points, fresh lives, save migration, replay, evidence and adoption passed.');
