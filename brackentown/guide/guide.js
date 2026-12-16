'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const set = (id,text) => {$('#'+id).textContent=text};
  const percent = n => (n*100).toFixed(1)+'%';
  const bar = (id,x) => {$('#'+id).style.width=(100*x)+'%'};
  function options(key,change){
    const buttons = all('[data-'+key+']');
    for (const el of buttons) el.addEventListener('click',()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
      change(Number(el.dataset[key]));
    });
  }
  // Day 1, tick 218. Uniform mode weights beforehand, one active rule.
  const w=.32, b=.5, r=.06+.88*(.46+2*.72+3*.95)/6, p=(1-w)*b+w*r;
  function fish(y){
    const likelihood=y?p:1-p, post=w*(y?r:1-r)/likelihood;
    bar('catchbar',post);
    set('catchvalue',percent(post));
    set('catchtext',y?'The catch favours the idea, but the baseline gave him even odds. One fish leaves plenty of room for doubt.':
      'An empty net was more likely under the baseline. Support falls to '+percent(post)+'. This is a hypothetical miss. Moss actually caught a fish.');
    set('catchmath','0.32 × '+(y?r:1-r).toFixed(4)+' / '+likelihood.toFixed(4)+' ≈ '+post.toFixed(4));
    set('err','For '+(y?'the catch':'a miss')+', the error '+(y?'was +':'would be −')+Math.abs(y-p).toFixed(3)+' and surprise '+(y?'was':'would be')+' −log₂('+likelihood.toFixed(4)+') ≈ '+(-Math.log2(likelihood)).toFixed(3)+' bits.');
  }
  options('catch',fish);fish(1);
  const entropy = x => -x*Math.log2(x)-(1-x)*Math.log2(1-x);
  const prior=$('#prior');
  let accuracy=.97;
  function tide(){
    const x=Number(prior.value)/100, a=accuracy, report=a*x+(1-a)*(1-x);
    const high=a*x/report, low=(1-a)*x/(1-report);
    set('priorval',prior.value+'%');
    bar('highbar',high);bar('lowbar',low);
    set('highval',percent(high));set('lowval',percent(low));
    set('infoval',(entropy(report)-entropy(a)).toFixed(3)+' bits');
    set('infohint',Math.abs(x-.5)>.3?'Moss is already fairly sure. There is less uncertainty left for a report to resolve.':
      Math.abs(x-.5)<.01?'When both tides seem equally likely, a reliable report has the most to teach him.':
      'A report can move Moss’s belief in either direction. The expected gain averages over both possible reports.');
  }
  options('accuracy',a=>{accuracy=a;tide()});
  prior.addEventListener('input',tide);tide();
  function route(withInfo){
    const j=entropy(p)-(1-w)*entropy(b)-w*entropy(r);
    const term=Math.min(1.75,15*j);
    const score=.42*1.1117867387832314+.14*1.4799905400541071+.67+term*withInfo+.55+.23+.28-.022*10.749764150943395;
    bar('netbar',score/3.2);
    set('netscore',score.toFixed(3));
    set('winner',withInfo?'The fishing experiment wins. Its information bonus adds '+term.toFixed(3)+' points, enough to cover the cost of the detour.':
      'Alder’s mill wins. Removing just the '+term.toFixed(3)+' points for resolving disagreement reverses the choice.');
  }
  options('bonus',route);route(1);
  function rules(){
    const surf=$('#surf').checked, original=surf||($('#nets').checked&&$('#daylight').checked);
    for(const [id,flag] of [['orig',original],['short',surf]]){
      set(id,flag?'True':'False');$('#'+id).classList.toggle('off',!flag);
    }
    set('compare',original!==surf?'The conditions disagree. A daylight visit after mending nets, without surfing, tests what the extra clause contributes.':
      surf?'Both conditions hold. Try leaving out surfing while keeping the other two clues.':
      'Both conditions are false. Try mending nets in daylight without surfing.');
  }
  all('.checks input').forEach(c=>c.addEventListener('change',rules));rules();

  const maths=all('details.math'),toggle=$('#math');
  function sync(){
    const open=maths.every(d=>d.open);
    set('mathlabel',open?'Hide maths':'Show maths');
    toggle.setAttribute('aria-pressed',String(open));
  }
  toggle.addEventListener('click',()=>{
    const show=toggle.getAttribute('aria-pressed')!=='true';
    const focus=all('article section').filter(s=>s.getBoundingClientRect().top<155).at(-1);
    const top=focus?.getBoundingClientRect().top;
    maths.forEach(d=>{d.open=show});sync();
    if(focus)window.scrollBy({top:focus.getBoundingClientRect().top-top,behavior:'instant'});
  });
  maths.forEach(d=>d.addEventListener('toggle',sync));
  const contents=$('#contents'), links=all('#links a'),sections=links.map(a=>$(a.hash));
  const menu=open=>{contents.setAttribute('aria-expanded',String(open));$('#chapters').classList.toggle('open',open)};
  contents.addEventListener('click',()=>menu(contents.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!e.target.closest('#contents'))menu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && contents.getAttribute('aria-expanded')==='true'){menu(false);contents.focus()}
  });
  const progress=$('.progress');
  let busy=false,active=-1;
  function track(){
    const total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/total))+')';
    let current=0;
    sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=150) current=i});
    if(scrollY>=total-5)current=sections.length-1;
    if(current!==active){
      active=current;
      links.forEach((el,i)=>{if(i===active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
      $('#chapters .index-title span').textContent='0'+(current+1)+' / 09';
    }
    busy=false;
  }
  function requestTrack(){if(!busy){busy=true;requestAnimationFrame(track)}}
  window.addEventListener('scroll',requestTrack,{passive:true});
  window.addEventListener('resize',requestTrack);
  document.addEventListener('toggle',requestTrack,true);
  document.documentElement.classList.add('ready');
  track();
})();
