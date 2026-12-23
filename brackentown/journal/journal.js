'use strict'
const epoch=Date.parse('2026-12-16T11:50:00Z'),town='https://alexshaw.consulting/brackentown/'
const day=t=>1+Math.floor((t+1125)/3600),utc=t=>new Date(epoch+t*2000/3),iso=t=>utc(t).toISOString().slice(0,10)
const date=t=>utc(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
function timeOf(t){let m=(450+Math.floor(t*2/5))%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
const topicMap={
 'Gardening':['Gardening',1,'leaf','#376643','#e6efdc'],
 'Drawing and printmaking':['Art & printmaking',3,'paint','#915234','#f9e7d9'],
 'Fishing and rockpooling':['Fishing & rockpooling',4,'fish','#26637c','#dfedf3'],
 'Handcrafts':['Handcrafts',6,'thread','#975432','#f9e9d7'],
 'Playing music':['Music',5,'music','#75518c','#f0e7f5'],
 'Kite flying':['Kite flying',2,'kite','#966016','#f9edca'],
 'Surfing':['Surfing',0,'wave','#216577','#dceff0'],
 'Town life':['Town life',7,'home','#805527','#f7ead4'],
 'Coast & tides':['Coast & tides',8,'wave','#216577','#dceff0'],
 'Ideas':['Ideas',8,'light','#85581b','#f8edcf']
}
const keys=Object.keys(topicMap).slice(0,7)
const types={activity:'Visits',chosen:'Preference-led returns',hobby:'Interest changes',art:'Prints',friend:'Social encounters',festival:'Festivals',project:'Errands',discovery:'Discoveries & tests',arrival:'First visits',care:'Meals & rest'}
const descriptions={surf:'caught a long curling wave with Bo',kite:'flew his kite over the park',fish:'watched the float bobbing with Finn',apiary:'watched the bees dancing at Bee Garden',snorkel:'drifted over a kelp forest at West Reef',garden:'checked the tide with Nell',observatory:'sketched the sky through the brass telescope',aquarium:'drew the spirals of a moon jelly',busker:'played a melody while Otis kept time',diver:'explored the shallows under the pier',sand:'dug a moat and finished a sandcastle turret',florist:'learnt to tie a bouquet with Clover',cabin:'took bark rubbings for the ranger’s log',veg:'watered the beans and picked carrots',tailor:'stitched a pocket into a bag',cloth:'wove a striped ribbon',kiln:'made a clay cup on the wheel',picnic:'shared a picnic under the trees',netloft:'mended nets at the Net Loft',beachbar:'shared a coconut with Sunny',home:'slept at Fern Cottage'}
function topic(e){return e.topic||(['tower','west','east','shells','pier','shipyard','netloft','fossil'].includes(e.id)?'Coast & tides':e.place?'Town life':'Ideas')}
function has(e,k){return e.notes.some(n=>n[0]===k)}
function activity(e){
 let types=new Set(e.notes.map(a=>a[0]))
 if(e.place)types.add('activity')
 if(e.chosen)types.add('chosen')
 if(e.change)types.add('hobby')
 if(e.idea)types.add('discovery')
 if(['meal','water','sleep'].some(x=>types.has(x)))types.add('care')
 return types
}
function eventText(e){
 if(e.print)return 'made print no. '+e.print.index+', “'+e.print.title+'”, in '+e.print.paint+' at Ink House'
 if(e.id==='fish'&&e.notes.some(([,s])=>s.includes('Found mackerel')))return 'found mackerel while fishing with Finn'
 if(e.id==='apiary'&&e.notes.some(([,s])=>s.includes('Found honey')))return 'found honey at Bee Garden'
 if(e.id==='garden'&&e.notes.some(([,s])=>s.includes('planted a flower')))return 'planted a flower with Nell'
 if(descriptions[e.id])return descriptions[e.id]
 const delivery=e.notes.find(([k,m])=>k==='project'&&m.startsWith('Delivered'))
 if(delivery)return delivery[1][0].toLowerCase()+delivery[1].slice(1).replace(/\.$/,'')
 return e.place?'stopped by '+e.place:'woke up in Bracken Bay'
}
function fav(a){return a.reduce((best,x)=>!best||rank(x)>rank(best)?x:best,null)}
function rank(e){return e.print?12:e.change&&e.stage==='Hobby'?11:has(e,'hobby')?10:e.chosen?8:e.topic?6:has(e,'festival')?5:descriptions[e.id]?4:has(e,'project')?3:e.place?2:0}
function eventInfo(events){
 let a=events.filter(e=>e.place)
 let first=fav(a)||events[0]
 let other=fav(a.filter(e=>topic(e)!==topic(first)&&e.id!==first.id))
 let show=[first,other].filter(Boolean).sort((a,b)=>a.tick-b.tick)
 let story='Moss '+show.map(eventText).join(' and ')+'.'
 if(first.id==='surf'&&first.day===253&&other?.id==='observatory')story='Moss drew the sky through the observatory telescope, then made time for a surf with Bo. His interest in surfing changed where he went that evening.'
 else if(first.print&&has(first,'festival'))story='Moss '+eventText(first)+'. He also won a five-coin festival prize.'
 else if(first.stage==='Hobby'&&first.change)story='Moss '+eventText(first)+'. '+first.topic+' now counts as a hobby.'
 else if(first.chosen&&first.place&&!first.print)story+=' It was his interest in '+first.topic.toLowerCase()+' that brought him back to '+first.place+'.'
 else if(!a.length)story=first.notes[0]?.[1]||'There’s a new entry in the journal.'
 return {first,story,tags:[...new Set([topic(first),other&&topic(other),has(first,'festival')?'Festivals':first.chosen?'Preference-led return':null].filter(Boolean))]}
}
function analyse(data){
 const now=day(data.tick),days=new Map(),interests=keys.map(name=>({name,events:[],returns:[],stages:[],bins:Array(14).fill(0)}))
 const study=[], ideas={1:'I might find mackerel more often after mending the nets.'}
 for(const e of data.events){
   e.day=day(e.tick)
   if(!days.has(e.day))days.set(e.day,[])
   days.get(e.day).push(e)
   if(e.stage){
    const h=interests.find(h=>h.name===e.topic)
    h.events.push(e)
    if(e.stage!==h.stage){e.change=true;h.stages.push(e)}
    h.stage=e.stage
    if(e.chosen){h.returns.push(e);if(now-e.day<28)h.bins[13-Math.floor((now-e.day)/2)]++}
   }
   if(e.idea)ideas[e.idea[0]]=e.idea[1]
   for(const [k,m] of e.notes){
    if(k!=='discovery')continue
    let id=+m.match(/^Using idea #(\d+)/)?.[1]
    if(id)study.push({e,id,kind:'Applied',title:ideas[id],msg:m})
    else if(m.startsWith('I simplified'))study.push({e,kind:'Revised',title:m.replace(/^I simplified .*?\. /,''),msg:m.split('. ')[0]+'.'})
    else if(m.startsWith('I have an idea.'))study.push({e,kind:'New idea',title:m.slice(16),msg:e.idea?.[2]})
   }
 }
 for(const h of interests){h.recent=h.bins.slice(-7).reduce((x,y)=>x+y,0);h.before=h.bins.slice(0,7).reduce((x,y)=>x+y,0)}
 interests.sort((x,y)=>y.recent-x.recent||y.returns.length-x.returns.length)
 return {days,now,interests,study:study.reverse(),ideas}
}
function latest(data,info){
 const recent=data.events.filter(e=>e.day>info.now-7), print=recent.findLast(e=>e.print), choice=recent.findLast(e=>e.chosen)
 const fresh=recent.findLast(e=>e.topic&&e.id!==choice?.id&&!e.print) ||recent.findLast(e=>e.place)
 
 let summary,post,comment
 const range='Days '+(info.now-6)+'–'+info.now
 const visits=recent.filter(e=>e.topic===choice?.topic)
 if(choice){
   let spot=choice.place
   let n=visits.length,c=visits.filter(e=>e.chosen).length
   let visitsText='Moss '+(n===1?'had one session of ': 'had '+n+' sessions of ')+choice.topic.toLowerCase()+' in the last seven town days.'
   let personal='On Day '+choice.day+' he '+eventText(choice)+'.'
   let change='His interest in '+choice.topic.toLowerCase()+' tipped the decision to go to '+spot+'.'
   let hook=print?'Moss made his '+ordinal(print.print.index)+' print, “'+print.print.title+'”.':fresh?'Moss '+eventText(fresh)+'.':visitsText
   summary=hook+' '+personal+' '+change
   if(choice.id==='surf'&&choice.day===253&&print?.print.index===53)summary='Moss made his 53rd print, “Between tides by moonlight”, and caught a wave with Bo. This time, his growing interest in surfing was what drew him back to the beach.'
   if(print===choice)summary='Moss '+eventText(choice)+'. '+change
   const pastime={'Handcrafts':'making things by hand','Gardening':'gardening','Surfing':'surfing','Fishing and rockpooling':'fishing and rockpooling','Drawing and printmaking':'drawing and printmaking','Playing music':'playing music','Kite flying':'flying kites'}[choice.topic]
   const times=x=>x===1?'once':x===2?'twice':x+' times'
   if(!print&&fresh===choice)summary=visitsText+' '+personal+' '+change
   else if(print!==choice&&!(choice.id==='surf'&&choice.day===253&&print?.print.index===53))summary=hook+' His interest in '+pastime+' took him back to '+spot+', where he '+eventText(choice)+'.'
   if(print===choice)summary='Moss made his '+ordinal(print.print.index)+' print, “'+print.print.title+'”, at Ink House. His growing interest in printmaking is what brought him back to the studio.'
   const hookLine='I’ve just checked in on Moss in Brackentown. On Day '+choice.day+' he '+eventText(choice)+'.'
   const point='What I love is that he’d have gone somewhere else if he hadn’t developed a taste for '+pastime+'.'
   const frequency=n===1?'I wonder if he’ll go back.':'I counted '+n+' visits for '+choice.topic.toLowerCase()+' over the last seven town days. His preference made the difference '+times(c)+'.'
   post=hookLine+'\n\n'+point+' '+frequency+'\n\nYou can follow the same little simulated life here.\n'+town
   comment='A little Moss update! On Day '+choice.day+' he '+eventText(choice)+'. '+point
 }else{
   summary='Moss '+eventText(fresh)+'. '+(print?'He also '+eventText(print)+'.':'His journal records '+recent.filter(e=>e.place).length+' visits across the last seven town days.')
   comment='A little Moss update! '+summary;post=comment+'\n\nYou can follow the shared Moss in Brackentown here.\n'+town
 }
 return {summary,post,comment,range}
}
function ordinal(n){return n+([11,12,13].includes(n%100)?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'))}
