'use strict'
const $=q=>document.querySelector(q)
const paths={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 refresh:'M20 10A8 8 0 0 0 6 6L3 9M3 3v6h6M4 14a8 8 0 0 0 14 4l3-3M21 21v-6h-6',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5L20 20M4 20l1.5-1.5M18.5 5.5L20 4',
 calendar:'M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M3 10h18M8 3v4M16 3v4',
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',close:'M6 6l12 12M18 6L6 18',copy:'M8 8h12v13H8zM15 5V3H3v13h2',
 leaf:'M4 21l12-12M7 18C-1 6 14 6 21 3c-1 9-1 18-14 15Z',
 sprout:'M12 21v-4C12 9 6 10 2 9c0 4 3 8 10 7M12 16C11 4 19 6 22 3c0 8-4 11-10 11M7 21h10',
 paint:'M3 21c2-3 0-5 4-7 2-1 4 2 3 4-1 3-5 3-7 3ZM8 14L18 3Q22 0 21 5L10 17M13 9l3 2',
 fish:'M2 12Q11-2 21 16V8Q11 26 2 12ZM7 11h.3M11 7q-4 5 0 10',
 thread:'M5 4h13M6 7h11v10H6zM5 20h13M7 12l10-4M6 16l11-4M17 16q5-1 5 5',
 music:'M9 17V5l12-2v12M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M21 15a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 9l12-2',
 kite:'M10 4l9-2 3 9-11 4zM11 15l8-13M10 4l12 7M11 15c-6 0-2 7-9 6',
 wave:'M2 15c6 0 6-10 13-10 4 0 6 3 6 5-5-3-8 2-4 5 1 1 3 1 5 0M2 19q3 2 7 0t7 0q3 2 6 0',
 home:'M3 12l9-9 9 9M5 11v10h14V11M10 21v-7h4v7',
 light:'M9 17Q8 14 6 12a7 7 0 1 1 12 0q-2 2-3 5zM10 21h4',
 clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2'
}
function icon(name,size=18){
 const inside=name==='linkedin'?'<rect width="22" height="22" x="1" y="1" rx="3" fill="currentColor" stroke="none"/><path d="M6 10v8M11 18v-8M11 14c0-5 7-6 7-1v5M6 6v.1" stroke="#23573f" stroke-width="2.6"/>':'<path d="'+paths[name]+'"/>'
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inside+'</svg>'
}
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon,n.dataset.icon==='sun'?22:18))
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const style=t=>topicMap[t]?'style="--tc:'+topicMap[t][3]+';--bg:'+topicMap[t][4]+'"':''
const tag=t=>'<span class="tag" '+style(t)+'>'+esc(topicMap[t]?.[0]||t)+'</span>'
const badge=t=>'<span class="ico" '+style(t)+'>'+icon(topicMap[t][2],22)+'</span>'
const btn=(text,action,cls='link')=>'<button class="'+cls+'" data-do="'+esc(action)+'">'+text+'</button>'
function spark(h,small=false){
 const series=small?h.bins.slice(-7):h.bins
 const max=Math.max(...series,1),pts=series.map((n,i)=>(2+i*96/(series.length-1)).toFixed(1)+','+(32-26*n/max).toFixed(1)).join(' ')
 const c=topicMap[h.name][3]
 return '<svg viewBox="0 0 100 38" preserveAspectRatio="none" class="spark" role="img" aria-label="Preference-led returns over '+(series.length*2)+' town days in two-day groups, oldest first. '+series.join(', ')+'"><polygon points="2,36 '+pts+' 98,36" fill="'+c+'" opacity=".09"/><polyline points="'+pts+'" fill="none" stroke="'+c+'" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}
let data,info,recap,limit=12,filter={},disc='All',worker,cursor,busy=false,route,db,draftType,drafts,focusDay
const view=$('#view'),dialog=$('#dialog')
function modal(title,html){
 $('#inside').innerHTML='<div class="row dialogTop"><h2 id="dialogTitle">'+esc(title)+'</h2><button class="close" aria-label="Close" data-do="close">'+icon('close',20)+'</button></div>'+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}})
