// Dashboard visits belong to this browser and to this shared life only.
const mossVisitKey = 'bracken.shared.1797421800000.a1ec2026:dashboard:last-look:v1';
let mossPreviousVisit = null, mossEntryVisit = null, mossLastLook = null;
let mossViewReady = false;
function mossVisitCounts(s) {
  return {tick:Math.round(s.t*20), cash:s.coast.cash, art:s.totalArt, errands:s.coast.errands,
    people:Object.keys(s.coast.met).length, ideas:s.lab?.total||0};
}
function mossStartDashboardVisit(s) {
  const current = mossVisitCounts(s);
  let prior = mossLastLook;
  try {
    const saved = JSON.parse(localStorage.getItem(mossVisitKey));
    if (saved && Object.keys(current).every(key=>Number.isFinite(saved[key])) &&
        saved.tick<=current.tick && (!prior || saved.tick>=prior.tick)) prior = saved;
  } catch (_) {}
  mossPreviousVisit = prior && prior.tick<=current.tick ? prior : null;
  mossEntryVisit = mossLastLook = current;
  try { localStorage.setItem(mossVisitKey,JSON.stringify(current)); } catch (_) {}
}
function mossSinceVisit() {
  const a=mossPreviousVisit, b=mossEntryVisit;
  if(!a||!b) return '';
  const units=[['art','new print','new prints'],['errands','completed errand','completed errands'],
    ['people','new acquaintance','new acquaintances'],['ideas','new idea','new ideas']];
  const changes=units.map(([key,one,many])=>{const d=b[key]-a[key];return d>0?d+' '+(d===1?one:many):''}).filter(Boolean);
  const coins=b.cash-a.cash;
  if(coins) changes.push(Math.abs(coins)+' '+(Math.abs(coins)===1?'coin':'coins')+(coins>0?' gained overall':' spent overall'));
  return changes.length?'<section class="moss-block"><h3>Since your last look</h3><p>'+changes.join(' · ')+'</p></section>':'';
}
function mossDashboardMount() {

  const h=(key,title)=>'<section class="moss-block"><h3>'+title+'</h3><div data-md="'+key+'"></div></section>';
  An.insertAdjacentHTML('beforeend','<div id="mossDashboard"><div class="moss-today"><div data-md="time" class="moss-dateline"></div><strong data-md="where"></strong><p data-md="why"></p></div><div data-md="since"></div>'+
    h('interests','Interests')+h('people','Friendships')+h('purse','Money &amp; possessions')+h('art','Things he’s made')+'</div>');
  const host=We('#mossDashboard');
  host._nodes=Object.fromEntries([...host.querySelectorAll('[data-md]')].map(el=>[el.dataset.md,el]));
  host._cache={};
  document.querySelector('[data-open="moss"]').setAttribute('aria-expanded','true');
  We('#dismiss').focus({preventScroll:true});
}
function mossDashWhen(t) {return 'Day '+ui(t)+' · '+di(t);}
function mossDashCount(n,unit) {return n.toLocaleString('en-GB')+' '+unit+(n===1?'':'s');}
function mossDashPeople(s) {
  const all=Object.entries(s.coast.met).filter(([id,n])=>zt[id]&&n>0)
    .sort(([a],[b])=>(s.last[b]??-1)-(s.last[a]??-1));
  const render=([id,visits])=>{
    const name=zt[id], story=(s.coast.stories||[]).find(x=>x.who===name);
    const note=s.log.find(x=>x.tag==='friend'&&x.msg.includes(name));
    const shared=note&&(!story||note.t>=story.t)?note.msg:story?name+' gave Moss '+story.gift+'.':'';
    return '<li class="moss-person"><strong>'+Tr(name)+'</strong><small>'+Tr(Es(id).name)+' · '+mossDashCount(visits,'encounter')+'</small>'+
      (shared?'<p>'+Tr(shared)+'</p>':'')+'</li>';
  };
  const list=arr=>'<ul class="moss-list">'+arr.map(render).join('')+'</ul>';
  if(!all.length)return '<p>His first meeting is still ahead.</p>';
  return list(all.slice(0,3))+(all.length>3?'<details data-md-more="neighbours"><summary>Other neighbours ('+(all.length-3)+')</summary>'+list(all.slice(3))+'</details>':'');
}
function mossDashMoney(s) {
  const c=s.coast, o=c.order;
  const bag=Object.entries(c.bag).filter(([,n])=>n>0).sort(([a],[b])=>a.localeCompare(b));
  const number=(name,n)=>'<div><dt>'+name+'</dt><dd>'+n.toLocaleString('en-GB')+'</dd></div>';
  const task=o?(o.picked?'Taking '+o.item+' to '+(zt[o.recipient]||Es(o.recipient).name):'Collecting '+o.item+' from '+Es(o.source).name+' for '+(zt[o.recipient]||Es(o.recipient).name)):null;
  return '<dl class="moss-stats">'+number('Coins',c.cash)+number('Earned',c.earned)+number('Spent',c.spent)+'</dl>'+
    (task?'<p>'+Tr(task)+'.</p>':'')+'<details data-md-more="bag"><summary>In his bag ('+mossDashCount(bag.length,'kind')+')</summary>'+
    (bag.length?'<ul class="moss-inventory">'+bag.map(([id,n])=>'<li><span>'+Tr(id)+'</span><strong>×'+n+'</strong></li>').join('')+'</ul>':'<p>His bag is empty.</p>')+'</details>';
}
function mossDashInterests(s) {
  const rows=typeof mossHobbyRows==='function'?mossHobbyRows(s):[];
  const visits=Object.entries(s.visits).sort((a,b)=>b[1]-a[1]).slice(0,3);
  function item(r) {
    return '<li class="moss-interest"><strong>'+Tr(r.label)+' <span class="moss-stage">· '+Tr(r.stage)+'</span></strong>'+
      '<small>'+mossDashCount(r.practice,'session')+' · '+mossDashCount(r.returns,'preference-led return')+'</small>'+
      (r.reason?'<p>'+Tr(r.reason)+'</p>':'')+'</li>';
  }
  return (rows.length?'<ul class="moss-list">'+rows.map(item).join('')+'</ul>':'<p>His first interests will appear as he tries activities around town.</p>')+
    (visits.length?'<details data-md-more="routines"><summary>Frequently visited places</summary><ul class="moss-list">'+visits.map(([id,n])=>'<li>'+Tr(Es(id).name)+' · '+mossDashCount(n,'visit')+'</li>').join('')+'</ul></details>':'');
}
function mossDashArt(s) {
  if(!s.art.length)return '<p>No prints yet.</p>';
  const gallery=arr=>'<div class="moss-prints">'+arr.map(x=>'<figure class="moss-art">'+w1(x)+'<figcaption>'+Tr(x.title)+'<br><small>'+Tr(mossDashWhen(x.t))+' · '+Tr(x.paint)+'</small></figcaption></figure>').join('')+'</div>';
  return '<p class="moss-caption">'+mossDashCount(s.totalArt,'print')+' made</p>'+gallery(s.art.slice(0,2))+(s.art.length>2?
    '<details data-md-more="prints"><summary>Earlier prints ('+(s.art.length-2)+')</summary>'+gallery(s.art.slice(2))+'</details>':'');
}
function mossDashboardRender(s) {
  const host=We('#mossDashboard');
  if (!host || !mossViewReady) return;
  if (!host._opened) {
    mossStartDashboardVisit(s);
    host._opened = true;
  }
  const cache=host._cache,nodes=host._nodes;
  function update(key,stamp,draw){
    if(cache[key]===stamp)return;
    cache[key]=stamp;
    const root=nodes[key],open=[...root.querySelectorAll('details[open]')].map(el=>el.dataset.mdMore);
    const focus=document.activeElement?.closest('[data-md-more]')?.dataset.mdMore;
    const restoreFocus=root.contains(document.activeElement);
    root.innerHTML=draw();
    root.querySelectorAll('details').forEach(el=>{el.open=open.includes(el.dataset.mdMore);if(restoreFocus&&el.dataset.mdMore===focus)el.querySelector('summary')?.focus({preventScroll:true});});
  }
  const p=s.plan, place=p&&Es(p.id), time=mossDashWhen(s.t);
  if(nodes.time.textContent!==time)nodes.time.textContent=time;
  const where=place?(p.stage==='walk'?'Heading to ':'At ')+place.name:'In Bracken Town';
  const why=p?.reason||place?.verb||'';
  if(nodes.where.textContent!==where)nodes.where.textContent=where;
  if(nodes.why.textContent!==why)nodes.why.textContent=why;
  update('since',mossEntryVisit?.tick??-1,mossSinceVisit);
  update('interests',s.done,()=>mossDashInterests(s));
  update('people',s.done,()=>mossDashPeople(s));
  update('purse',s.done,()=>mossDashMoney(s));
  update('art',s.totalArt,()=>mossDashArt(s));
}
