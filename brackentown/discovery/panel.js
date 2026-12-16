// Comparison view is explicitly live. Scrubbing a history or opening an old
// JSON log never projects present-day beliefs back into the earlier snapshots.
function mossComparisonPanel(root,s,frame,isLive,events) {
  const old=root.querySelector('.mr-view');
  const keep=new Set(Array.from(root.querySelectorAll('details[open]'),el=>el.id));
  if(!isLive){
    const p=frame.plan?.probe;
    root.innerHTML='<div class="wm-sheet"><div class="wm-tag">Snapshot · '+Nl(frame.t)+'</div>'+
      '<div class="wm-title">'+(p?.compare?'Comparison #'+Number(p.id):'Recorded history')+'</div>'+
      (p?.compare?'<p>'+On(frame.plan.reason)+'</p>'+xg(p,p.route.at(-1)):'')+
      '<p class="wm-caption">Network, Inference and Policy show the recorded decision. The comparison workspace follows the live town.</p><button class="wm-link" id="mr-live">Return to live comparisons →</button></div>';
    root.querySelector('#mr-live').onclick=events.live;return;
  }
  const a=s.lab.review, families=a.families;
  const score=f=>{
    const m=mossReview.best(f);
    return (f.status==='Open'?100:0)+Go(m)*Math.max(0,mossReview.bits(m,f.models[0]))+.01*m.n;
  };
  const active=s.plan?.probe?.compare?s.plan.probe.id:null;
  const current=Number(old?.dataset?.current)||a.focus||active;
  const f=families.find(x=>x.id===current)||[...families].sort((x,y)=>score(y)-score(x))[0];
  const sign=x=>(x>0?'+':'')+x.toFixed(2);
  const label=t=>typeof t==='string'?fg(t):'('+label(t.a)+' '+({or:'or',and:'and',andnot:'without',xor:'xor'})[t.op]+' '+label(t.b)+')';
  const simple=t=>typeof t==='string'?label(t):label(t).slice(1,-1);
  const details=(id,title,html)=>'<details class="mr-detail" id="'+id+'" '+(keep.has(id)?'open':'')+'><summary>'+title+'</summary>'+html+'</details>';
  const trust=mossTrust.summary(s);
  const provenance=details('mr-trust','Source reliability · Moss & Qwen',
    '<table class="mr-table"><thead><tr><th>Source / task</th><th>Visits</th><th>Bits / visit</th><th>Prior odds</th></tr></thead><tbody>'+
    trust.map(row=>'<tr><td>'+row.origin+' · '+row.domain+'</td><td>'+row.n+'</td><td>'+(row.n?sign(row.mean):'—')+'</td><td>×'+row.factor.toFixed(3)+'</td></tr>').join('')+
    '</tbody></table><p>New forecasts only. Positive bits mean the source predicted outcomes better than the local baseline. Each original idea contributes up to eight visits. Same-source forecasts on one visit are averaged before scoring. New proposals receive a small adjustment to their prior odds.</p>'+
    '<p>Qwen is optional. Existing Qwen ideas are scored even if the adviser is off.</p>');
  function chart(full,m,replayed){
    const start=full.n+1-full.history.length;
    const X=i=>6+348*i/Math.max(1,full.history.length-1);
    const Y=v=>7+106*(1-v);
    const plot=(r,color,dash)=>'<polyline stroke-linejoin="round" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke" stroke="'+color+'" stroke-width="2.5" '+dash+' points="'+r.history.map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/>'+
      '<circle cx="'+X(r.history.length-1)+'" cy="'+Y(r.history.at(-1))+'" r="3.1" fill="'+color+'"/>';
    return '<div class="mr-chart"><div class="mr-y"><span>100%</span><span>50%</span><span>0%</span></div>'+
      '<svg viewBox="0 0 360 120" preserveAspectRatio="none" role="img" aria-label="Support by visit. Original '+qt(Go(full),1)+', simpler '+qt(Go(m),1)+'">'+
      (replayed>start?'<rect x="6" y="7" height="106" width="'+(X(replayed-start)-6)+'" fill="#edf1e7"/>':'')+
      '<path d="M6 7H354M6 60H354M6 113H354" stroke="#d5dfd2" fill="none" stroke-dasharray="3 4"/>'+
      plot(m,'#197252','')+plot(full,'#ad5929','stroke-dasharray="5 5"')+'</svg>'+
      '<div class="mr-x"><span>'+(start?'Visit '+start:'Prior')+'</span><span>'+(full.n?'Visit '+full.n:'No visits yet')+'</span></div></div>';
  }
  function followUp(test) {
    if(!test?.n)return '<div class="mr-copy">Waiting for visits after adoption.</div>';
    return '<div class="mr-copy mr-setup">Brier score on '+test.n+' later '+(test.n===1?'visit':'visits')+' · original <b>'+
      (test.oldLoss/test.n).toFixed(3)+'</b> · simpler <b>'+(test.newLoss/test.n).toFixed(3)+'</b>. Lower is better.</div>';
  }
  function selected(){
    if(!f)return '<div class="wm-sheet"><div class="wm-title">What would change Moss’s mind?</div><div class="mr-copy">When Moss combines clues, he can test whether he needs all of them. Advance a day to see what he discovers, or watch his first ideas in Network.</div></div>';
    const full=f.models[0],m=mossReview.best(f),delta=mossReview.bits(m,full);
    const isActive=active===f.id,focus=a.focus===f.id,open=f.status==='Open';
    const preview=open&&!isActive?mossReview.plan({...s,lab:{...s.lab,pin:null,review:{...a,focus:f.id}}},ts(s),Ds,Ko,null):null;
    const probe=isActive?s.plan.probe:preview;
    let route='';
    if(open&&probe){
      const steps=isActive?probe.route:probe.steps;
      route='<div class="wm-tag">'+(isActive?'Planned comparison':'Possible comparison now')+'</div><div class="wm-title">'+steps.map(Pl).join(' → ')+'</div>'+
        '<div class="mr-copy">Original forecast <b>'+qt(probe.alt)+'</b> · '+On(simple(f.models[probe.compare.idx].expr))+' <b>'+qt(probe.compare.simple)+'</b></div>'+
        '<div class="mr-copy">'+(isActive?'Expected gain ':'If conditions hold, expected gain ')+probe[isActive?'expected':'bits'].toFixed(3)+' bits across all versions.</div>';
    } else if(open)route='<h3>Waiting for a useful comparison</h3><div class="mr-copy mr-setup">Moss checks which clues can be separated on a reachable route while meeting his needs.</div>';
    else if(f.child)route='<div class="wm-tag">Adopted as #'+f.child+'</div><div class="wm-title">'+On(Ci({target:f.target,sign:f.sign,expr:f.models[f.chosen].expr}))+'</div><div class="mr-copy">This chart stops at adoption. The new idea continues to learn in the network.</div>'+followUp(a.history.find(item=>item.id===f.id)?.test);
    else route='<h3>Set aside</h3><div class="mr-copy">The simpler version did not pass the checks within the comparison window.</div>';
    const models=[full,...f.models.slice(1).sort((u,v)=>Go(v)-Go(u))];
    const list=models.map(u=>'<tr class="'+(u===m?'mr-strong':'')+'"><td>'+On(simple(u.expr))+(u===full?' · original':'')+'</td><td>'+u.on.join('/')+'</td><td>'+u.off.join('/')+'</td><td>'+qt(Go(u),1)+'</td></tr>').join('');
    const l=f.last;
    const update=l?'<hr class="mr-sep"><div class="wm-tag">'+(l.planned?'Planned test':'Observation')+' · '+Nl(l.time)+'</div><div class="mr-copy mr-setup">'+Pl(l.place)+' · '+(l.yes?'Success':'Miss')+'. Forecasts before the outcome were '+qt(l.probs[0])+' for the original and '+qt(l.probs[f.models.indexOf(m)])+' for the simpler version.</div>':'';
    const title=On(Ci({target:f.target,sign:f.sign,expr:full.expr}));
    const deltaLabel=delta>.005?'The simpler version leads by '+delta.toFixed(2)+' bits.':delta<-.005?'The original leads by '+(-delta).toFixed(2)+' bits.':'Both fit the observations equally well.';
    return '<select id="mr-pick" aria-label="Compare versions of a hypothesis" class="mr-chooser">'+
      families.map(x=>'<option value="'+x.id+'" '+(x===f?'selected':'')+'>#'+x.id+' · '+On($i(x.target))+' · '+x.origin+' · '+x.status+'</option>').join('')+'</select>'+
      '<div class="mr-grid"><div class="mr-box"><div class="mr-lead"><div class="mr-line"><span class="wm-tag">Original #'+f.id+' · '+f.origin+'</span><span class="mr-running">'+f.replayed+' replayed · '+f.fresh+' new</span></div><div class="wm-title">'+title+'</div><div class="mr-running">Simpler version · '+On(simple(m.expr))+'</div></div>'+
      '<div class="wm-sheet"><h3>Support against the same baseline</h3><div class="mr-legend"><span><i></i>Original <b>'+qt(Go(full),1)+'</b></span><span><i class="mr-best"></i>Simpler <b>'+qt(Go(m),1)+'</b></span></div>'+chart(full,m,f.replayed)+
      '<div class="mr-copy mr-setup">'+deltaLabel+(f.replayed?' Shading marks replayed visits.':'')+'</div>'+
      '<table class="mr-table"><thead><tr><th>Condition</th><th>With</th><th>Without</th><th>Support</th></tr></thead><tbody>'+list+'</tbody></table>'+
      '<div class="mr-copy">Counts show successes / visits. Each version competes with the baseline separately.</div></div></div>'+
      '<div class="mr-box"><div class="wm-sheet">'+route+
      (open?'<hr class="mr-sep"><div class="mr-copy">'+f.fresh+(f.fresh===1?' new visit':' new visits')+' · '+m.newSplits+' where these conditions differed. Adoption needs at least four new visits and two differences.</div><div class="mr-line mr-setup"><button class="wm-btn" type="button" id="mr-focus" aria-pressed="'+focus+'">'+(focus?'Cancel priority':'Prioritise next test')+'</button><button class="wm-link" data-view="policy">View current policy →</button></div>':'')+update+'</div>'+
      details('mr-method','How Moss decides','<p>Moss removes clues from an idea, including nested ones, and reruns each version with the same starting weight and the same observations. Missing histories are skipped. Replays never count as new tests.</p><p>The planner favours routes where forecasts diverge. To adopt a simpler idea it needs support of at least 90%, a two-bit lead overall, a fresh advantage over the original and the baseline, and at least one bit gained on new visits where conditions differ. It also checks the direction and compares separate success rates with a shared rate. These tests assess predictive accuracy. Causation remains an open question.</p><p>One bit per removed clue favours shorter alternatives when selecting a challenger. The chart shows unadjusted evidence. At most 24 comparisons are kept. A comparison ends after 24 new observations or 10 targeted tests.</p>')+
      provenance+'</div></div>';
  }
  root.innerHTML='<div class="mr-view" data-current="'+(f?.id||0)+'"><div class="mr-line"><span class="wm-tag">Comparisons · '+a.probes+(a.probes===1?' test':' tests')+' · '+a.adoptions+(a.adoptions===1?' revision':' revisions')+'</span>'+
    '<div class="mr-header"><button class="wm-btn mr-action" id="mr-play">'+(s.paused?'Play at 32×':'Pause town')+'</button><button class="wm-btn" id="mr-day">Advance 1 day</button><button class="wm-btn" id="mr-ten">+10 days</button></div></div>'+
    (!s.lab.enabled||s.curiosity<=0?'<div class="mr-detail">Active tests are paused. Check active tests and curiosity under Mind + LLM.</div>':'')+
    (a.focus?'<div class="mr-line mr-copy">Next priority · #'+a.focus+'<button class="wm-link" id="mr-clear">Clear priority</button></div>':'')+
    selected()+(f?'':provenance)+
    (a.history.length?details('mr-recent','Recent revisions · '+a.history.length,'<ul>'+a.history.map(o=>'<li><b>'+Nl(o.t)+'</b> · '+On(o.message)+followUp(o.test)+'</li>').join('')+'</ul><p>Each comparison scores the original and its simpler replacement on the same next 24 visits, before each outcome updates either model. The audit never changes Moss’s plans.</p>'):'')+
    '<div class="wm-caption">Day steps pause the town after simulating every action. Qwen cannot make new proposals during a step. '+(a.skipped?a.skipped+' incomplete earlier histories skipped.':'')+'</div></div>';
  const bind=(id,fn)=>{const el=root.querySelector('#mr-'+id);if(el)el.onclick=fn};
  const picker=root.querySelector('#mr-pick');
  if(picker)picker.onchange=()=>{root.querySelector('.mr-view').dataset.current=picker.value;events.redraw()};
  bind('focus',()=>{a.focus=a.focus===f.id?null:f.id;if(a.focus)s.lab.pin=null;events.save();events.redraw()});
  bind('clear',()=>{a.focus=null;events.save();events.redraw()});
  bind('day',()=>events.advance(1));bind('ten',()=>events.advance(10));
  bind('play',()=>events.advance(0));
}
