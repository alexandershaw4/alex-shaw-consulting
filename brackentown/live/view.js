// Camera, journal and model history are local inspection tools.
function ll(name) {
  I1();
  Ts=name;
  An.hidden=false;
  An.scrollTop=0;
  An.classList.toggle('wide', name==='map');
  if (name==='model') {
    tu=Np(An,()=>Oe,{close:Kn});
  } else {
    const title={life:'Journal',map:'Town map',about:'One shared life'}[name];
    An.innerHTML='<div class="flex split"><h2>'+title+'</h2><button class="icon" id="dismiss" aria-label="Close">'+$h('close')+'</button></div>';
    We('#dismiss').onclick=Kn;
    if (name==='map') sM();
    if (name==='life') An.insertAdjacentHTML('beforeend','<div id="journal"></div>');
    if (name==='about') An.insertAdjacentHTML('beforeend',
      En('Watching Moss','<p>Everyone joins the same life. A town day takes 40 minutes. Come back tomorrow and Moss will have lived another 36 days.</p><p>His life began on 16 December 2026 at 07:30 in Bracken Town. Each browser starts from a shared snapshot and runs the decisions since then using the same clock and seed. This works even after a night with no visitors.</p>')+
      En('What has he learnt?','<p>Open the Journal for recent events. In World model, follow the evidence for his ideas and see which simpler explanations he has tested under Compare.</p><p>Drag to turn the camera and scroll to zoom. Changing the view leaves Moss free to choose his next visit.</p>')+
      En('Your own town','<p>For a personal life with pause, fast forward and optional Qwen suggestions, open Your town. Your previous progress stays in this browser.</p><a class="chip solid" href="./personal.html">Open your town ↗︎</a>'));
  }
  an=true;
  hl();
}

async function lM() {
  const clock=publicClock(Ou,hi,Bs,Vp);
  const sync=We('#sync'), pin=We('#pin'), status=We('#status');
  let snap, base, start, last=0, refreshing=false, online=false, lastContact=0;
  function label(text) {
    if (sync.textContent!==text) sync.textContent=text;
    sync.parentElement.dataset.live=String(text==='Live');
  }
  const time=()=>base+performance.now()-start;
  async function refresh() {
    if (refreshing) return;
    refreshing=true;
    const sent=performance.now();
    try {
      const response=await fetch('./shared-v1.json?at='+Date.now(),{
        credentials:'omit',cache:'no-store',signal:AbortSignal.timeout?.(20000)
      });
      const received=performance.now();
      if (!response.ok) throw Error('Shared snapshot unavailable.');
      const next=clock.check(await response.json());
      const date=Date.parse(response.headers.get('Date'));
      const age=Number(response.headers.get('Age')||0);
      if (!Number.isFinite(date) || !Number.isFinite(age)) throw Error('Shared clock unavailable.');
      // HTTP Date has one-second resolution. Use the midpoint, then monotonic time.
      base=Math.max(date+age*1000+500+(received-sent)/2,clock.epoch+next.tick*2000/3);
      start=received;
      if (!snap || next.tick>snap.origin) {
        next.origin=next.tick;
        snap=next;
        Oe=snap.state;
        Sr={...Oe.pos};
        an=true;
      }
      online=true;
      lastContact=Date.now();
    } catch(error) {
      if (!snap) throw error;
      online=false;
      label('Offline');
    } finally { refreshing=false; }
  }

  await Promise.all([refresh(),v1(S1).then(renderer=>{ai=renderer;ai.size(Io)})]);
  As('[data-open]').forEach(el=>el.onclick=()=>ll(el.dataset.open));
  As('[data-camera]').forEach(el=>el.onclick=()=>Ar(el.dataset.camera));
  We('#loc').onclick=()=>Ar('follow');
  We('#hide').onclick=()=>document.body.classList.toggle('clean');
  We('#about').onclick=()=>ll('about');
  window.addEventListener('keydown',ev=>{
    if (ev.key==='Escape') {Kn();document.body.classList.remove('clean');return}
    if (ev.ctrlKey||ev.metaKey||ev.altKey||ev.repeat||/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
    const tab={KeyM:'map',KeyW:'model',KeyJ:'life'}[ev.code];
    if(tab) Ts===tab?Kn():ll(tab);
    if(ev.code==='KeyH') We('#hide').click();
  });
  function rejoin(){
    last=0;
    if (!document.hidden && (Math.abs(Date.now()-lastContact)>60000 || !online)) refresh();
  }
  document.addEventListener('visibilitychange',rejoin);
  window.addEventListener('pageshow',rejoin);
  window.addEventListener('online',refresh);
  window.addEventListener('offline',()=>{online=false;label('Offline')});
  setInterval(()=>{if(!document.hidden)refresh()},15*60*1000);
  Ar('street');

  function frame(now){
    if(document.hidden){last=0;requestAnimationFrame(frame);return}
    const target=clock.tickAt(time()), end=Math.floor(target);
    // Long absences must replay every decision, without blocking the UI for a day of work.
    const limit=performance.now()+12;
    while(snap.tick+1<end){
      clock.advance(snap,Math.min(end-1,snap.tick+180));
      if(performance.now()>limit){
        label('Catching up');
        if(!We('#loading').hidden) status.textContent='Following Moss to the present…';
        requestAnimationFrame(frame);
        return;
      }
    }
    if(snap.tick<end){
      Sr={...Oe.pos};
      clock.advance(snap,end);
    }
    const dt=last?Math.max(0,Math.min(.36,(now-last)/1000)):0;
    last=now;
    const pos={...Oe.pos}, fraction=Math.max(0,target-snap.tick);
    for (const key of ['x','z']) pos[key]=Sr[key]+fraction*(Oe.pos[key]-Sr[key]);
    A1+=dt;
    ai.draw(Oe,pos,A1,dt,_h);
    pin.hidden=!['aerial','town'].includes(ai.view.mode);
    if(!pin.hidden){pin.style.left=ai.view.pinX+'%';pin.style.top=ai.view.pinY+'%'}
    if(an||now-E1>260){
      label(online?'Live':'Offline');
      sync.dataset.tick=snap.tick;
      hl();E1=now;an=false;
    }
    We('#loading').hidden=true;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
