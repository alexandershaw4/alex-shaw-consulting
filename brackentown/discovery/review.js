// Nested, discrete alternative models. No access to the environment's reward
// function, random seed or future observations. zf is Naturalist's 12-mode filter.
const mossReview = (() => {
  const sigmoid = x => 1/(1+Math.exp(-x));
  const ln2 = Math.LN2;
  const likelihood = (p,y) => Math.max(1e-12, y ? p : 1-p);
  const key = (target,expr,sign) => target+'|'+au(expr)+'|'+sign;
  const matches = (target,place) => target === place ||
      (target === 'neighbours' && ft[place] === 'help');
  const bits = (a,b) => (a.logOdds-b.logOdds)/ln2;
  function variants(tree) {
    if (typeof tree === 'string') return [tree];
    const left=variants(tree.a), right=variants(tree.b);
    // Collapse either argument at any depth. Keep operators in the surviving tree.
    const raw=[tree,...left,...right];
    for (const a of left) for (const b of right) raw.push({a,b,op:tree.op});
    const seen=new Set();
    return raw.filter(t=>{const k=au(t); if(seen.has(k))return false; seen.add(k);return true});
  }
  function make(r,expr,prior) {
    return {expr,sign:r.sign,sz:Nt(expr).length,on:[0,0],off:[0,0],n:0,
      when:null,modes:vl.map(()=>[1/vl.length,.5]),logOdds:Math.log(prior/(1-prior)),
      history:[prior],freshBits:0,splits:0,newSplits:0,splitGain:0,last:null};
  }
  function update(m,ev,forecast,replayed,split) {
    const yes=ev.yes, L=x=>likelihood(x,yes), p=forecast.p;
    const gain=Math.log(L(p)/L(ev.base));
    const before=sigmoid(m.logOdds), bin=forecast.on?m.on:m.off;
    bin[0]+=Number(yes);bin[1]++;m.n++;m.when=ev.t;
    m.logOdds+=gain;
    if(!replayed)m.freshBits+=gain/ln2;
    if(split){m.splits++;if(!replayed)m.newSplits++;}
    const after=sigmoid(m.logOdds);
    m.history.push(after);if(m.history.length>64)m.history.shift();
    for(let i=0;i<m.modes.length;i++){
      const z=forecast.z[i], obs=L(.06+.88*z);
      m.modes[i]=[m.modes[i][0]*obs/L(p),z*L(.94)/obs];
    }
    m.last={place:$i(ev.id),when:G1(ev.t),condition:forecast.on,success:yes,
      p:ev.p,base:ev.base,alt:p,before,after,deliberate:false,error:ev.error,t:ev.t};
  }
  function feed(f,ev,replayed) {
    if(f.when!=null && ev.t<=f.when)return false;
    const pred=f.models.map(m=>zf(m,ev.x,ev.t));
    for(const [i,m] of f.models.entries())update(m,ev,pred[i],replayed,pred[i].on!==pred[0].on);
    if(!replayed)for(let i=1;i<pred.length;i++){
      if(pred[i].on!==pred[0].on)
        f.models[i].splitGain+=Math.log2(likelihood(pred[i].p,ev.yes)/likelihood(pred[0].p,ev.yes));
    }
    f.when=ev.t;
    if(replayed)f.replayed++;
    else {
      f.fresh++;
      f.last={time:ev.t,place:ev.id,yes:ev.yes,split:pred.some(q=>q.on!==pred[0].on),
        probs:pred.map(q=>q.p),flags:pred.map(q=>q.on)};
    }
    return true;
  }
  function init(s) {
    const lab=hi(s);
    if(lab.review)return lab.review;
    const a=lab.review={version:1,families:[],probes:0,adoptions:0,history:[],next:0,
      skipped:0,focus:null,started:s.t};
    // Exclude incomplete old hypotheses. Replaying only their tail would reset
    // the latent filter and produce a fictitious match to the original evidence.
    for(const r of [...lab.rules].reverse()) {
      if(typeof r.expr==='string'||r.reducedFrom)continue;
      const events=lab.record.filter(e=>e.t>r.t && e.t<=r.when && matches(r.target,e.id));
      if(events.length!==r.n){a.skipped++;continue}
      add(s,r,events);
    }
    return a;
  }
  function add(s,r,events=[]) {
    if(typeof r.expr==='string'||!s.lab.review||r.reducedFrom)return;
    const a=s.lab.review;
    if(a.families.some(f=>f.id===r.id))return;
    const prior=r.prior??(.32*.78**(Nt(r.expr).length-1));
    const f={id:r.id,target:r.target,origin:r.origin,sign:r.sign,t:r.t,when:null,
      models:variants(r.expr).map(expr=>make(r,expr,prior)),fresh:0,replayed:0,
      status:'Open',tries:0,added:s.done};
    for(const event of events)feed(f,event,true);
    if(events.length && Math.abs(f.models[0].logOdds-r.logOdds)>1e-6){a.skipped++;return}
    a.families.unshift(f);prune(s);
  }
  function prune(s) {
    const a=s.lab.review, ids=new Set(s.lab.rules.map(r=>r.id));
    a.families=a.families.filter(f=>ids.has(f.id)||f.status==='Adopted').slice(0,24);
    if(!a.families.some(f=>f.id===a.focus&&f.status==='Open'))a.focus=null;
  }
  // Independent support against the same adaptive baseline. For action selection
  // only, condition on this family and share half the mass among its reductions.
  function weights(f) {
    const costs=f.models.map(m=>Math.pow(2,1-m.sz)),den=costs.slice(1).reduce((a,b)=>a+b,0);
    const scores=f.models.map((m,i)=>m.logOdds+(i?Math.log(costs[i]/den):0));
    const max=Math.max(...scores), vals=scores.map(v=>Math.exp(v-max)), sum=vals.reduce((a,b)=>a+b,0);
    return vals.map(v=>v/sum);
  }
  function best(f) {
    // A one-bit Occam preference per dropped condition breaks near ties.
    return f.models.slice(1).sort((x,y)=>bits(y,x)+(x.sz-y.sz))[0];
  }
  // Additional veto: a cue must also separate the two bins under independent
  // Beta(1,1) rates versus one shared rate. This check is never multiplied
  // into the posterior, which would reuse the observations.
  function evidence(m) {
    function logSeq(h,n) {
      let log=-Math.log2(n+1);
      for(let i=1;i<=Math.min(h,n-h);i++)log+=Math.log2(i/(n-i+1));
      return log;
    }
    const [a,b]=m.on,[c,d]=m.off;
    return logSeq(a,b)+logSeq(c,d)-logSeq(a+c,b+d);
  }
  function promote(s,f,m) {
    const lab=s.lab,parent=lab.rules.find(r=>r.id===f.id);
    const k=key(f.target,m.expr,m.sign);
    if(!parent||lab.pin===parent.id||lab.pending?.id===parent.id)return false;
    let existing=lab.rules.find(r=>r.key===k&&Ls(r));
    if(existing&&existing.status!=='Supported')return false;
    if(!existing && lab.rules.filter(r=>r.target===f.target&&Ls(r)&&r!==parent).length>=3)return false;
    const child=existing||{...Cl(m),target:f.target,key:k,id:++lab.total,t:s.t,
      origin:'Moss',reducedFrom:f.id,prior:m.history[0],reason:'Reduced from #'+f.id+
      ' after '+f.replayed+' replayed and '+f.fresh+' new observations. Past visits were counted once.',
      status:'Supported',deliberate:0};
    if(!existing){
      lab.rules.unshift(child);if(!lab.seen.includes(k))lab.seen.push(k);if(lab.seen.length>1200)lab.seen.shift();
      lab.doneAt=s.done;
    }
    // Leave the original note intact in the archive, keeping the active forecast
    // free of two copies of the same evidence.
    if(Ls(parent)){parent.status='Retired';lab.retired++}
    parent.replacedBy=child.id;
    f.status='Adopted';f.child=child.id;f.chosen=f.models.indexOf(m);
    aLog(s,f,child,m);lab.lastId=child.id;lab.revision++;
    const drop=lab.rules.filter(r=>!Ls(r)).slice(32);
    lab.rules=lab.rules.filter(r=>!drop.includes(r));return true;
  }
  function aLog(s,f,child,m){
    const a=s.lab.review;
    a.adoptions++;
    // Freeze the pair selected at the decision. Identical future observations
    // update both filters after scoring. They cannot influence planning or trust.
    // Test up to 24 subsequent outcomes, even if the real child is later retired.
    const test={n:0,oldLoss:0,newLoss:0,gain:0};
    const checks=a.followUp??=[];
    checks.unshift({id:f.id,target:f.target,at:s.t,pair:[Cl(f.models[0]),Cl(m)]});
    checks.length=Math.min(24,checks.length);
    const message='I simplified #'+f.id+' to #'+child.id+'. '+Ci(child);
    a.history.unshift({t:s.t,id:f.id,child:child.id,message,test,delta:bits(m,f.models[0]),fresh:f.fresh});
    a.history.length=Math.min(24,a.history.length);hu(s,message);
  }
  function scoreAfterAdoption(a,ev) {
    if(!a.followUp?.length)return;
    a.followUp=a.followUp.filter(check=>{
      const test=a.history.find(e=>e.id===check.id)?.test;
      if(!test)return false;
      if(ev.t<=check.at||!matches(check.target,ev.id))return true;
      const pair=check.pair;
      const forecasts=pair.map(m=>zf(m,ev.x,ev.t));
      const [full,simple]=forecasts.map(q=>q.p);
      test.oldLoss+=(full-ev.yes)**2;
      test.newLoss+=(simple-ev.yes)**2;
      test.gain+=Math.log2(likelihood(simple,ev.yes)/likelihood(full,ev.yes));
      test.n++; check.at=ev.t;
      pair.forEach((m,i)=>update(m,ev,forecasts[i],false,false));
      return test.n<24;
    });
  }
  function observe(s,ev) {
    const lab=s.lab,a=lab.review;
    if(!a)return;
    scoreAfterAdoption(a,ev);
    const probe=s.plan?.probe;
    for(const f of a.families){
      if(f.status!=='Open'||!matches(f.target,ev.id)||!feed(f,ev,false))continue;
      if(probe?.compare && probe.final && probe.id===f.id){
        a.probes++;f.tries++;a.next=s.done+3;f.last.planned=true;
        if(f.tries && a.focus===f.id)a.focus=null;
        // Archived parents have no active rule update to record a probe.
        if(!lab.rules.some(r=>r.id===f.id&&r.last?.t===ev.t&&r.last.deliberate)){
          lab.trials++;lab.nextTry=s.done+2;
        }
        hu(s,'Comparison #'+f.id+' at '+$i(ev.id)+' · '+(ev.yes?'success':'no luck')+
          '. '+(f.last.split?'The clues separated.':'The clues overlapped on arrival.'));
      }
      const full=f.models[0], m=best(f);
      const admissible=evidence(m)>=1 && f.fresh>=4 && m.newSplits>=2 && m.splitGain>=1 && Math.min(m.on[1],m.off[1])>=2 &&
        sigmoid(m.logOdds)>=.90 && bits(m,full)>=2 && m.freshBits>=1 &&
        m.freshBits>full.freshBits+.5 && (m.on[0]/m.on[1]-m.off[0]/m.off[1])*m.sign>0;
      if(admissible&&promote(s,f,m))continue;
      if(f.fresh>=24 || f.tries>=10)f.status='Set aside';
    }
    prune(s);
  }
  // Expected information about structure for an attainable intervention.
  // Work with the same time projection, physiological limits and action costs
  // as other experiments. Candidate routes come from the proposed cues alone.
  function validateCandidate(m,root) {
    return bits(m,root)>1 && sigmoid(m.logOdds)>.7 && Math.min(m.on[1],m.off[1])>=2 &&
      (m.on[0]/m.on[1]-m.off[0]/m.off[1])*m.sign>0;
  }
  function plan(s,options,drain,restore,pending) {
    const lab=s.lab,a=lab.review;
    if(!a||lab.pin||pending&&!pending.compare||!pending&&s.done<a.next&&!a.focus)return;
    const byId=new Map(options.map(o=>[o.id,o]));
    let winner;
    for(const f of a.families){
      if(f.status!=='Open'||pending&&pending.id!==f.id||
         !pending&&a.focus&&a.focus!==f.id||!f.models[0].n)continue;
      const root=lab.rules.find(r=>r.id===f.id);
      if(!root||root.replacedBy)continue;
      if(lu(f.target)==='trade'&&!Object.values(s.coast.bag).some(v=>v>0))continue;
      const w=weights(f), lead=best(f),k=f.models.indexOf(lead);
      for(const place of V1(f.target)){
        for(const route of (pending?[pending.remaining]:Z1(root,place))){
          if(route.at(-1)!==place)continue;
          const dest=byId.get(route[0]);if(!dest)continue;
          const future=xl(s,route,drain,restore);if(!future)continue;
          const {x,t}=future;
          const flags=f.models.map(m=>Is(m.expr,x));
          if(!pending && !flags.some(v=>v!==flags[0]) &&
             !(lead.newSplits>0 && (flags[k]?lead.on:lead.off)[1]<2))continue;
          const p=f.models.map(m=>zf(m,x,t).p);
          const avg=p.reduce((b,v,i)=>b+w[i]*v,0);
          const ig=Math.max(0,Lr(avg)-p.reduce((b,v,i)=>b+w[i]*Lr(v),0));
          const challengers=f.models.map((m,i)=>i).slice(1).filter(i=>flags[i]!==flags[0]);
          const idx=challengers.includes(k)?k:challengers.sort((i,j)=>w[j]-w[i])[0]??k;
          const trial=f.models[idx];
          const want=trial.newSplits<2&&flags[idx]!==flags[0];
          const strong=validateCandidate(trial,f.models[0]);
          const separation=Math.abs(p[0]-p[idx]);
          if(!pending && !a.focus && ig<.001 && !want && separation<.08)continue;
          if(!pending && !a.focus && f.tries>=2 && Math.max(...f.models.map(u=>sigmoid(u.logOdds)))<.09)continue;
          // Reserve a few checks for strong retrospective wins, even when the
          // family already favours one model. Poorly supported cases taper off.
          const validate=strong && (f.fresh<4||trial.newSplits<2);
          const priority=validate?Math.min(2.8,.55+.45*bits(trial,f.models[0])):0;
          const urgency=(want?.55:0)+priority+
            (a.focus===f.id?4:0)+(pending?3:0);
          const value=.40*dest.net+.12*(byId.get(place)?.net||0)+
            s.curiosity*(.57+Math.min(2.25,13*ig)+.7*separation+urgency+.30/Math.sqrt(f.tries+1))
            -.018*(t-s.t)-.042*f.tries;
          if(!winner||value>winner.value)winner={r:root,a:dest,steps:route,value,bits:ig,
            on:flags[0],base:bl(s,place,t),alt:p[0],compare:{idx,simple:p[idx],
              expr:Ps(trial.expr),split:flags[0]!==flags[idx],lead:k}};
        }
      }
    }
    return winner;
  }
  return {init,add,observe,plan,best,bits,variants,weights,evidence};
})();
