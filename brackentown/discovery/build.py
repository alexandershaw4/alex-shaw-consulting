"""Build the public pages inside the GitHub Pages staging directory.

Only Naturalist, the shared Classic artwork and the files beside this script
are inputs. Browser state is supplied by each visitor's own device.
"""
from pathlib import Path
import hashlib

ROOT = Path(__file__).resolve().parent
original = Path('naturalist.html').read_bytes()
if not Path('classic.html').is_file() or Path('index.html').exists():
    raise RuntimeError("Stage the classic edition at classic.html before building")
digest = hashlib.sha1(b'blob '+str(len(original)).encode()+b'\0'+original).hexdigest()
if digest != '02b070d41117a50d9fbfff8c381ba5ee48552af8':
    raise RuntimeError("Naturalist changed. Recheck the integration anchors against that bundle.")
h = original.decode('utf-8')

def patch(old, new):
    global h
    if h.count(old) != 1:
        raise ValueError(f"Expected one occurrence of {old[:64]!r}, found {h.count(old)}")
    h = h.replace(old, new, 1)

def src(name):
    return (ROOT / name).read_text(encoding="utf-8")

patch("fetch('./index.html',", "fetch('./classic.html',")
fallback = h.replace('lantern.bracken.naturalist.v1', 'lantern.bracken.previous.v1')
fallback = fallback.replace('<title>Bracken Town · The field naturalist</title>', '<title>Bracken Town · Previous Naturalist</title>')
fallback = fallback.replace('This browser keeps a separate life for Bracken.', 'This is the previous Naturalist edition. Its save is separate.')
fallback = fallback.replace('Pedestrians and traffic are scenery.', 'Pedestrians and traffic are scenery.</p><p><a href=./>Return to the current town</a>')
if 'lantern.bracken.previous.v1' not in fallback:
    raise RuntimeError("Missing fallback save key")

# Load inside the original closure, before the initial agent is created.
patch('function Ml(n,e,t,i=1,s="Moss",r="A new link to test."){',
    '\n'+src('reliability.js')+'\n'+src('review.js')+'\nfunction Ml(n,e,t,i=1,s="Moss",r="A new link to test."){')
patch('let h=.32*Math.pow(.78,a.length-1),u={id:++o.total',
      'let h=mossTrust.prior(n,s,e,.32*Math.pow(.78,a.length-1)),u={prior:h,id:++o.total')
patch('o.lastId=u.id,o.doneAt=n.done,hu(n,','o.lastId=u.id,o.doneAt=n.done,mossReview.add(n,u),hu(n,')
patch('g[0]+=Number(s),g[1]++,d.n++,d.when=n.t,',
      'if(n.lab.review&&!d.reducedFrom)mossTrust.observe(n,d,u.p,i,s);g[0]+=Number(s),g[1]++,d.n++,d.when=n.t,')
patch('r.record.length>280&&r.record.shift(),r.revision++,o}',
      'r.record.length>280&&r.record.shift(),mossReview.observe(n,h),r.revision++,o}')
patch('t.range=e,Qf(t),t.world.high=', 't.range=e,Qf(t),e!=="bay"&&mossReview.init(t),t.world.high=')
# Route through the existing planner. Pending steps maintain their experiment ID.
patch('a=e[0],l;for(let p of s.rules)', 'a=e[0],l=mossReview.plan(n,e,t,i,r);for(let p of s.rules)')
patch('if(p.status!=="Testing"&&!(E&&Ls(p)))continue;', 'if(r?.compare&&l||p.status!=="Testing"&&!(E&&Ls(p)))continue;')
patch('alternative:a.id};c.probe=g,c.reason="Test #"+h.id+'+r'" \xB7 "+Ci(h),',
    '''alternative:a.id,...l.compare?{compare:l.compare}:{}};c.probe=g,c.reason=l.compare?"Compare #"+h.id+" · "+Ps(h.expr)+" vs "+l.compare.expr:"Test #"+h.id+" · "+Ci(h),''')
patch('s.pending={id:h.id,remaining:u.slice(1),expected:d}', 's.pending={id:h.id,remaining:u.slice(1),expected:d,compare:!!l.compare}')

patch('<title>Bracken Town · The field naturalist</title>', '<title>Bracken Town · Autonomous discovery</title>')
patch('</head>', '<style>\n'+src('panel.css')+'\n</style>\n</head>')
patch('No="lantern.bracken.naturalist.v1",Jn=location.origin==="http://127.0.0.1:8795"',
      'No="lantern.bracken.discovery.v2",Jn=false')