function select(key,label,opts){
 return '<label class="select"><select aria-label="'+label+'" data-key="'+key+'" class="'+(filter[key]?'filtered':'')+'"><option value="">'+label+'</option>'+Object.entries(opts).map(([v,l])=>'<option value="'+esc(v)+'" '+(filter[key]===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select>'+icon('down',16)+'</label>'
}
function filters(){
 return '<div class="filters">'+btn(icon('calendar',16)+(filter.day?'Day '+filter.day:'Date')+icon('down',15),'date','filterBtn '+(filter.day||filter.from||filter.to?'filtered':''))+select('topic','All topics',Object.fromEntries(Object.entries(topicMap).map(([k,v])=>[k,v[0]])))+select('type','All activities',types)+'</div>'
}
function match(e){
 if(filter.day&&e.day!==+filter.day||filter.from&&iso(e.tick)<filter.from||filter.to&&iso(e.tick)>filter.to)return false
 if(filter.topic&&!(filter.topic===topic(e)||filter.topic==='Ideas'&&has(e,'discovery')))return false
 return !filter.type||activity(e).has(filter.type)
}
function sidebar(){
 return '<aside class="panel"><div class="topicHead">'+icon('sprout',24)+'<h2>Interests &amp; hobbies</h2></div><p class="sub">Preference-led returns · last 14 town days</p>'+info.interests.slice(0,5).map(h=>btn(badge(h.name)+'<span><span class="iname">'+topicMap[h.name][0]+'</span><small>'+h.recent+' return'+(h.recent===1?'':'s')+' · '+h.stage+'</small></span>'+spark(h,true),'interest:'+h.name,'mini')).join('')+btn('Explore all interests','interests')+'</aside>'
}
function renderTimeline(){
 const groups=[...info.days.entries()].reverse().map(([d,es])=>[d,es.filter(match)]).filter(([,es])=>es.length)
 const hasFilter=Object.values(filter).some(Boolean)
 let label=filter.from||filter.to?[filter.from||iso(0),filter.to||iso(data.tick)].join(' to ')+' UTC · ':''
 let html='<div class="grid"><section><div class="row sectionTop"><h2>Daily timeline</h2>'+filters()+'</div>'
 if(hasFilter)html+='<div class="row note">'+label+groups.length+' matching '+(groups.length===1?'day':'days')+btn('Clear filters','clear')+'</div>'
 html+='<div id="cards">'+groups.slice(0,limit).map(([d,es])=>{
  let {first,story,tags}=eventInfo(es)
  if(filter.type==='discovery'||filter.topic==='Ideas'){
   let action=es.find(e=>e.idea)||es.find(e=>has(e,'discovery'))
   if(action){story=action.idea?'A new idea to test. “'+action.idea[1]+'”':action.notes.find(n=>n[0]==='discovery')[1];tags=['Ideas',topic(action)];first=action}
  }
  if(filter.type==='project'||filter.type==='festival'||filter.type==='arrival'||filter.type==='friend'||filter.type==='care'){
    let line=es.flatMap(e=>e.notes).find(([k,m])=>(k===filter.type||(filter.type==='care'&&['meal','sleep','water'].includes(k)))&&!m.includes('coin towards'))
    if(line)story='“'+line[1]+'”'
  }
  const image=topicMap[topic(first)][1]
  return '<article class="timeline">'+btn('<img class="art" src="note'+image+'.webp" width="140" alt=""><div class="cardbody"><div class="line"><span class="dayno">Day '+d+'</span><span class="rule"></span>'+date(es[0].tick)+'</div><p>'+esc(story)+'</p><div class="tags">'+[...new Set(tags)].map(tag).join('')+'</div></div>'+icon('right',20),'day:'+d,'card')+'</article>'
 }).join('')+'</div>'
 if(!groups.length)html+='<div class="panel"><h3>No matching entries</h3><p>Try a wider date range or clear one of the filters.</p></div>'
 if(groups.length>limit)html+=btn('Show earlier days','more','btn more')
 html+='</section>'+sidebar()+'</div>';view.innerHTML=html
}
function dateModal(){
 modal('Filter by date','<form id="dateForm"><p>Choose a real calendar range in UTC or enter a single Brackentown day. One town day lasts 40 minutes.</p><br><div class="two">'+[['from','From'],['to','To']].map(([k,l])=>'<label>'+l+'<input type="date" name="'+k+'" min="'+iso(0)+'" max="'+iso(data.tick)+'" value="'+(filter[k]||'')+'"></label>').join('')+'</div><label>Town day<input type="number" name="day" min="1" max="'+info.now+'" placeholder="1 to '+info.now+'" value="'+(filter.day||'')+'"></label><p id="dateError" role="alert"></p><div class="row">'+btn('Any date','any','btn')+'<button class="btn primary" type="submit">Apply filter</button></div></form>')
 const f=$('#dateForm')
 f.oninput=e=>{if(e.target.name==='day')f.from.value=f.to.value='';else f.day.value=''}
 f.onsubmit=e=>{e.preventDefault();if(f.from.value&&f.to.value&&f.to.value<f.from.value){$('#dateError').textContent='Choose an end date on or after the start.';return}
 Object.assign(filter,Object.fromEntries(new FormData(f)));dialog.close();limit=12;renderTimeline()}
}
function logDay(d,all=false){
 focusDay=d
 const es=info.days.get(d),filtered=route==='timeline'&&es.some(match)?es.filter(match):es
 const list=all?es:filtered
 const {story}=eventInfo(es)
 const html='<p class="tiny">'+date(es[0].tick)+' UTC · '+(d===info.now?'Day in progress':'Town times')+' · Shared replay</p><p class="note">'+esc(story)+'</p><div class="row"><strong>'+list.length+(list.length===1?' entry':' entries')+'</strong>'+btn(icon('linkedin')+' Draft from this day','draftDay','btn primary')+'</div>'+
 (filtered.length!==es.length?btn(all?'Show matching entries':'Show the whole day',all?'day:'+d:'full:'+d):'')+
 '<div style="margin-top:18px">'+list.map(e=>'<section class="logitem"><small>'+timeOf(e.tick)+'</small><div><strong>'+esc(e.place||'Field note')+'</strong>'+
 (e.print?'<p>Print '+e.print.index+' · “'+esc(e.print.title)+'”</p>':'')+
 e.notes.filter(n=>n[0]!=='discovery').map(([,m])=>'<p>'+esc(m)+'</p>').join('')+
 (e.chosen?'<p class="tiny">His interest in '+e.topic.toLowerCase()+' changed where he went.</p>':'')+
 (e.stage&&e.change?tag(e.stage):'')+(has(e,'discovery')?'<details><summary>What Moss was testing</summary>'+e.notes.filter(n=>n[0]==='discovery').map(([,m])=>'<p>'+esc(m)+'</p>').join('')+'</details>':'')+'</div></section>').join('')+'</div>'+
 '<div class="row">'+(d>1?btn('Day '+(d-1),'full:'+(d-1),'btn'):'<span></span>')+(info.days.has(d+1)?btn('Day '+(d+1),'full:'+(d+1),'btn'):'')+'</div>'
 modal('Day '+d,html)
}
function interests(){
 view.innerHTML='<h2 class="sectionTop">Interests &amp; hobbies</h2><p class="intro">A preference-led return is a trip Moss would have skipped without his interest in that activity. Compare the last 14 town days with the previous 14. Each point on the line counts returns over two days.</p><div class="tiles">'+info.interests.map(h=>btn('<div class="topicHead">'+badge(h.name)+'<h3>'+topicMap[h.name][0]+'</h3></div><div class="row">'+tag(h.stage)+'<span class="tiny">Tracked from Day '+h.events[0].day+'</span></div>'+spark(h)+'<div><strong>'+h.recent+' recent returns</strong> · '+h.before+' previously<p class="tiny">'+h.events.length+' sessions since tracking began</p></div>','interest:'+h.name,'interest')).join('')+'</div><p class="note">Preference tracking started partway through Day 82. Earlier visits still appear in the timeline. <a href="#about">How the hobby rules work</a></p>'
}
function showInterest(name){
 const h=info.interests.find(x=>x.name===name),entry=h.events.at(-1)
 modal(topicMap[name][0],'<div class="row">'+tag(h.stage)+btn('Filter timeline','filter:'+name,'btn')+'</div><p class="note">Moss has tried this '+h.events.length+' times since tracking began. On '+h.returns.length+' of those visits, his preference changed his choice.</p><p>He made <strong>'+h.recent+' preference-led returns</strong> in the latest 14 town days, compared with '+h.before+' in the previous 14.</p><br><h3>Most recent visit</h3><p>Moss '+esc(eventText(entry))+'. '+btn('Day '+entry.day,'full:'+entry.day)+'</p><br><h3>Changes over time</h3><p class="tiny">Each change in the shared model’s classification, most recent first.</p>'+h.stages.slice().reverse().map(e=>btn('<span class="dayno">Day '+e.day+'</span><span>'+e.stage+'<small>'+esc(e.place)+'</small></span>','full:'+e.day,'mini')).join(''))
}
function discoveries(){
 let hits=info.study.filter(x=>disc==='All'||x.kind===disc)
 const uses=info.study.filter(a=>a.id===1)
 view.innerHTML='<h2 class="sectionTop">Discoveries</h2><p class="intro">Moss comes up with ideas, tests them on later visits and sometimes uses them to choose where to go. These are his predictions. A successful visit alone can’t establish a cause.</p><div class="panel"><h3>Do mended nets mean more mackerel?</h3><p>On his first day, Moss wondered if he’d find more mackerel after mending nets. He has used this idea '+uses.length+' times to plan trips to Finn’s landing. '+(uses.length?'His latest use was on Day '+uses[0].e.day+'.':'')+'</p>'+btn('Read the first day','full:1')+(uses.length?btn('See latest use','full:'+uses[0].e.day):'')+'</div><div class="tabs">'+['All','New idea','Revised','Applied'].map(t=>btn(t,'disc:'+t,t===disc?'on':'')).join('')+'</div>'+hits.slice(0,limit).map(({kind,e,title,msg})=>'<details class="box"><summary>Day '+e.day+' · '+kind+' &nbsp; '+esc(title||msg)+'</summary>'+(title&&msg?'<p>'+esc(msg)+'</p>':'')+'<p class="tiny">'+(kind==='Applied'?'The percentages describe Moss’s estimates before the visit.':kind==='Revised'?'Moss has simplified an earlier explanation.':'A question for later visits.')+'</p>'+btn('Read Day '+e.day,'full:'+e.day)+'</details>').join('')+(hits.length>limit?btn('More discoveries','more','btn more'):'')
}
function about(){
 view.innerHTML='<article class="panel prose"><h2>About Moss’s Journal</h2><p>Moss is a simulated resident of a small coastal town. He looks for food, meets neighbours, makes prints and learns from what happens when he tries things. Everyone visiting <a href="'+town+'" target="_blank" rel="noopener">the public Brackentown</a> follows the same Moss.</p><h3>One life, two clocks</h3><p>Day 1 began at 07:30 in town, on 16 December 2026 at 11:50 UTC. A town day takes 40 real minutes. Calendar labels show the UTC date of the first matching entry. Times inside each day use the town clock.</p><h3>Where the entries come from</h3><p>This journal reconstructs the shared run from <a href="https://github.com/alexandershaw4/alex-shaw-consulting/tree/8e66e4104233f8a59b967ba222840fb6bf0ae124/brackentown/live" target="_blank" rel="noopener">the project’s public GitHub code</a> as of 18 December. It uses the same starting state, clock and change to the hobby rules. Entries are replayed observations, independent of the private archive.</p><p>Refresh advances the replay to your device’s time and recalculates the summary. The journal keeps its progress in this browser where possible. If the original project changes its rules, this pinned replay may diverge until it is updated.</p><h3>How an interest becomes a hobby</h3><p>Starting on Day 82, the model tracks seven possible interests. A preference-led return means that the interest changed which destination won. A growing interest needs two sessions and at least one such return in the last ten sessions.</p><p>A hobby needs at least six sessions spanning two full town days, with four preference-led returns across at least three day-long periods in the last ten sessions. As older visits drop out of that window, an activity can change category again.</p><h3>What’s separate</h3><p>The <a href="'+town+'naturalist.html" target="_blank" rel="noopener">personal naturalist edition</a> keeps an individual life on your own device. This journal never reads personal saves or sends commands to the public town. Illustrations are scenes inspired by Brackentown. They do not depict exact moments or reproduce Moss’s prints.</p><p>Drafts are editable and stay in your browser. Copy one to share it yourself.</p></article>'
}
function compose(d){
 if(d){
  const es=info.days.get(d),story=eventInfo(es).story
  drafts={range:'Day '+d,post:'I’ve just been looking through Day '+d+' of Moss’s life in Brackentown. '+story+'\n\nIt’s these little details that keep me coming back to see what he’s up to.\n\n'+town,comment:'A little update from Day '+d+' in Brackentown. '+story}
 }else drafts={...recap}
 draftType='post';edit()
}
function edit(){
 modal('Draft a LinkedIn update','<p class="tiny">'+drafts.range+' · Shared Moss replay</p><div class="tabs">'+['post','comment'].map(k=>btn(k==='post'?'Post':'Comment','format:'+k,draftType===k?'on':'')).join('')+'</div><textarea rows="9" aria-label="Edit LinkedIn draft" id="copyText">'+esc(drafts[draftType])+'</textarea><div class="row"><span id="counter" class="tiny" role="status"></span>'+btn(icon('copy')+' Copy '+draftType,'copy','btn primary')+'</div><p class="tiny" style="margin-top:15px">Edit here, then paste into LinkedIn. Nothing is posted automatically.</p>')
 const area=$('#copyText')
 area.oninput=()=>{drafts[draftType]=area.value;$('#counter').textContent=area.value.length+' characters'}
 area.oninput()
}
async function copyDraft(){
 const area=$('#copyText')
 try{await navigator.clipboard.writeText(area.value);$('#counter').textContent='Copied to clipboard'}
 catch{area.focus();area.select();$('#counter').textContent=document.execCommand('copy')?'Copied to clipboard':'Text selected. Use Copy on your device.'}
}
function render(){
 route=location.hash.slice(1)
 if(!['timeline','interests','discoveries','about'].includes(route))route='timeline'
 document.querySelectorAll('nav a').forEach(a=>{const active=a.hash==='#'+route;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 if(data)({timeline:renderTimeline,interests,discoveries,about})[route]()
}
window.onhashchange=()=>{if(!$('#status').classList.contains('error'))status('');limit=12;dialog.close();render();window.scrollTo({top:0})}
view.onchange=e=>{const k=e.target.dataset.key;if(!k)return;filter[k]=e.target.value;limit=12;renderTimeline();$('[data-key="'+k+'"]').focus({preventScroll:true})}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 const [act,v]=b.dataset.do.split(':')
 switch(act){
 case 'date':dateModal();break
 case 'any':e.preventDefault();filter.day=filter.from=filter.to='';dialog.close();renderTimeline();break
 case 'clear':filter={};limit=12;renderTimeline();break
 case 'day':logDay(+v);break
 case 'full':logDay(+v,true);break
 case 'interest':showInterest(v);break
 case 'interests':location.hash='interests';break
 case 'filter':filter={topic:v};limit=12;dialog.close();location.hash='timeline';render();view.scrollIntoView();break
 case 'disc':disc=v;limit=12;discoveries();break
 case 'more':limit+=12;render();break
 case 'draftDay':compose(focusDay);break
 case 'format':draftType=v;edit();break
 case 'copy':copyDraft();break
 case 'close':dialog.close();break
 }
})
function update(){
 info=analyse(data);recap=latest(data,info)
 $('#dayLabel').textContent='Day '+info.now+' · '+date(data.tick)
 $('#recap').textContent=recap.summary
 $('#stamp').innerHTML=icon('clock',16)+' Shared replay through '+date(data.tick)+' at '+utc(data.tick).toISOString().slice(11,16)+' UTC'
 $('#draft').disabled=false
 render()
}
function status(s,err=false){const el=$('#status');el.hidden=!s;el.classList.toggle('error',err);el.textContent=s}
function storeData(mode,value){
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('history',mode),store=tx.objectStore('history'),req=value?store.put(value,'shared'):store.get('shared')
 tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
 })
}
async function saved(){
 db=await new Promise((resolve,reject)=>{const req=indexedDB.open('bracken-journal-8e66e410',1);req.onupgradeneeded=()=>req.result.createObjectStore('history');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})
 return await storeData('readonly')
}
function done(){
 busy=false;$('#refresh').disabled=false;$('#refresh').classList.remove('spin');$('#refresh').lastChild.nodeValue='Refresh'
}
function refresh(manual){
 if(busy||!data)return
 busy=true;$('#refresh').disabled=true;$('#refresh').classList.add('spin');$('#refresh').lastChild.nodeValue='Updating…'
 if(manual)status('Checking the shared replay for new entries…')
 const fail=()=>{worker?.terminate();worker=null;done();status('Couldn’t advance the replay. Showing the last saved journal. Check your device clock and try again.',true)}
 try{
 worker??=new Worker('refresh.js')
 worker.onerror=fail
 worker.onmessage=({data:r})=>{
  if(r.error){fail();return}
  data.tick=r.tick;data.events=data.events.concat(r.events);cursor=r.snapshot
  update();done()
  if(db)storeData('readwrite',{data,snapshot:cursor}).catch(()=>{})
  status(manual?(r.events.length?'Added '+r.events.length+' new '+(r.events.length===1?'entry.':'entries.'):'You’re up to date. No new entries yet.'):'')
 }
 worker.postMessage({tick:data.tick,snapshot:cursor})
 }catch{fail()}
}
async function init(){
 try{
 const [base,cache]=await Promise.all([fetch('logs.json').then(r=>r.json()),saved().catch(()=>null)])
 data=base
 if(cache?.data?.tick>=base.tick&&cache.data.tick===cache.snapshot?.tick){data=cache.data;cursor=cache.snapshot}
 update();refresh(false)
 }catch(e){$('#recap').textContent='The journal couldn’t open.';status('Please reload the page to retry.',true);console.error(e)}
}
$('#draft').onclick=()=>compose()
$('#refresh').onclick=()=>refresh(true)
render();init()