patch('var Tr=n=>','\n'+src('save.js')+'\nvar Tr=n=>')
patch('Oe=Ou(),ai,Ts=', 'Oe=mossFreshLife(),ai,Ts=')
patch('Oe=Ou(),Sr={...Oe.pos}', 'mossCanSave=true,Oe=mossFreshLife(),Sr={...Oe.pos}')
patch('try{let i=JSON.parse(Oo.get(No));i?.version===5&&(Oe=i,Sr={...Oe.pos})}catch{}hi(Oe),Bs(Oe)',
      'mossStart();hi(Oe),mossReview.init(Oe),Bs(Oe)')
patch('function Zi(){Jn||', 'function Zi(){if(!mossCanSave)return;Jn||')
patch('Oo.get(No+".lighting")', '(Oo.get(No+".lighting")??Oo.get(mossOriginalKey+".lighting"))')
patch('Number(Oo.get(No+".q"))', 'Number(Oo.get(No+".q")??Oo.get(mossOriginalKey+".q"))')
patch('!Jn&&innerWidth>800&&ll("mind")','!Jn&&innerWidth>800&&ll("model")')
patch('This browser keeps a separate life for Bracken.', 'Your browser saves this life on this device. Open World model → Compare to see Moss test simpler ideas.')
patch('Bracken '+r'\xB7 Town edition', 'Bracken · Discovery edition')
patch('Pedestrians and traffic are scenery.', 'Pedestrians and traffic are scenery.</p><p><a href=previous.html>Previous Naturalist version</a> · <a href=classic.html>Original town</a>')
patch('Moss can investigate alone. Qwen can suggest new links between his actions, surroundings and outcomes.',
      'Moss can investigate alone. Qwen can propose ideas to test. Keep the town playing for new suggestions. Day jumps pause the clock after the simulation step.')
patch('The diary contributes no evidence.', 'Moss tracks how useful suggestions are for different tasks. The diary contributes no evidence.')
patch('The preview saves a separate life.', 'This town saves progress in your browser.')
patch('This preview needs the original Bracken Town asset table.', 'The town artwork could not load.')
# Read the clock from whole simulation ticks (20 per second, 8 town minutes
# per second). Floating point drift must not move a displayed minute or day.
patch('Math.floor(450+n*8)', 'mossMinutes(n)')
patch('ui=n=>1+Math.floor((7.5+n/7.5)/24),di=n=>[Math.floor(Os(n)),Math.floor(Os(n)%1*60)]',
      'mossMinutes=n=>450+Math.floor(Math.round(n*20)*2/5),ui=n=>1+Math.floor(mossMinutes(n)/1440),di=n=>[Math.floor(mossMinutes(n)/60)%24,mossMinutes(n)%60]')
patch('function Np(n,e,{close:t}){','\n'+src('panel.js')+'\nfunction Np(n,e,{close:t}){')
patch('var bg={network:', 'var bg={compare:"M4 4h5v5H4zM15 15h5v5h-5zM4 15h5v5H4zM15 4h5v5h-5zM9 6h6M6 9v6",network:')
patch('let i=["Network","Inference","Policy"];','let i=["Network","Inference","Policy","Compare"];')

patch('r[(W+(K.key==="ArrowLeft"?2:1))%3]', 'r[(W+(K.key==="ArrowLeft"?r.length-1:1))%r.length]')
patch('fe=l==="policy",ue=s("banner")', 'fe=l==="policy"||l==="compare",ue=s("banner")')
patch('fe){be.innerHTML=Lp(Q);', '''fe){
    if(l==="compare"){
       mossComparisonPanel(be,e(),Q,f==="live",{
         live:X,redraw:()=>D(),save:Zi,advance:days=>{
           if(f!=="live")return;
           const state=e();
           if(days){
             state.paused=true;
             Vp(state,180*days);
             Sr={...state.pos};al=0;
           }else{if(state.paused)state.speed=32;state.paused=!state.paused}
           an=true;Zi();T=null;re();hl();
         }
       });
       return;
    }
    be.innerHTML=Lp(Q);''')
patch('K.done+"|"+K.lab?.total+"|"+K.plan?.started','K.done+"|"+K.lab?.total+"|"+K.plan?.started+"|"+K.paused+"|"+K.speed')
patch('''${t("Baseline",n.base)}${t("Idea #"+Dr(n.id),n.alt)}''','''${t("Baseline",n.base)}${t("Idea #"+Dr(n.id),n.alt)}${n.compare?t("Simpler",n.compare.simple):""}''')
patch('Only later visits count as evidence.','Original ideas are scored on later visits. The Compare view also replays the same evidence for simpler versions. A revision needs fresh evidence.')
patch('Oe.lab.pin=e,Oe.lab.pending=null', 'Oe.lab.pin=e,e!=null&&(Oe.lab.review.focus=null),Oe.lab.pending=null')
patch('o?"Test #"+o.id+', 'o?(o.compare?"Compare #":"Test #")+o.id+')

for path in ('index.html', 'naturalist.html'):
    Path(path).write_text(h, encoding="utf-8")
Path('previous.html').write_text(fallback, encoding="utf-8")
