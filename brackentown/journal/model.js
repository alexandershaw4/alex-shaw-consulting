var gt=[-222,-160,-103,-46,36,94,152,210],wt=[0,-46,-91,-141,-188,-230],Ef=["Harbour Walk","Fore Street","Queen Street","Station Road","St Mary\u2019s Road","North Lane"];var D1=[[0,1,-1,"surf beachbar spa dye"],[0,1,1,"sand shells snorkel picnic"],[0,4,-1,"inn aquarium netloft shipyard"],[0,4,1,"chowder auction fish diver"],[1,3,-1,"kiln tailor tea post florist"],[1,4,-1,"cloth bazaar spice"],[2,3,-1,"museum library theatre cafe news"],[3,3,1,"skydeck tramstop busker"],[2,5,-1,"wheel carousel"],[2,6,-1,"circus arcade hoops"],[2,5,1,"lemonade kite sweets"],[1,2,-1,"herbalist sawmill cabin"],[2,1,1,"berries camp mushroom"],[2,2,1,"pond treehouse"],[4,1,-1,"barn mill creamery orchard"],[4,2,-1,"grain apiary veg hen"],[3,5,-1,"lodge forge mine fossil"],[4,6,-1,"observatory climb crystal spring"]],su={},Ki=[];for(let n=0;n<wt.length;n++)for(let e=0;e<gt.length-1;e++)for(let t of[-1,1]){if(!n&&(!e||e===3||t===1&&![1,4].includes(e))||n===1&&e===3&&t===1)continue;let i=D1.find(([a,l,c])=>a===n&&l===e&&c===t)?.[3].split(" "),s=gt[e]+7.5,r=gt[e+1]-7.5-s,o=i?.length||Math.round(r/(n>2?10:10.6));for(let a=0;a<o;a++){let l=s+r/o*(a+.5),c=wt[n]+6.5*t,h=i?.[a],u={x:l,z:c,side:t,w:r/o,row:n,col:e,id:h,i:a};Ki.push(u),h&&(su[h]={x:l/10,z:(c-t*.97)/10,side:t,row:n})}}var Nn=(n,e=0,t=1)=>Math.max(e,Math.min(n,t)),Ri=n=>Nn(n)**2*(3-2*Nn(n)),xt=(n,e)=>2.6*Ri((-e-16)/11)+4.2*Ri((-e-61)/15)+2.6*Ri((-e-107)/18)+5.8*Ri((-e-156)/16)+1.7*Ri((-e-204)/11);function ru(n){let e=0;for(let t=1;t<wt.length;t++)Math.abs(wt[t]-n.z*10)<Math.abs(wt[e]-n.z*10)&&(e=t);return e}var U1={bay:["Old Harbour",0,0],market:["Fore Street",5,-46],reef:["West Beach",-130,0],port:["East Quay",68,0],pine:["Fernwood",-94,-70],city:["Town Centre",0,-112],farm:["The Allotments",-110,-188],ridge:["College Hill",144,-169],fair:["Starling Park",144,-91]},Qi=Object.fromEntries(Object.entries(U1).map(([n,[e,t,i]])=>[n,{name:e,id:n,x:t/10,z:i/10}])),dl=n=>Object.values(Qi).reduce((e,t)=>Math.hypot(n.x-e.x,n.z-e.z)<Math.hypot(n.x-t.x,n.z-t.z)?e:t).id,zt={forge:"Bram",lodge:"Jun",herbalist:"Fern",sawmill:"Alder",library:"Pip",busker:"Otis",cafe:"Lulu",post:"Mina",bazaar:"Sol",florist:"Clover",hoops:"Bert",sweets:"Mabel",barn:"Rufus",creamery:"Floss",inn:"Tilly",fish:"Finn",surf:"Bo",beachbar:"Sunny",garden:"Nell",pier:"Kit"},F1={ridge:[["mine","Copper Yard","Salvage copper","I sorted through the offcuts in the salvage yard.","find","copper",3,4],["observatory","Hill Observatory","Map the stars","I drew the sky through the great brass telescope.","study","star chart",0,5],["forge","Bram\u2019s forge","Work the bellows","Bram showed me how to shape a hot rivet.","craft","fitting",5,4],["lodge","College Lodge","Rest at the lodge","I put my boots by the stove and slept under a wool blanket.","sleep",null,0,8],["crystal","Glass Creek","Look for quartz","I waded along the edge of the quartz beds.","find","quartz",3],["fossil","Fossil Cut","Search for fossils","I split a thin layer of shale along its seam.","find","fossil",3],["spring","Silver Spring","Fill the flask","I filled my flask with cold mountain water.","drink"],["climb","Clock Tower","Climb the tower","I climbed the spiral staircase and rang the bell.","play","trail patch",0,5]],pine:[["cabin","Ranger Station","Survey the trees","I took bark rubbings for the ranger\u2019s log.","study","rubbing"],["sawmill","Alder\u2019s mill","Cut timber","Alder and I stacked a fresh batch of cedar boards.","work","timber",5],["treehouse","Canopy Hideout","Nap in the canopy","I fell asleep to the sound of leaves on the roof.","sleep",null,0,7],["herbalist","Fern\u2019s apothecary","Brew a tonic","Fern steeped a handful of leaves in a little copper pot.","drink","tonic"],["mushroom","Morel Hollow","Hunt for mushrooms","I checked the moss beneath the oldest pines.","find","morels",2],["berries","Bramble Patch","Pick berries","I picked a handful of blackberries and stained my fingers purple.","eat","berries"],["pond","Mirror Pond","Watch for kingfishers","I sat very still among the reeds.","find","bird sketch",2],["camp","Ember Camp","Trade campfire stories","I swapped stories with hikers around the fire.","meet","camp song"]],city:[["museum","Gallery of Tides","Curate a display","I arranged a little exhibition beside the whale skeleton.","study","exhibit"],["library","Lantern Library","Read with Pip","Pip found me an atlas with a map tucked in the back.","study","atlas"],["theatre","Lyric Theatre","Rehearse a show","I took a bow under the red velvet curtain.","work","playbill",6,5],["skydeck","Beacon House","Photograph the skyline","I took a panorama from the highest building in town.","study","panorama"],["tramstop","Central Station","Help at the station","I helped a family find the right platform.","work","ticket",4],["busker","Echo Square","Play with Otis","Otis kept a steady beat while I played a little melody.","play","melody",4,4],["news","The Gazette","Report a story","I helped the editor set type for tomorrow\u2019s front page.","work","gazette",5],["cafe","Lulu\u2019s caf\xE9","Have lunch","Lulu saved me a seat and a bowl of noodles.","eat"]],market:[["kiln","Ochre Kiln","Throw a clay pot","I turned a lump of clay into a cup on the wheel.","craft","cup",4,4],["tailor","Needle & Thread","Sew a satchel","I stitched a little pocket into a new bag.","craft","satchel",5],["tea","Jasmine Court","Drink jasmine tea","I sat in the courtyard with a pot of jasmine tea.","drink"],["post","Mina\u2019s post office","Sort the post","Mina taught me the postmarks of each street.","work","letter",4],["cloth","Loom Lane","Weave a ribbon","I wove a striped ribbon on a wooden loom.","craft","ribbon",3],["bazaar","Sol\u2019s bazaar","Trade at the stalls","Sol and I laid out a stall and counted the takings.","trade",null,3],["spice","Cinnamon Stall","Taste street food","I ate a bowl of warm spiced rice in the square.","eat","spice"],["florist","Clover\u2019s flowers","Arrange a bouquet","Clover showed me how to tie a bouquet in twine.","craft","bouquet",4]],fair:[["carousel","Painted Carousel","Ride the carousel","I rode the painted seahorse twice around the carousel.","play","brass ring",0,5],["wheel","Starling Wheel","Ride the big wheel","From the top of the wheel I could see the lights of town.","play","wheel stamp",0,6],["arcade","Regal Arcade","Play the arcade","I tried to beat the high score on the pinball machine.","find","prize token",5],["circus","Marigold Circus","Practise juggling","I managed to keep three oranges in the air.","work","circus badge",5,4],["kite","Kite Meadow","Fly a kite","A gust caught the tail and my kite rose above the park.","play","kite tail"],["lemonade","Lemon Drop","Drink lemonade","I took my lemonade with a sprig of mint.","drink"],["sweets","Mabel\u2019s treats","Try a toffee apple","Mabel dipped an apple into the warm toffee for me.","eat","toffee"],["hoops","Hoopla","Play ring toss","Bert lined up the bottles and handed me three rings.","find","plush bear",4]],farm:[["barn","Russet Barn","Feed the animals","Rufus and I filled the troughs and brushed the pony.","work","wool",4],["mill","Honeyfields Mill","Grind flour","I caught the soft flour in a linen sack.","craft","flour",4],["creamery","Buttercup Dairy","Make cheese","Floss let me turn a wheel of cheese in its mould.","craft","cheese",4],["orchard","Cider Orchard","Pick apples","I picked a crisp red apple from a low branch.","eat","apples"],["grain","Golden Acre","Harvest wheat","I tied the last sheaf of wheat and carried it in.","work","wheat",4],["apiary","Bee Garden","Collect honey","I lifted a frame and watched the bees dancing.","find","honey",4],["veg","Kitchen Garden","Tend vegetables","I watered the beans and lifted a bunch of carrots.","work","carrots",3],["hen","Hen House","Collect eggs","I looked beneath the straw in the nesting boxes.","find","eggs",3]],port:[["shipyard","Keel Works","Repair a boat","I sanded the gunwale of a little fishing boat.","craft","model boat",6,5],["netloft","Net Loft","Mend the nets","I threaded a netting needle between two frayed knots.","work","net",4],["inn","Tilly\u2019s inn","Stay at the inn","Tilly gave me the room overlooking the water.","sleep",null,0,8],["aquarium","Blue Hall","Study marine life","I drew the spirals in a moon jelly\u2019s bell.","study","jelly sketch"],["fish","Finn\u2019s landing","Fish off the quay","Finn and I watched the little float bobbing.","find","mackerel",4],["auction","Dock Exchange","Run a fish stall","I helped call out the prices at the morning auction.","trade",null,5],["diver","Pearl Dock","Dive for pearls","I explored the shallows beneath the pier.","find","pearl",5],["chowder","Chowder Cart","Cook a chowder","I tucked into a bowl of chowder with fresh bread.","eat","recipe"]],reef:[["surf","Bo\u2019s surf shack","Learn to surf","Bo helped me catch a long curling wave.","play","surf patch",0,5],["dye","Lagoon Colours","Mix blue dye","I mixed sea-blue pigment in a warm stone bowl.","craft","dye",3],["beachbar","Sunny\u2019s kiosk","Share a coconut","Sunny opened a coconut and handed me half.","drink","coconut"],["spa","Public Baths","Soak in the baths","I rested my feet in the warm pool.","sleep",null,0,7],["shells","Conch Beach","Collect shells","I looked for spiral shells along the tideline.","find","conch",3],["snorkel","West Reef","Snorkel the reef","I drifted over a kelp forest with my notebook ready.","find","reef sketch",2],["sand","Castle Sands","Build a sandcastle","I dug a moat and finished the last little turret.","craft","sand flag"],["picnic","Sunset Point","Unpack a picnic","I shared a picnic under the trees.","eat","postcard"]]},vt={};for(let[n,e]of Object.entries(F1)){let t=Qi[n];e.forEach(([i,s,r,o,a,l=null,c=0,h=3.2],u)=>{let d=u<4?-1:1;vt[i]={id:i,name:s,zone:n,...su[i],verb:r,story:o,kind:a,item:l,pay:c,secs:h}})}var ci=[["A boat for Kit","Build a little boat for the Old Jetty.",["sawmill","forge","shipyard","pier"]],["A feast for the bay","Bring fresh ingredients to the bakery.",["grain","mill","creamery","bakery"]],["The midnight show","Put together a show at the Lyric.",["camp","busker","circus","theatre"]],["The sea gallery","Make a marine exhibition in town.",["snorkel","aquarium","museum"]],["A letter from home","Deliver a bouquet and a letter to Jun.",["florist","post","lodge"]],["Fossil hunters","Give the museum a piece of the past.",["fossil","library","museum"]],["Festival of kites","Make a bright streamer and take it to the fair.",["dye","cloth","tailor","kite"]],["The travelling print","Take a picture of the bay to the paper.",["skydeck","dye","studio","news"]],["Nell\u2019s seedlings","Help Nell start a new garden.",["veg","herbalist","garden"]],["A sky full of stars","Make an illustrated guide for Pip.",["observatory","climb","library"]],["The seafood supper","Find ingredients for Tilly\u2019s guests.",["fish","spice","chowder","inn"]],["A happy birthday","Surprise Mabel with a handmade gift.",["kiln","apiary","sweets"]],["The coast trail","Follow the coast from beach to headland.",["west","east","tower","surf"]],["Coastal colours","Gather beach pigments and print a postcard.",["shells","dye","studio"]]].map(([n,e,t],i)=>({id:i,name:n,about:e,steps:t})),Rf=[["Starling lights","wheel"],["Lantern concert","busker"],["Harbour regatta","shipyard"],["Apple fair","orchard"],["Night market","bazaar"],["Bonfire songs","camp"],["Meteor watch","observatory"],["Sandcastle day","sand"],["Town print fair","studio"]],Xo=n=>{let e=7.5+n/7.5,t=Math.floor(e/24),[i,s]=Rf[t%Rf.length];return{name:i,id:s,index:t,active:e%24>=15&&e%24<23}};var Cf=(n,e)=>e;var Rr=38,Cr=Object.freeze({library:"read with Pip",forge:"worked the bellows",cafe:"had lunch at Lulu\u2019s caf\xE9",florist:"arranged a bouquet",barn:"fed the animals",netloft:"mended the nets",aquarium:"studied marine life",circus:"practised juggling",surf:"surfed with Bo"}),z1=Object.keys(Cr),fl=Object.freeze({day:"in daylight",rain:"in rain",rested:"when well rested",hungry:"when hungry",familiar:"after two previous meetings",library:"after reading with Pip",forge:"after working the bellows",cafe:"after lunch at Lulu\u2019s caf\xE9",florist:"after arranging a bouquet",barn:"after feeding the animals",netloft:"after mending the nets",aquarium:"after studying marine life",circus:"after juggling practice",surf:"after surfing with Bo"}),ft=Object.freeze(Object.fromEntries(Object.values(vt).flatMap(({id:n,kind:e})=>e==="find"?[[n,"search"]]:e==="trade"?[[n,"trade"]]:zt[n]?[[n,"help"]]:[])));function Pf(n){return Math.sin(n/15+.6)+.6*Math.sin(n/37-1.4)+.33*Math.sin(n/9)>.19}function Lf(n,e,t,i,s,r){let o=(7.5+n/7.5)%24,a={day:o>=6&&o<18,rain:r,rested:e.rest>=70,hungry:e.fuel<40,familiar:!!zt[s]&&(i[s]||0)>=2};for(let l of z1){let c=n-(t[l]??-1/0);a[l]=c>=0&&c<Rr}return a}function pl(n,e=n.plan?.id){return Lf(n.t,n.body,n.last,n.coast.met,e,Pf(n.t))}function If(n,e,t,i=n.body,s=n.last){return Lf(t,i,s,n.coast.met,e,Pf(n.t))}function B1(n,e){switch(n){case"mine":return e.forge?.98:.12;case"crystal":return e.rain?.94:.16;case"fossil":return e.library?.96:.18;case"mushroom":return e.rain?.96:.14;case"pond":return e.day&&!e.rain?.94:.14;case"arcade":return e.rested||e.cafe?.88:.17;case"hoops":return e.circus?.97:.13;case"apiary":return e.florist&&!e.rain?.96:.21;case"hen":return e.barn?.97:.12;case"fish":return e.netloft?.98:.13;case"diver":return e.aquarium&&e.day?.96:.22;case"shells":return e.rain?.94:.19;case"snorkel":return e.surf?.97:.18}}function ou(n,e,t=.5){let i=pl(n,e);switch(ft[e]){case"search":return .84*B1(e,i)+.16*t;case"trade":return e==="auction"?i.netloft?.93:.12:i.florist&&!i.rain?.94:.14;case"help":return Math.min(.94,.08+(i.familiar?.48:0)+(i.hungry?.26:0)+(i.florist&&e!=="florist"?.53:0));default:return t}}function kf(n,e,t,i){let s=n.coast,r=ft[e.id];if(r!=="help"&&r!=="trade")return;let o=zt[e.id];if(!t){i(n,r==="help"?"No extra help from "+o+" this time.":"My item sold at "+e.name+" for the usual price.","outing");return}if(r==="help"&&s.provisions<3){s.provisions++,i(n,o+" packed me a lunch for the road.","friend");return}let a=r==="help"?1:3;s.cash+=a,s.earned+=a,i(n,r==="help"?o+" gave me a coin towards lunch.":"A buyer at "+e.name+" paid me three extra coins.",r==="help"?"friend":"outing")}function ml(n,e){let t=ru(n),i=ru(e),s=[],r=n;function o(c,h){Math.hypot(c-r.x,h-r.z)<1e-7||(r={x:c,z:h},s.push(r))}let a=(wt[t]+(t?Math.sign(n.z*10-wt[t])*3.68:0))/10,l=(wt[i]+(i?Math.sign(e.z*10-wt[i])*3.68:0))/10;if(o(r.x,a),t!==i){let c=1e6,h=0;for(let u=0;u<gt.length;u++)for(let d of[-3.6,3.6]){let f=(gt[u]+d)/10,v=Math.abs(n.x-f)+Math.abs(e.x-f)+.01*Math.abs(e.x-f);v<c&&(h=f,c=v)}o(h,a),o(h,l)}return o(e.x,l),o(e.x,e.z),s.length?s:[{x:e.x,z:e.z}]}function gl(n,e,t){let i=0;for(let s of e)i+=Math.hypot(s.x-n.x,s.z-n.z),n=s;return{d:i,walk:i,dt:i/t}}var Pr=n=>n<=0||n>=1?0:-n*Math.log2(n)-(1-n)*Math.log2(1-n);function _i(n,e,t){let i=e+"-"+t,[s,r]=n.coast.evidence[i]||[1,1],o=s+r,a=s/o,l=Pr(a)-a*Pr((s+1)/(o+1))-(1-a)*Pr(s/(o+1)),c=n.coast.theories?.[e];if(!c)return{key:i,phase:t,p:a,n:o,ig:l,base:a};let h=1/(1+Math.exp(-c.logOdds)),u=c[t],d=(1-h)*a+h*u,f=Pr(d)-h*Pr(u)-(1-h)*Pr(a);return{key:i,phase:t,p:d,n:o,ig:Math.max(0,f)+(1-h)*l,base:a,w:h,alt:u}}function Nf(n,e,t,i){let{key:s,phase:r,base:o,p:a,w:l,alt:c}=t,h=n.coast.theories?.[e];if(h){let d=f=>i?Math.log(f):Math.log1p(-f);h.logOdds+=d(c)-d(o),h.n++,h.last={phase:r,success:i,p:a,base:o,alt:c,before:l,after:1/(1+Math.exp(-h.logOdds)),t:n.t,error:Number(i)-a},n.coast.lastTest=e}let u=n.coast.evidence[s]??=[1,1];return u[i?0:1]++,_i(n,e,r).p}var ks={...fl,win:"after a success here",kindness:"after receiving help",trade:"after selling something"},Of=Object.keys(ft),Df=Of.filter(n=>ft[n]==="help"),V1=n=>n==="neighbours"?Df:[n],lu=n=>n==="neighbours"?"help":ft[n],$i=n=>n==="neighbours"?"Around town":vt[n].name,Uf=n=>(["pearl","fossil","reef sketch","bird sketch","prize token","plush bear","conch"].includes(vt[n].item)?"a ":"")+vt[n].item,Ir=n=>lu(n)==="help"?n==="neighbours"?"help from a neighbour":"help from "+zt[n]:ft[n]==="trade"?"a better sale price":"finding "+Uf(n),H1=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),Lr=n=>n>0&&n<1?-n*Math.log2(n)-(1-n)*Math.log2(1-n):0,X1=n=>1/(1+Math.exp(-n)),Go=n=>X1(n.logOdds),Ls=n=>n.status==="Testing"||n.status==="Supported",G1=n=>{let e=mossMinutes(n);return"Day "+(1+Math.floor(e/1440))+" \xB7 "+String(Math.floor(e/60)%24).padStart(2,"0")+":"+String(e%60).padStart(2,"0")},es=n=>Math.round(100*n)+"%",cu=(n,e)=>n.lab?.rules.filter(t=>Ls(t)&&(t.target===e||t.target==="neighbours"&&ft[e]==="help"))||[];function hu(n,e){let t=n.lab;t.recent.unshift(e),t.recent.length=Math.min(8,t.recent.length),n.log.unshift({t:n.t,msg:e,tag:"discovery"}),n.log.length=Math.min(72,n.log.length)}function hi(n){return n.lab||(n.lab={enabled:!0,total:0,trials:0,retired:0,closed:0,revision:0,pin:null,active:null,pending:null,doneAt:-100,askedAt:-100,asked:0,record:[],rules:[],recent:[],seen:[],baseline:{},nextTry:0,lastTarget:{},lastHelp:-100,lastTrade:-100}),n.lab}function Ff(n,e,t,i=n.t){let s=n.lab;return{...t,win:s?.lastTarget[e]?.yes===!0,kindness:i-(s?.lastHelp??-100)<Rr,trade:i-(s?.lastTrade??-100)<Rr}}var uu=(n,e)=>Ff(n,e,pl(n,e)),yl=(n,e,t,i=n.body,s=n.last)=>Ff(n,e,If(n,e,t,i,s),t);function bl(n,e,t=n.t){if(ft[e]==="search")return _i(n,e,(7.5+t/7.5)%24>=6&&(7.5+t/7.5)%24<18?"day":"night").p;let[i,s]=n.lab?.baseline[e]||[1,1];return i/(i+s)}var du={and:(n,e)=>n&&e,or:(n,e)=>n||e,xor:(n,e)=>n!==e,andnot:(n,e)=>n&&!e},W1={and:" and ",or:" or ",xor:" or, exclusively, ",andnot:" but not "},Nt=n=>typeof n=="string"?[n]:[...Nt(n.a),...Nt(n.b)],Is=(n,e)=>typeof n=="string"?!!e[n]:du[n.op](Is(n.a,e),Is(n.b,e)),Ps=(n,e=!1)=>typeof n=="string"?ks[n]:(e?"(":"")+Ps(n.a,!0)+W1[n.op]+Ps(n.b,!0)+(e?")":"");function au(n){let e=Nt(n).sort(),t=[];for(let i=0;i<1<<e.length;i++)t.push(+Is(n,Object.fromEntries(e.map((s,r)=>[s,!!(i&1<<r)]))));return e.join("+")+":"+t.join("")}var Ci=n=>(n.target==="neighbours"?"Neighbours may offer help":ft[n.target]==="help"?zt[n.target]+" may offer help":ft[n.target]==="trade"?"I might get a bonus":"I might find "+Uf(n.target))+(n.sign>0?" more often ":" less often ")+Ps(n.expr)+".",Wo=(n,e=0)=>typeof n=="string"?Object.hasOwn(ks,n):e<3&&!!n&&Object.hasOwn(du,n.op)&&Wo(n.a,e+1)&&Wo(n.b,e+1),vl=[];for(let n of[.05,.28,.54])for(let e of[.46,.72,.95])if(e-n>=.33)for(let t of[0,.52])vl.push([n,e,t]);
// Inserted inside Naturalist's simulation closure. lu maps a target to its domain.
const mossTrust = (() => {
  const origins = ["Moss", "Qwen"];
  const domains = ["search", "trade", "help"];
  const maxPerRule = 8;
  const neutralCount = 24;
  const valid = p => Number.isFinite(p) && p >= 0 && p <= 1;

  // Report untrimmed log-score differences. Only the prior adjustment uses
  // clipped scores and neutral pseudo-observations to temper sparse evidence.
  function stats(state, origin, domain) {
    const group = state.lab?.trust?.groups?.[origin + "/" + domain];
    const n = group?.n || 0;
    const mean = n ? group.bits / n : 0;
    const change = n ? group.trimmedBits / (n + neutralCount) : 0;
    const factor = Math.min(1.25, Math.max(0.8, 2 ** change));
    return {origin, domain, n, mean, factor};
  }

  function prior(state, origin, target, defaultPrior) {
    const domain = lu(target);
    if (!origins.includes(origin) || !domains.includes(domain)) return defaultPrior;
    const {factor} = stats(state, origin, domain);
    if (factor === 1) return defaultPrior;
    const adjusted = defaultPrior * factor;
    return adjusted / (1 - defaultPrior + adjusted);
  }

  // Called only for live, original proposals before learning the target outcome.
  // Imported and replayed evidence never contributes. A long-lived rule gets
  // at most eight prospective forecasts, even if it has hundreds of visits.
  function observe(state, rule, alt, base, yes) {
    const {origin, target, id} = rule;
    const domain = lu(target);
    if (!origins.includes(origin) || !domains.includes(domain) ||
        !Number.isSafeInteger(id) || !Number.isFinite(state.t) ||
        !valid(alt) || !valid(base) || typeof yes !== "boolean") return;

    const trust = state.lab.trust ??= {groups: {}, counts: {}};
    if ((trust.counts[id] || 0) >= maxPerRule) return;
    const key = origin + "/" + domain;
    const group = trust.groups[key] ??= {n: 0, bits: 0, trimmedBits: 0};
    const trim = value => Math.min(1, Math.max(-1, value));

    // One physical outcome per simulation time. Pool same-source predictions
    // first, replacing the provisional score if another rule covers this event.
    if (!group.last || state.t > group.last.t) {
      group.last = {t: state.t, ids: [], sum: 0, bits: 0};
      group.n++;
    }
    const last = group.last;
    if (state.t !== last.t || last.ids.includes(id)) return;
    last.ids.push(id);
    last.sum += alt;
    const prob = p => Math.max(1e-12, yes ? p : 1 - p);
    const bits = Math.log2(prob(last.sum / last.ids.length) / prob(base));
    group.bits += bits - last.bits;
    group.trimmedBits += trim(bits) - trim(last.bits);
    last.bits = bits;

    // IDs are unique within a life. Pruning leaves aggregate evidence intact.
    if (!(id in trust.counts) && Array.isArray(state.lab.rules)) {
      const kept = new Set(state.lab.rules.map(r => r.id));
      for (const old of Object.keys(trust.counts)) {
        if (!kept.has(Number(old))) delete trust.counts[old];
      }
    }
    trust.counts[id] = (trust.counts[id] || 0) + 1;
  }

  function summary(state) {
    return origins.flatMap(origin => domains.map(domain => stats(state, origin, domain)));
  }

  return {prior, observe, summary};
})();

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

function Ml(n,e,t,i=1,s="Moss",r="A new link to test."){let o=hi(n);if(!Object.hasOwn(ft,e)&&e!=="neighbours"||!Wo(t)||![1,-1].includes(i))return!1;let a=Nt(t);if(a.length>4||new Set(a).size!==a.length||a.includes(e)||a.includes("familiar")&&e!=="neighbours"&&!zt[e])return!1;let l=e+"|"+au(t)+"|"+i;if(o.seen.includes(l)||o.rules.some(f=>f.key===l)||o.rules.filter(f=>Ls(f)&&f.target===e).length>=3)return!1;let c=o.rules.filter(f=>f.status==="Testing");if(c.length>=6){let f=c.filter(v=>v.id!==o.pin&&v.id!==o.active&&v.id!==o.pending?.id).sort((v,b)=>v.t-b.t)[0];if(!f)return!1;f.status="Inconclusive",o.closed++}let h=mossTrust.prior(n,s,e,.32*Math.pow(.78,a.length-1)),u={prior:h,id:++o.total,key:l,origin:s,target:e,expr:t,sign:i,t:n.t,reason:r,n:0,when:null,on:[0,0],off:[0,0],last:null,modes:vl.map(()=>[1/vl.length,.5]),logOdds:Math.log(h/(1-h)),history:[h],status:"Testing",deliberate:0};o.rules.unshift(u),o.seen.push(l),o.seen.length>1200&&o.seen.shift();let d=o.rules.filter(f=>!Ls(f)).slice(32);return o.rules=o.rules.filter(f=>!d.includes(f)),o.revision++,o.lastId=u.id,o.doneAt=n.done,mossReview.add(n,u),hu(n,(s==="Qwen"?"Qwen suggested a test. ":"I have an idea. ")+Ci(u)),u}function zf(n,e,t){let i=Is(n.expr,e),s=i===(n.sign===1),r=n.when==null?0:Math.exp(-(t-n.when)/130),o=0,a=n.modes.map(([l,c],h)=>{let[u,d,f]=vl[h],v=r*f,b=v*c+(1-v)*(s?d:u);return o+=l*(.06+.88*b),b});return{p:o,on:i,z:a}}function qo(n,e,t,i,s=bl(n,e,i)){let r=cu(n,e);if(!r.length)return{p:s,baseWeight:1,ig:0,models:[]};let o=r.map(h=>({r:h,...zf(h,t,i),odds:Math.exp(Math.min(60,h.logOdds))})),a=1,l=s,c=Lr(s);for(let h of o)a+=h.odds,l+=h.odds*h.p,c+=h.odds*Lr(h.p);return l/=a,{p:l,baseWeight:1/a,ig:Math.max(0,Lr(l)-c/a),models:o}}function Zo(n,e,t,i,s){let r=hi(n),{p:o,models:a}=qo(n,e,t,n.t,i),l=u=>s?u:1-u,c=n.plan?.probe?.final?n.plan.probe.id:null,h={id:e,t:n.t,x:t,yes:s,p:o,base:i,error:Number(s)-o,surprise:-Math.log2(l(o)),intentional:c};for(let u of a){let{r:d,z:f,on:v}=u,b=Go(d),g=v?d.on:d.off;if(n.lab.review&&!d.reducedFrom)mossTrust.observe(n,d,u.p,i,s);g[0]+=Number(s),g[1]++,d.n++,d.when=n.t,d.logOdds+=Math.log(l(u.p))-Math.log(l(i));let p=Go(d);d.history.push(p),d.history.length>64&&d.history.shift();for(let L=0;L<f.length;L++){let w=l(.06+.88*f[L]);d.modes[L]=[d.modes[L][0]*w/l(u.p),f[L]*l(.94)/w]}let E=d.id===c;E&&(d.deliberate++,r.trials++,r.nextTry=n.done+2),d.last={place:$i(e),when:G1(n.t),condition:v,success:s,p:o,base:i,alt:u.p,before:b,after:p,deliberate:E,error:h.error,t:n.t};let M=d.status,T=Math.min(d.on[1],d.off[1]);p<.065&&d.n>=4&&T>0?(d.status="Retired",r.retired++):T>=2&&p>=.83||M==="Supported"&&p>.55?d.status="Supported":d.n>=20&&p<.83&&T>=2||d.n>=16&&T===0?(d.status="Inconclusive",r.closed++):d.status="Testing",(E||M!==d.status)&&hu(n,$i(e)+" \xB7 "+(s?"success":"no luck")+". I predicted "+es(o)+". Support for idea "+d.id+" moved from "+es(b)+" to "+es(p)+"."+(M!==d.status?" "+d.status+".":"")),!Ls(d)&&r.pin===d.id&&(r.pin=null)}if(ft[e]!=="search"){let u=r.baseline[e]??=[1,1];u[s?0:1]++}return ft[e]==="help"&&s&&(r.lastHelp=n.t),ft[e]==="trade"&&(r.lastTrade=n.t),r.lastTarget[e]={yes:s,t:n.t},r.record.push(h),r.record.length>280&&r.record.shift(),mossReview.observe(n,h),r.revision++,o}var q1=(n,e)=>n.lab.record.filter(t=>e==="neighbours"?ft[t.id]==="help":e===t.id);function Bf(n,e,t){let i=n.lab,s=[...Of,"neighbours"],r=new Map(e.map((o,a)=>[o.id,a]));return s.map(o=>{let a=q1(n,o),l=a.at(-1),c=cu(n,o),h=o==="neighbours"?Math.min(...Df.map(b=>r.get(b)??99)):r.get(o)??99,u=a.slice(-6).reduce((b,g)=>b+Math.max(0,g.surprise-.85),0),d=a.some(b=>b.yes)&&a.some(b=>!b.yes),f=l?Math.exp((l.t-n.t)/170):0,v=1.32/(1+h/12)+Math.min(1.3,u*.45)+f*.36+(d?.44:0)-c.length*1.28;return ft[o]==="search"&&(v+=.44),lu(o)==="help"&&(v+=o==="neighbours"?a.length>=2?.98:-.9:-.52),ft[o]==="trade"&&!Object.keys(n.coast.bag).length&&(v-=2),(c.length>=2||i.rules.some(b=>b.target===o&&b.status==="Supported"))&&(v-=3),t==="Qwen"&&c.some(b=>b.origin==="Qwen")&&(v-=1),{id:o,data:a,score:v}}).sort((o,a)=>a.score-o.score)}function Vf(n,e){let t=[0,0],i=[0,0];for(let o of n){let a=Is(e,o.x)?t:i;a[0]+=Number(o.yes),a[1]++}let s=o=>(o[0]+1)/(o[1]+2),r=s(t)-s(i);return{on:t,off:i,d:r,both:Math.min(t[1],i[1]),strength:Math.abs(r)*Math.sqrt(Math.min(t[1],i[1]))}}function Hf(n,e){let{id:t,data:i}=e,s=Object.keys(ks).filter(o=>o!==t&&(o!=="familiar"||t==="neighbours"&&i.length>=2)&&(o!=="win"||t!=="neighbours"&&i.length)&&(o!=="trade"||n.coast.trades)&&(o!=="kindness"||n.lab.lastHelp>0)),r=n.lab.rules.filter(o=>o.target!==t&&o.n>=2&&Go(o)>.5&&Ls(o)&&typeof o.expr!="string"&&Nt(o.expr).length<=3&&!Nt(o.expr).includes(t)&&(!Nt(o.expr).includes("familiar")||t==="neighbours"||zt[t])).slice(0,2).map(o=>o.expr);return[...s,...r].map(o=>{let a=Vf(i,o),l=Object.hasOwn(Cr,o)&&t!=="neighbours"?1/(1+H1(vt[t],vt[o])*.13):0,c=n.lab.rules.filter(d=>d.target===t&&Nt(d.expr).some(f=>Nt(o).includes(f))).length,h=n.lab.rules.some(d=>d.status==="Supported"&&au(d.expr)===au(o)),u=a.strength+l*.62+(h?.36:0)+(o==="familiar"?.17:0)+(typeof o=="object"?.22:0)-.24*c;return{expr:o,...a,score:u}}).sort((o,a)=>a.score-o.score)}function Xf(n){let{id:e,data:t}=n,i=t.at(-1);return i?"On my last visit to "+$i(i.id)+" I expected a "+es(i.p)+" chance and "+(i.yes?"succeeded.":"came up empty.")+" I can test this idea on future visits.":"No trials yet. I can compare two routes using the places on my map."}function fu(n,e=[],t=!1){let i=hi(n);if(!t&&(!i.enabled||n.curiosity<=0||n.done-i.doneAt<7))return;let s=i.rules.filter(o=>o.status==="Testing").length;if(!t&&s>=3&&n.done-i.doneAt<30)return;let r=Bf(n,e,"Moss");for(let o of r){let{id:a,data:l}=o,c=Hf(n,o),h=c.filter(d=>d.expr!=="day"||lu(a)!=="search").map(d=>({...d,sign:d.both&&d.d<0?-1:1}));if(i.total>=2){for(let d of c.slice(0,6))for(let f of c.slice(0,7))if(!Nt(d.expr).some(v=>Nt(f.expr).includes(v)))for(let v of Object.keys(du)){let b={a:d.expr,b:f.expr,op:v},g=Vf(l,b),p=i.total%3===2&&v===["and","or","xor","andnot"][Math.floor(i.total/3)%4]?.48:0,E=g.strength+.39*(d.score+f.score)-.19+p;h.push({expr:b,score:E,sign:g.d<0&&g.both?-1:1})}}h.sort((d,f)=>f.score-d.score);let u=Xf(o);for(let d of h){let f=Ml(n,a,d.expr,d.sign,"Moss",u);if(f)return f}}}function Gf(n,e,t=!1){let i=hi(n);if(!t&&(!i.enabled||n.curiosity<=0||n.done-i.askedAt<7||i.rules.filter(d=>d.status==="Testing"&&d.origin==="Qwen").length>=2))return;let s=Bf(n,e,"Qwen")[0],{id:r,data:o}=s,a=n.curiosity*(.24+Math.max(0,s.score)*.22)/(1+.45*i.rules.filter(d=>d.status==="Testing").length);if(!t&&a<.19+(i.pending?.expected||0))return;let l=Hf(n,s),c=[...l.slice(0,3)];for(let d of[!1,!0])for(let f of l.filter(v=>!!Cr[v.expr]===d&&!c.includes(v)).slice(0,2))c.push(f);let h=c.slice(0,7).map((d,f)=>({id:"f"+f,label:Ps(d.expr),summary:d.both?d.on.join("/")+" vs "+d.off.join("/"):"",expr:d.expr})),u=o.length?o.filter(d=>d.yes).length+" successes in "+o.length+" visits. Counts compare presence vs absence.":"No trials yet. Propose a test.";return{kind:"structure",subject:r,target:Ir(r)+" at "+$i(r),evidence:u,options:h,base:"Look for a new relationship.",why:Xf(s),value:a}}function Wf(n,e,t){if(!t||e?.kind!=="structure"||!["single","and","or","xor","andnot"].includes(t.op)||![1,-1].includes(t.sign))return!1;let i=a=>e.options.find(l=>l.id===a)?.expr,s=i(t.a),r=i(t.b);if(!s||(t.op==="single"?t.b!==null:!r||t.a===t.b))return!1;let o=t.op==="single"?s:{op:t.op,a:s,b:r};return Ml(n,e.subject,o,t.sign,"Qwen",e.why)}function Z1(n,e){let t=Nt(n.expr).filter(i=>Object.hasOwn(Cr,i)&&i!==e);return[[e],...t.map(i=>[i,e]),...t.flatMap(i=>t.filter(s=>s!==i).map(s=>[i,s,e]))]}function xl(n,e,t,i){let s=n.t,r={...n.body},o=n.pos,a={...n.last};for(let l of e){if(s-(a[l]??-1e3)<11)return;let c=vt[l],h=gl(o,ml(o,c),n.pace);if(s+=h.dt+c.secs,t(r,h.dt,h.walk),t(r,c.secs,0,c.kind==="sleep"),Math.min(r.fuel,r.rest,r.water)<22||r.company<14)return;if(l===e.at(-1))return{t:s,x:yl(n,l,s,r,a)};r=i(r,l,!1,s),o=c,a[l]=s}}function j1(n,e,t,i){let s=n.lab,r=s.intention,o=e[0];if(s.intention=null,!o||n.gift||n.coast.requested||s.pin||s.pending||Math.min(n.body.fuel,n.body.water,n.body.rest)<32)return!1;if(r){let f=e.find(b=>b.id===r.to),v=s.rules.find(b=>b.id===r.rule);return!f||v?.status!=="Supported"||f.net+1.65<o.net||!xl(n,[f.id],t,i)?!1:(f.net+=1.65,f.pref+=1.65,f.learned=v.id,f.reason="Following through on idea #"+v.id+". "+Ci(v),e.sort((b,g)=>g.net-b.net),!0)}let a=o.id;if(ft[a]!=="search")return!1;let l;for(let f of cu(n,a).filter(v=>v.status==="Supported")){let v=xl(n,[a],t,i);if(v)for(let b of Nt(f.expr).filter(g=>Object.hasOwn(Cr,g))){let g=e.find(T=>T.id===b);if(!g)continue;let p=xl(n,[b,a],t,i);if(!p||Is(f.expr,p.x)===Is(f.expr,v.x))continue;let E=qo(n,a,p.x,p.t).p,M=(E-o.p)*Math.max(1,o.net)-.035*(p.t-v.t);M>.08&&(!l||M>l.gain)&&(l={a:g,r:f,gain:M,p:E})}}if(!l)return!1;let{a:c,r:h,gain:u,p:d}=l;return c.pref+=o.net+u-c.net,c.net=o.net+u,c.learned=h.id,c.reason="Using idea #"+h.id+" to improve the chance at "+$i(a)+" from "+es(o.p)+" to "+es(d)+".",s.intention={to:a,rule:h.id},s.lastId=h.id,s.applied=(s.applied||0)+1,hu(n,c.reason),e.sort((f,v)=>v.net-f.net),!0}function qf(n,e,t,i){let s=hi(n),r=s.pending;if(s.active=null,j1(n,e,t,i)||(s.pending=null,!e.length||!s.enabled||n.curiosity<=0)||(fu(n,e),n.coast.requested||n.gift||n.done<s.nextTry&&!r&&!s.pin||Math.min(n.body.fuel,n.body.rest,n.body.water)<30))return;let o=new Map(e.map(p=>[p.id,p])),a=e[0],l=mossReview.plan(n,e,t,i,r);for(let p of s.rules){let E=s.pin===p.id;if(r?.compare&&l||p.status!=="Testing"&&!(E&&Ls(p)))continue;let M=Go(p);for(let T of V1(p.target))if(!(ft[T]==="trade"&&!Object.values(n.coast.bag).some(L=>L>0)))for(let L of Z1(p,T)){let w=o.get(L[0]);if(!w)continue;let N=xl(n,L,t,i);if(!N)continue;let{t:R,x:y}=N,x=bl(n,T,R),{p:P,on:U}=zf(p,y,R),C=x*(1-M)+P*M,D=Math.max(0,Lr(C)-(1-M)*Lr(x)-M*Lr(P)),Z=(U?p.on:p.off)[1],X=(U?p.off:p.on)[1],re=r?.id===p.id&&L.join()===r.remaining.join(),ee=Z<X?.65:Z===X?.23:-Math.min(.75,(Z-X)*.32),$=.55/Math.sqrt(1+Z)+ee+(Z===0&&U?.28:0),j=(E?1.4:0)+(re?2.45:0)+(p.origin==="Qwen"&&p.deliberate<2?.62:0),F=.42*w.net+.14*(o.get(T)?.net||0)+n.curiosity*(.67+Math.min(1.75,15*D)+$+j)-.022*(R-n.t);(!l||F>l.value)&&(l={value:F,a:w,r:p,steps:L,bits:D,on:U,base:x,alt:P})}}if(!l||l.value<a.net)return;let{a:c,r:h,steps:u,bits:d,on:f,base:v,alt:b}=l,g={id:h.id,final:u.length===1,route:u,expected:d,condition:f,base:v,alt:b,alternative:a.id,...l.compare?{compare:l.compare}:{}};c.probe=g,c.reason=l.compare?"Compare #"+h.id+" · "+Ps(h.expr)+" vs "+l.compare.expr:"Test #"+h.id+" · "+Ci(h),c.pref+=l.value-c.net,c.net=l.value,s.active=h.id,s.lastId=h.id,g.final||(s.pending={id:h.id,remaining:u.slice(1),expected:d,compare:!!l.compare}),e.sort((p,E)=>E.net-p.net),s.revision++}function Zf(n){let e=hi(n),t=n.plan?.probe,i=e.enabled&&n.curiosity>0,s=pl(n),r=e.rules.map(o=>{let a=t?.id===o.id,l=Ci(o),c=Ps(o.expr),h=$i(o.target),u="";return!a&&n.plan?.learned===o.id?u=n.plan.reason:a?(u="Test "+(t.condition?"with":"without")+" the condition. The idea predicts "+es(t.alt)+" success, the baseline "+es(t.base)+".",t.alternative!==n.plan.id&&(u+=" I changed course"+(vt[t.alternative]?" from "+$i(t.alternative):"")+" to try this.")):o.status==="Testing"?u=i?(o.target==="neighbours"?"Visit a neighbour":"Try "+h)+(o.on[1]===o.off[1]?" with and without the condition.":o.on[1]<o.off[1]?" with the condition present.":" without the condition."):"Active tests paused. Ordinary visits still count.":o.status==="Supported"?u="I use this link when choosing where to go. New evidence could still change my mind.":o.status==="Retired"?u="The baseline predicted these outcomes better. I stopped using this idea.":u="I set this idea aside without a verdict.",{id:o.id,origin:o.origin,title:l,target:h,outcome:Ir(o.target),cue:c,factors:typeof o.expr=="string"?[c]:[Ps(o.expr.a,!0),Ps(o.expr.b,!0)],operator:typeof o.expr=="string"?"SINGLE":o.expr.op==="andnot"?"AND NOT":o.expr.op.toUpperCase(),positive:o.sign>0,latent:!0,status:o.status,weight:Go(o),history:o.history,on:o.on,off:o.off,n:o.n,plan:u,reason:o.reason,expected:a?t.expected:null,last:o.last,route:a?t.route.map($i):[],chosen:a}});return{revision:e.revision,enabled:e.enabled,speed:n.speed,paused:n.paused,live:r.filter(Ls).length,applied:e.applied||0,closed:e.closed,weather:(s.day?"Day":"Night")+" \xB7 "+(s.rain?"Rain":"Dry"),total:e.total,retired:e.retired,supported:r.filter(o=>o.status==="Supported").length,trials:e.trials,activeId:t?.id??e.lastId??null,pin:e.pin,mission:i?"Moss is looking for something to investigate.":"Tests paused. Moss can still learn from ordinary visits.",rules:r,recent:e.recent}}var Pi=[["Pond edge",-1.49,-.296,.427,.94,.01],["The stone border",-1.245,-.157,1.042,.49,-.168],["Purple tulips",-.688,-.103,1.33,.468,-.197],["The flower bed",-.013,-.105,1.31,-.046,-.218],["The white tulips",.74,-.13,1.26,-.47,-.193],["Terracotta pots",1.674,-.179,.82,-1.154,-.145]],jf=[{index:0,offset:0,visible:[321,246,320,175,227,235,222,219,226,231,228,223,319,170,247,336,337,341,317,174,213,281,225,232,233,251,245,248,249,252,253,322,338,339]},{index:0,offset:-.194,visible:[92,320,321,336,175,227,112,235,231,223,133,228,319,135,246,148,337,323,327,168,174,317,318,172,194,230,247,248,249,322,324,338,339,340,341,350]},{index:0,offset:.194,visible:[208,282,259,307,298,336,320,231,229,235,219,281,230,223,228,319,246,247,236,232,251,245,248,249,253,255,263,276,277,278,308,309,311,322,338,339]},{index:1,offset:0,visible:[223,319,321,214,229,235,320,231,230,228,174,175,322,318,169,171,232,282,252,248,246,247,250,253,370,309,310,323,336,337,343,339,341,342,344,345,346,349]},{index:1,offset:-.194,visible:[139,322,320,223,148,228,231,317,318,321,323,172,169,171,180,181,187,192,350,351,227,246,250,324,327,336,337,343,339,341,342,344,345,346,349,352,358,359,360,364]},{index:1,offset:.194,visible:[223,319,173,214,229,219,235,320,322,231,281,228,169,258,283,279,232,282,252,307,248,246,247,250,253,370,255,276,263,284,373,308,309,310,374,375,336,337,338,339,343,344,345,346]},{index:2,offset:0,visible:[267,285,235,139,474,221,258,476,229,232,283,234,282,231,228,477,279,290,305,284,291,246,248,373,250,310,255,276,292,293,478,314,479,309,315,313,370,536]},{index:2,offset:-.194,visible:[223,319,474,476,221,235,132,236,283,282,231,320,162,322,171,163,169,215,279,232,251,284,291,246,248,373,309,254,293,306,308,536,311,479,315,321,338,339,343,344,370,371,374]},{index:2,offset:.194,visible:[30,209,285,289,471,275,303,474,221,287,229,132,282,283,477,280,234,290,232,284,292,245,291,267,257,276,466,293,478,480,499,314,479,309,311,313,315,470,485,503]},{index:3,offset:0,visible:[288,287,143,285,229,267,214,216,225,133,130,223,231,272,280,236,477,320,319,322,474,282,215,290,243,305,249,292,309,254,291,293,306,480,311,313,314,315,336,337,345,475]},{index:3,offset:-.194,visible:[288,287,231,225,133,223,280,283,477,173,320,319,170,322,474,318,324,323,327,282,341,305,249,292,309,291,293,306,480,315,311,314,336,337,340,373,345,344,479,349,370,372,375,478]},{index:3,offset:.194,visible:[265,470,287,229,233,285,258,289,213,267,214,203,216,225,231,133,223,272,145,283,220,221,280,238,243,242,290,245,249,292,253,275,477,471,302,304,306,480,313,314,475]},{index:4,offset:0,visible:[265,224,211,258,213,222,132,289,262,266,263,272,470,285,223,171,318,323,267,279,238,243,274,251,275,471,306,313,255,280,290,299,302,303,304,311,322,343,341,344]},{index:4,offset:-.194,visible:[224,230,263,272,470,285,223,171,287,324,255,267,233,236,274,251,471,275,306,313,259,280,290,291,292,293,302,304,314,499,315,322,325,477,343,347,475,478,378,476,511]},{index:4,offset:.194,visible:[100,265,219,207,210,261,213,464,258,222,259,289,220,266,263,272,470,267,170,208,255,279,271,238,240,242,243,274,280,275,252,295,469,299,301,302,303,304]},{index:5,offset:0,visible:[60,61,62,63,80,86,219,218,212,261,225,262,232,266,256,305,255,268,267,269,270,271,467,275,289,288,294,297,299,300,301,304,429,310,316,322,469,468,464,470,483,484]},{index:5,offset:-.194,visible:[62,63,232,262,248,299,255,265,266,267,268,269,270,271,467,276,289,469,297,300,301,302,303,468,429,316,471,499,464,470,472,477,481,483,484,488,492,500,504,511]},{index:5,offset:.194,visible:[60,63,62,79,80,86,217,208,213,211,218,258,214,261,232,262,263,242,256,241,257,299,255,268,270,267,269,271,288,294,295,297,300,301,429,322]}],Yf={30:0,60:0,61:1,62:0,63:1,79:0,80:0,86:0,92:0,100:0,112:0,130:1,132:0,133:0,135:0,139:0,143:0,145:0,148:0,162:1,163:1,168:0,169:1,170:1,171:1,172:0,173:0,174:1,175:0,180:1,181:0,187:0,192:0,194:0,203:0,207:0,208:0,209:0,210:1,211:0,212:1,213:0,214:0,215:1,216:0,217:0,218:0,219:0,220:0,221:0,222:1,223:0,224:0,225:1,226:1,227:1,228:1,229:1,230:1,231:1,232:1,233:0,234:1,235:1,236:0,238:1,240:0,241:0,242:0,243:0,245:0,246:1,247:0,248:0,249:0,250:0,251:0,252:0,253:0,254:0,255:1,256:0,257:1,258:1,259:1,261:0,262:0,263:0,265:0,266:0,267:1,268:1,269:1,270:0,271:0,272:0,274:1,275:0,276:1,277:0,278:0,279:0,280:0,281:0,282:0,283:0,284:0,285:1,287:0,288:0,289:0,290:0,291:0,292:0,293:0,294:0,295:0,297:0,298:1,299:0,300:0,301:0,302:1,303:0,304:1,305:0,306:0,307:0,308:0,309:0,310:0,311:0,313:0,314:0,315:0,316:0,317:1,318:0,319:0,320:1,321:1,322:1,323:1,324:1,325:1,327:1,336:1,337:0,338:0,339:0,340:1,341:1,342:0,343:0,344:0,345:0,346:0,347:0,349:0,350:1,351:0,352:0,358:0,359:0,360:0,364:0,370:0,371:0,372:0,373:0,374:0,375:0,378:0,429:1,464:1,466:1,467:1,468:0,469:0,470:1,471:1,472:0,474:0,475:1,476:0,477:0,478:0,479:0,480:1,481:0,483:0,484:0,485:0,488:0,492:0,499:0,500:0,503:0,504:0,511:0,536:0};var Jf=()=>({beliefs:{},last:null,visits:0,history:[]}),Y1=1+.84*Math.log2(.84)+.16*Math.log2(.16);function jo(n){let e=null;for(let{index:t,offset:i,visible:s}of jf){let r=s.filter(l=>!Object.hasOwn(n.beliefs,l)),o=r.length*Y1,a=o-.8*Math.abs(i);(!e||a>e.score)&&(e={index:t,offset:i,unseen:r,bits:o,score:a})}return e}function Kf(n,e){let{index:t,offset:i,unseen:s,bits:r}=jo(n),o=0;for(let a of s){let l=Yf[a];o+=l,n.beliefs[a]=l?.84:.16}return n.visits++,n.last={t:e,index:t,offset:i,bits:r,warm:o,n:s.length,where:Pi[t][0]},n.history.unshift(n.last),n.history.length=Math.min(24,n.history.length),n.last}var Ns=(n,e,t)=>Math.min(t,Math.max(e,n));function Qf(n){return n.version===3&&(n.version=4,n.plan&&!n.plan.reason&&(n.plan.reason="")),n.coast||(n.coast={zones:{bay:1},errands:0,order:null,provisions:1,eaten:0,supplies:{},bag:{},book:{},cash:10,earned:0,spent:0,trades:0,progress:0,completed:[],project:0,visits:0,festival:-1,festivals:0,tram:0,boat:0,walk:n.stats.distance,arrived:0,requested:null,history:[],skills:{},evidence:{},lastFind:null,met:{},stories:[],lastTrip:null}),n.range=n.range||"region",n.ride=n.ride||null,n}function _f(n){let e=n.coast;return ci[e.project]?.steps[e.progress]}function $f(n,e){if(!Number.isInteger(e)||!ci[e]||n.coast.completed.includes(e))return;let t=n.coast;t.checkpoints=t.checkpoints||{},t.checkpoints[t.project]=t.progress,t.project=e,t.progress=t.checkpoints[e]||0}var ep=n=>n&&n.kind==="play"?2:n&&["eat","drink","sleep"].includes(n.kind)?1:0,J1=n=>(n/7.5+7.5)%24>=6&&(n/7.5+7.5)%24<18?"day":"night";function pu(n,e,t){return _i(n,e.id,J1(t))}var K1={eat:[48,25,6,10],drink:[16,63,6,10],sleep:[10,15,78,2],meet:[10,10,14,55],work:[0,0,0,16],craft:[0,0,4,13],play:[0,0,14,32],study:[0,0,14,20],trade:[0,0,3,32],find:[0,0,3,4]};function tp(n,e,t){let i=vt[e],s=K1[i.kind];for(let[r,o]of["fuel","water","rest","company"].entries())n[o]=Ns(n[o]+s[r],0,100);return t&&["mushroom","fish","hen","apiary"].includes(e)&&(n.fuel=Ns(n.fuel+23,0,100)),["camp","cafe","chowder","picnic","lodge","tea","spa","inn","cabin","beachbar","barn","lemonade"].includes(e)&&(n.water=Ns(n.water+18,0,100),n.rest=Ns(n.rest+8,0,100)),zt[e]&&(n.company=Ns(n.company+15,0,100)),n}function np(n,e,t,i,s){let r=n.coast,o=dl(n.pos),a=n.visits[e]||0,l=t.zone!==o,c=_f(n),h=Xo(i),u=!(t.zone in r.zones),d=Math.min(1,(n.t-(n.last[e]??-400))/180),f=0,v="";if(e==="gift")return{pref:2.9,reason:"A parcel is waiting in the village."};if(a||(f+=.76+Ns((n.t-1800)/850,0,2.4)),t.kind&&(t.kind==="eat"&&n.body.fuel<40&&(f+=.95),t.kind==="drink"&&n.body.water<35&&(f+=.86),t.item&&!r.book[t.item]&&(f+=.29*s),t.kind==="find"&&(f+=.24*s),zt[e]&&!r.met[e]&&(f+=.16),r.cash<5&&t.pay&&(f+=.09*t.pay),t.kind==="trade"&&Object.keys(r.bag).length>=5&&(f+=.31),!r.cash&&ep(t)&&(f-=.18),t.kind==="sleep"&&n.body.rest>68&&(f-=.38)),!l&&n.t-r.arrived<39&&(f+=.25),l){let g=n.t-r.arrived;f+=(u?.5:.03)+Math.min(2.65,Math.max(0,g-53)*.035),g<28&&(f-=.61),u&&(v="A new district to explore.")}r.visits>0&&t.zone==="bay"&&n.t-(r.homeAt||0)>245&&(f+=1.45),t.zone==="bay"&&e!=="home"&&e!=="well"&&n.t>12&&n.t-r.arrived>34&&(f-=.11),h.id===e&&h.active&&r.festival!==h.index&&(f+=2.75,v="Today\u2019s event \xB7 "+h.name+".");let b=r.order;return b&&e===(b.picked?b.recipient:b.source)&&(f+=(l&&n.t-r.arrived<24?.97:1.8)+Ns((n.t-(b.since??n.t))/145,0,1.6),v=b.picked?"Deliver "+b.item+" to "+zt[e]+".":"Collect "+b.item+" for "+zt[b.recipient]+"."),e===c&&(f+=l&&n.t-r.arrived<24?1.35:2.48,v="Next step in \u201C"+ci[r.project].name+"\u201D."),r.requested===e&&(f+=6,v="You suggested this stop. Moss still checks his needs first."),{pref:f+.16*d,reason:v}}var Q1={crystal:[.52,.93],mine:[.86,.38],fossil:[.9,.28],mushroom:[.35,.91],pond:[.86,.23],fish:[.45,.86],diver:[.75,.27],snorkel:[.83,.21],shells:[.36,.84],apiary:[.94,.17],hen:[.92,.29],arcade:[.55,.8],hoops:[.72,.4]};function ip(n,e,t,i){let s=n.coast,r=e.id,o=!0;if(e.kind==="find"){let h=pu(n,e,n.t),{phase:u}=h,d=(Q1[r]||[.76,.42])[+(u==="night")];o=t(n)<ou(n,r,d);let f=Zo(n,r,uu(n,r),h.p,o),v=Nf(n,r,h,o);s.lastFind={id:r,t:n.t,p:f,success:o,phase:u,after:v}}if(ft[r]==="help"||ft[r]==="trade"&&Object.values(s.bag).some(h=>h>0)){let h=t(n)<ou(n,r);Zo(n,r,uu(n,r),bl(n,r),h),kf(n,e,h,i)}let a=e.story;e.kind==="find"&&!o&&(a+=" No luck this time.");let l=Math.min(s.cash,ep(e));s.spent+=l,s.cash-=l;let c=o?e.pay:0;if(o){if(e.item&&(s.book[e.item]=(s.book[e.item]||0)+1,s.bag[e.item]=Math.min(9,1+(s.bag[e.item]||0)),e.kind==="find"&&(a+=" Found "+e.item+".")),e.kind==="trade"){let h=Object.keys(s.bag).filter(u=>s.bag[u]>0).sort((u,d)=>s.bag[d]-s.bag[u]);if(h.length){let u=h[0];--s.bag[u]||delete s.bag[u],s.trades++,c+=3,a+=" Sold "+u+"."}}(r==="dye"||r==="shells"||r==="crystal")&&(n.pigments.push(r==="dye"?"blue":r==="shells"?"coral":"ochre"),n.pigments.length>6&&n.pigments.shift()),(r==="veg"||r==="florist")&&(n.seeds=Math.min(4,n.seeds+1)),s.skills[e.kind]=(s.skills[e.kind]||0)+1}return s.cash+=c,s.earned+=c,c&&(a+=" +"+c+" coins."),e.kind==="sleep"&&n.stats.sleeps++,e.kind==="eat"&&n.meals++,i(n,a,e.kind==="find"&&!o?"miss":zt[r]?"friend":e.kind==="eat"?"meal":e.kind==="sleep"?"sleep":"outing"),o}function sp(n,e,t,i,s){let r=n.coast,o=zt[e],a=Xo(n.t);r.visits++,(t.kind==="eat"||e==="bakery"||t.food!==void 0&&i||e==="gift")&&(r.provisions=Math.min(3,r.provisions+1)),r.requested===e&&(r.requested=null),o&&(r.met[e]=(r.met[e]||0)+1);let l=r.lastZone||"bay";if(t.zone!==l&&(r.arrived=n.t,r.zones[t.zone]||s(n,"First time in "+Qi[t.zone].name+"!","arrival"),r.zones[t.zone]=(r.zones[t.zone]||0)+1),r.lastZone=t.zone,t.zone==="bay"&&(r.homeAt=n.t),a.id===e&&a.active&&r.festival!==a.index&&(r.festival=a.index,r.festivals++,r.cash+=5,r.earned+=5,s(n,"I joined "+a.name+" and brought home a five-coin festival prize.","festival")),e===_f(n)&&(i||t.food!==void 0)){r.progress++;let c=ci[r.project];t.item&&r.bag[t.item]>0&&(--r.bag[t.item]||delete r.bag[t.item],(r.supplies[c.id]??=[]).push(t.item)),r.progress>=c.steps.length?(delete r.supplies[c.id],r.completed.push(c.id),r.earned+=12,r.cash+=12,s(n,"Finished \u201C"+c.name+"\u201D. I earned 12 coins.","project"),r.project=ci.findIndex(h=>!r.completed.includes(h.id)),r.progress=r.checkpoints?.[r.project]||0):s(n,"\u201C"+c.name+"\u201D \xB7 "+r.progress+" of "+c.steps.length+" steps complete.","project")}if(o&&[3,8,16].includes(r.met[e])){let c=r.met[e]===3?"a pressed flower":r.met[e]===8?"a hand-drawn map":"a little friendship pin";s(n,o+" gave me "+c+" to remember our visits.","friend"),r.stories.unshift({who:o,gift:c,t:n.t}),r.stories.length=Math.min(60,r.stories.length)}if(r.project<0){let c=r.order;if(c&&c.since==null&&(c.since=n.t),c&&e===c.recipient&&c.picked?(r.cash+=9,r.earned+=9,r.errands++,r.order=null,s(n,"Delivered "+c.item+" to "+zt[e]+" and earned nine coins.","project")):c&&e===c.source&&!c.picked&&i&&r.bag[c.item]&&(--r.bag[c.item]||delete r.bag[c.item],c.picked=!0,s(n,"Packed "+c.item+" for "+zt[c.recipient]+".","project")),!r.order){let h=Object.values(vt).filter(d=>d.item&&r.book[d.item]&&d.id!==e),u=Object.keys(r.met).filter(d=>d!==e&&zt[d]);if(h.length&&u.length){let d=h[(r.errands*7+n.done)%h.length],f=u.filter(v=>(vt[v]?.zone||"bay")!==d.zone);f.length&&(r.order={since:n.t,source:d.id,item:d.item,recipient:f[(n.done+r.errands*3)%f.length],picked:!1})}}}r.history.push({id:e,t:n.t}),r.history.length>96&&r.history.shift()}var ct={west:{x:-8.35,z:2.78,name:"Reed Beach",verb:"Search the reeds",secs:2.3,food:0},east:{x:8.35,z:2.78,name:"Shell Cove",verb:"Forage in the pools",secs:2.3,food:1},tower:{x:7.7,z:-2.04,name:"Beacon Hill",verb:"Read the tide gauge",secs:2,accuracy:.97},bakery:{x:-2.1,z:-2.15,name:"Bun & Barley",verb:"Eat a warm bun",secs:3.1},home:{x:-6.65,z:-2.04,name:"Fern Cottage",verb:"Sleep at home",secs:11},studio:{x:2.75,z:-2.05,name:"Ink House",verb:"Make a print",secs:5.5},well:{x:0,z:2.55,name:"Spring Well",verb:"Drink spring water",secs:2.4},garden:{x:-4.35,z:2.72,name:"Nell\u2019s garden",verb:"Visit Nell",secs:3.4,accuracy:.76},pier:{x:4.36,z:2.73,name:"Old Jetty",verb:"Talk to Kit",secs:3.4,accuracy:.83}};for(let[n,e]of Object.entries(ct))Object.assign(e,{zone:"bay",id:n,side:Math.sign(e.z)});for(let n of Object.values(ct))n.x*=.3,n.z*=.3;var _1={...ct};Object.assign(ct,vt);var Hn=(n,e=0,t=100)=>Math.max(e,Math.min(t,n)),Us=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),Gt=n=>Math.round(n*100)+"%",Os=n=>(7.5+n/7.5)%24,mossMinutes=n=>450+Math.floor(Math.round(n*20)*2/5),ui=n=>1+Math.floor(mossMinutes(n)/1440),di=n=>[Math.floor(mossMinutes(n)/60)%24,mossMinutes(n)%60].map(e=>String(e).padStart(2,"0")).join(":"),kr=n=>Hn((Math.cos(Os(n)/24*2*Math.PI)+.19)*2.3,0,1),rp=n=>-(n>0?n*Math.log2(n):0)-(n<1?(1-n)*Math.log2(1-n):0),Jo=n=>n.reduce((e,t)=>e+t,0),$1=n=>{let e=Jo(n);return n.map(t=>t/e)},eg=[["Both steady",.27,[.5,.5,.5,.5]],["West richer",.2,[.87,.87,.13,.13]],["East richer",.2,[.13,.13,.87,.87]],["Both rich",.18,[.87,.87,.87,.87]],["Both scarce",.15,[.13,.13,.13,.13]]],Yo=[["West at low tide",[.91,.09,.09,.91]],["East at low tide",[.09,.91,.91,.09]],["Both at low tide",[.91,.09,.91,.09]],["Both at high tide",[.09,.91,.09,.91]]];function op(){let n=eg.map(([e,t,i])=>({name:e,weight:t,v:i,via:"initial"}));return{models:n,q:n.flatMap(e=>[e.weight*.5,e.weight*.5]),time:0,n:0,food:0,loss:0,expanded:!1,events:[],asks:0,proposals:[],lastAsked:-100}}function gu(n,e,t,i,s=.065){if(!Array.isArray(t)||t.length!==4||!t.every(o=>Number.isFinite(o)&&o>=.05&&o<=.95)||n.models.some(o=>o.name===e||o.v.every((a,l)=>Math.abs(a-t[l])<.025))||n.models.length>=13||i==="naturalist"&&(n.proposals.length>=4||!n.expanded&&Yo.some(([o,a])=>o===e||a.every((l,c)=>Math.abs(l-t[c])<.025))))return!1;let r=Nr(n.q);return n.q=n.q.map(o=>o*(1-s)).concat([(1-r)*s,r*s]),n.models.forEach(o=>o.weight*=1-s),n.models.push({name:e,weight:s,v:t.slice(),via:i}),!0}function tg(n){for(let e=0;e<Yo.length;e++)gu(n,Yo[e][0],Yo[e][1],"tide",1/(e+6));n.expanded=!0}var Nr=n=>Jo(n.filter((e,t)=>t%2));function Qo(n,e){let t=Math.max(0,e-n.time),i=.5*(1-Math.exp(-2*t/52)),s=1-Math.exp(-t/430),r=Nr(n.q)*(1-2*i)+i;return n.q.map((o,a)=>((1-i)*o+i*n.q[a^1])*(1-s)+s*n.models[a>>1].weight*(a%2?r:1-r))}function ng(n){return n.filter((e,t)=>t%2===0).map((e,t)=>e+n[2*t+1])}function Sl(n,e,t){return n.q.map((i,s)=>e==="tide"?s%2?t:1-t:n.models[s>>1].v[e*2+s%2])}function Tl(n,e){let t=Jo(n.map((i,s)=>i*e[s]));return{prob:t,ig:Math.max(0,rp(t)-Jo(n.map((i,s)=>i*rp(e[s]))))}}function ap(n,e,t,i,s,r){let o=Qo(n,e),a=Sl(n,t,i),{prob:l,ig:c}=Tl(o,a),h=$1(o.map((v,b)=>v*(s?a[b]:1-a[b]))),u=Jo(h.map((v,b)=>v*Math.log2(v/o[b]))),d=-Math.log2(s?l:1-l);n.q=h,n.time=e,n.n++,t!=="tide"&&(n.food++,n.loss=.8*n.loss+d);let f={t:e,kind:t,yes:s,source:r,prob:l,error:Number(s)-l,ig:c,surprise:d,kl:u,hi:Nr(h),grew:!1};return!n.expanded&&n.food>=3&&n.loss>=2.22&&t!=="tide"&&(tg(n),f.grew=!0),n.expanded&&(f.atLow=Yo.slice(0,2).map(([v])=>{let b=n.models.findIndex(g=>g.name===v);return b<0?0:n.q[2*b]+n.q[2*b+1]})),n.events.push(f),n.events.length>80&&n.events.shift(),f}function ig(n,e){let t=[];return Math.abs(n.x-e.x)>.12&&(Math.abs(n.z)>.05&&t.push({x:n.x,z:0}),t.push({x:e.x,z:0})),t.push({x:e.x,z:e.z}),t}function lp(n,e){let t=0,i=n;for(let s of e)t+=Us(i,s),i=s;return t}var wl={fuel:.78,water:.83,rest:.43,company:.6};function Ds(n,e,t,i=!1){n.fuel=Hn(n.fuel-e*wl.fuel*(i?.23:1)-t*.23),n.water=Hn(n.water-e*wl.water*(i?.27:1)-t*.11),n.rest=Hn(n.rest-(i?0:e*wl.rest+t*.08)),n.company=Hn(n.company-e*wl.company)}function Ko(n,e,t,i){if(vt[e])return tp({...n},e,t);let s={...n},r=(o,a)=>s[o]=Hn(s[o]+a);return(e==="east"||e==="west")&&t&&r("fuel",46),e==="well"&&r("water",67),e==="home"&&(r("rest",76),r("fuel",7)),e==="bakery"&&(r("fuel",24),r("company",6)),(e==="garden"||e==="pier")&&r("company",51),e==="gift"&&(r("fuel",14),r("company",9)),s}function mu(n,e){let t=i=>Math.max(0,i)**2;return(t(77-n.fuel)*1.17+t(75-n.water)*1.05+t(62+21*kr(e)-n.rest)*.86+t(61-n.company)*.63)/1300+(t(24-n.fuel)+t(23-n.water)+t(12-n.rest))*.024}function Fs(n){let e=n.range==="bay"?_1:ct;return n.gift?{...e,gift:{id:"gift",zone:"bay",x:n.gift.x,z:0,name:"The lane",verb:"Collect the parcel",secs:2.2}}:e}// A bounded memory of leisure experiences, formed only after this version starts.
const mossPastimes = {
  studio: 'Drawing and printmaking', aquarium: 'Drawing and printmaking', observatory: 'Drawing and printmaking', cabin: 'Drawing and printmaking',
  fish: 'Fishing and rockpooling', diver: 'Fishing and rockpooling', snorkel: 'Fishing and rockpooling',
  surf: 'Surfing', busker: 'Playing music', kite: 'Kite flying',
  kiln: 'Handcrafts', cloth: 'Handcrafts', tailor: 'Handcrafts', sand: 'Handcrafts',
  apiary: 'Gardening', garden: 'Gardening', veg: 'Gardening', florist: 'Gardening'
};
function mossHobbyStage(entry) {
  const recentReturns = (entry.recentPractice || []).filter(visit=>visit.chosen);
  const returnDays = new Set(recentReturns.map(visit=>Math.floor(visit.at/180)));
  if (recentReturns.length >= 4 && returnDays.size >= 3 && entry.practice >= 6 &&
      entry.lastAt-entry.firstAt >= 360) return 'Hobby';
  if (recentReturns.length >= 1 && entry.practice >= 2) return 'Growing interest';
  return 'Trying it';
}
function mossHobbyRows(state) {
  return Object.entries(state.hobbies?.items || {}).map(([label, entry]) => ({
    id:label, label, stage:mossHobbyStage(entry), practice:entry.practice, returns:entry.returns,
    decisive:entry.returns, lastAt:entry.lastAt, lastPlace:entry.lastPlace, strength:entry.strength,
    reason:entry.reason, studies:Object.keys(entry.studies).length, skill:entry.skill
  })).sort((a,b)=>b.returns-a.returns || b.strength-a.strength || b.lastAt-a.lastAt);
}
function mossPracticeContext(state, id, time) {
  const hour = Os(time);
  const period = hour < 6 ? 'before dawn' : hour < 12 ? 'in the morning' : hour < 18 ? 'in the afternoon' : 'in the evening';
  return id + '|' + period;
}
function mossHobbyBonus(state, id, arrival) {
  const entry = state.hobbies?.items[mossPastimes[id]];
  if (!entry) return 0;
  // Needs and recovery compete with leisure. Returning immediately to the same
  // pastime earns no bonus, regardless of how attractive the last visit was.
  const slack = Math.max(0,Math.min(1,(Math.min(state.body.fuel,state.body.water,state.body.rest)-33)/34));
  const readiness = Math.max(0,Math.min(1,(state.t-entry.lastAt-18)/90));
  const confidence = entry.practice/(entry.practice+2);
  const newStudy = !entry.studies[mossPracticeContext(state,id,arrival)];
  return 1.90 * entry.strength * confidence * readiness * slack * (newStudy ? 1 : .76);
}
function mossLearnPastime(state, id, place, succeeded) {
  const label = mossPastimes[id];
  if (!label || state.range === 'bay') return;
  const memory = state.hobbies ||= {version:1, items:{}};
  const entry = memory.items[label] ||= {practice:0,returns:0,strength:0,skill:0,firstAt:state.t,lastAt:state.t,lastPlace:'',reason:'',studies:{},recentPractice:[]};
  const previousStage = mossHobbyStage(entry);
  const context = mossPracticeContext(state,id,state.t);
  const firstStudy = !entry.studies[context];
  // Proficiency transfers within a pastime. A fresh subject sustains learning;
  // repeated work on a familiar subject brings progressively smaller gains.
  const growth = (1-entry.skill)*(firstStudy ? .17 : .07)*(succeeded ? 1 : .40);
  entry.skill += growth;
  if (succeeded) entry.studies[context] = (entry.studies[context]||0)+1;
  const companyGain = Math.max(0,Ko(state.body,id,succeeded,state.t).company-state.body.company)/25;
  const value = Math.min(1,.09 + (succeeded ? .24 : 0) + Math.min(.35,2.3*growth) +
    (firstStudy && succeeded ? .23 : 0) + .12*Math.min(1,companyGain));
  entry.practice++;
  entry.strength += (value-entry.strength)/(Math.min(5,entry.practice));
  const chosen = !!state.plan?.hobbyReturn;
  if (chosen) entry.returns++;
  (entry.recentPractice ||= []).push({at:state.t,chosen});
  if (entry.recentPractice.length>10) entry.recentPractice.shift();
  entry.lastAt = state.t;
  entry.lastPlace = place.name;
  entry.reason = succeeded ? (firstStudy ? 'Tried a new setting at ' + place.name : 'Practised a familiar activity at ' + place.name) : 'Practised at ' + place.name + ' and came away empty-handed';
  const stage = mossHobbyStage(entry);
  if (stage==='Hobby' && previousStage!==stage || stage==='Growing interest' && previousStage==='Trying it') Wt(state,stage==='Hobby' ?
    'I keep making time for ' + label.toLowerCase() + '. Today I returned to ' + place.name + '.' :
    'I made time to visit ' + place.name + ' for ' + label.toLowerCase() + '.', 'hobby');
}

function mossHobbiesActive(state){return Math.round(state.t*20)>293310}
function ts(n){const hobbyActive=mossHobbiesActive(n);let e=[],t=n.t,i=n.range==="bay";for(let[s,r]of Object.entries(Fs(n))){let o=r.food!==void 0;if(s==="studio"&&!n.pigments.length||s==="home"&&n.body.rest>78)continue;let a=t-(n.last[s]??-1e3);if(a<(o?5:s==="home"?35:s==="bakery"?18:s==="well"?12:s==="studio"?14:11))continue;let l=i?ig(n.pos,r):ml(n.pos,r),c=gl(n.pos,l,n.pace),h=c.d,u=i?h/n.pace:c.dt,d=u+r.secs,f=t+d,v={...n.body};Ds(v,u,c.walk),Ds(v,r.secs,0,s==="home"||r.kind==="sleep");let b=o||r.accuracy?Qo(n.mind,f):null,g=1,p=0;if(o||r.accuracy){let R=Tl(b,Sl(n.mind,o?r.food:"tide",r.accuracy));g=R.prob,p=R.ig}s==="garden"&&n.mind.sight&&(p+=.039*jo(n.mind.sight).bits);let E=0;if(r.kind==="find"){let R=pu(n,r,f),y=qo(n,s,yl(n,s,f,v),f,R.p);g=y.p,p=R.ig*y.baseWeight+(n.lab?.enabled?y.ig:0)}else if(ft[s]==="help"||ft[s]==="trade"&&Object.values(n.coast.bag).some(R=>R>0)){let R=qo(n,s,yl(n,s,f,v),f);E=(ft[s]==="help"?.23:.36)*R.p,n.lab?.enabled&&(p+=R.ig)}let M=mu(n.body,t)-g*mu(Ko(v,s,!0,f),f)-(1-g)*mu(Ko(v,s,!1,f),f),T=.26/Math.sqrt((n.visits[s]||0)+1)+.1*Math.min(1,a/65);s==="gift"&&(T+=1.96),s==="studio"&&(T+=.32+.1*Math.min(3,n.pigments.length)),o&&(T+=g*(n.pigments.length<2?.28:.08)),s==="home"&&(T+=.48*kr(f)),s==="bakery"&&(T-=.25),s==="garden"&&n.seeds>0&&(T+=.53),(n.body.water<19&&s==="well"||n.body.fuel<19&&s==="bakery")&&(T+=4.5);let L=i?{pref:0,reason:""}:np(n,s,r,f,g);const hobbyBonus=hobbyActive?mossHobbyBonus(n,s,f):0;T+=hobbyActive?L.pref+E+hobbyBonus:L.pref+E;let w=.015*d+.006*c.walk,N=M+p*n.curiosity+T-w;e.push({id:s,points:l,d:h,dt:d,p:g,ig:p,sat:M,pref:T,cost:w,net:N,...(hobbyActive?{hobbyBonus}:{}),reason:L.reason})}return e.sort((s,r)=>r.net-s.net)}function Al(n,e){let t=Qo(n,e),i=ng(t);return{hi:Nr(t),west:Tl(t,Sl(n,0)).prob,east:Tl(t,Sl(n,1)).prob,list:n.models.map((s,r)=>({...s,p:i[r]})).sort((s,r)=>r.p-s.p)}}var vu=420,cp=6e5,fp=24,xu=new WeakMap,hp=new WeakMap,sg=new TextEncoder,Cl=n=>JSON.parse(JSON.stringify(n)),El=n=>typeof n=="string"&&(n==="gift"||Object.hasOwn(ct,n)),ns=n=>Number.isSafeInteger(n)&&n>=0,zs=n=>Number.isFinite(n)&&n>=0,Or=n=>zs(n)&&n<=1,yu=(n,e=0)=>typeof n=="string"?Object.hasOwn(fl,n)||["win","kindness","trade"].includes(n):!!n&&e<3&&["and","or","xor","andnot"].includes(n.op)&&yu(n.a,e+1)&&yu(n.b,e+1),pp=n=>!!n&&zs(n.t)&&typeof n.id=="string"&&Object.hasOwn(ft,n.id)&&!!n.x&&typeof n.x=="object"&&typeof n.yes=="boolean"&&Or(n.p)&&Or(n.base)&&Number.isFinite(n.error),up=n=>Array.isArray(n)&&n.length===2&&n.every(ns)&&n[0]<=n[1],mp=n=>!!n&&ns(n.id)&&n.id>0&&ns(n.n)&&ns(n.deliberate)&&n.deliberate<=n.n&&Number.isFinite(n.logOdds)&&up(n.on)&&up(n.off)&&n.on[1]+n.off[1]===n.n&&["Testing","Supported","Retired","Inconclusive"].includes(n.status)&&(n.n===0?n.last==null:!!n.last&&zs(n.last.t)&&typeof n.last.place=="string"&&[n.last.condition,n.last.success,n.last.deliberate].every(e=>typeof e=="boolean")&&Number.isFinite(n.last.error)&&[n.last.p,n.last.alt,n.last.base,n.last.before,n.last.after].every(Or)),bu=n=>mp(n)&&zs(n.t)&&yu(n.expr)&&["Moss","Qwen"].includes(n.origin)&&typeof n.reason=="string"&&typeof n.target=="string"&&(n.target==="neighbours"||Object.hasOwn(ft,n.target))&&[1,-1].includes(n.sign)&&Array.isArray(n.history)&&n.history.length>0&&n.history.length<=64&&n.history.every(Or),gp=(n,e)=>!n||El(n.id)&&zs(n.started)&&Number.isFinite(n.net)&&(n.learned==null||ns(n.learned))&&(n.reason==null||typeof n.reason=="string")&&(!n.probe||ns(n.probe.id)&&Array.isArray(n.probe.route)&&n.probe.route.length<=12&&n.probe.route.every(El))&&Array.isArray(n.rank)&&n.rank.length<=12&&n.rank.every(t=>e?Array.isArray(t)&&t.length>=8&&El(t[0])&&t.slice(1,8).every(Number.isFinite)&&(t[8]==null||typeof t[8]=="string"):El(t?.id)&&Number.isFinite(t.net)&&(t.reason==null||typeof t.reason=="string")),dp=n=>Or(n.weight)&&(n.n?Or(n.latent):n.latent==null),rg=new Set(["id","n","when","logOdds","weight","latent","status","deliberate","on","off","last"]);function og(n){if(n.version!==1||!Array.isArray(n.head)||n.head.length>150||!n.head.every(i=>bu(i)&&dp(i))||!Array.isArray(n.rows)||!n.rows.length||n.rows.length>vu)return!1;let e=new Set(n.head.map(i=>i.id)),t=0;for(let i of n.rows){if(!i||!zs(i.t)||i.t<t||!Array.isArray(i.changes)||i.changes.length>150||i.event&&!pp(i.event)||!gp(i.plan,!0)||i.drop&&!Array.isArray(i.drop))return!1;t=i.t;for(let s of i.drop||[])e.delete(s);for(let s of i.changes){if(!mp(s)||!dp(s)||(s.expr?!bu(s):!e.has(s.id)||!Object.keys(s).every(r=>rg.has(r))))return!1;e.add(s.id)}if(e.size>150)return!1}return!0}function xp(n){let e=n?.lab;return!!(n?.version===5&&zs(n.t)&&ns(n.done)&&ns(e?.total)&&Array.isArray(e.rules)&&e.rules.length<=150&&e.rules.every(t=>bu(t)&&Array.isArray(t.modes)&&t.modes.length===12&&t.modes.every(i=>Array.isArray(i)&&i.length===2&&i.every(Number.isFinite)))&&Array.isArray(e.record)&&e.record.length<=280&&e.record.every(pp)&&gp(n.plan,!1)&&(!n.chronicle||og(n.chronicle)))}function Mu(n,e){let{modes:t,history:i,on:s,off:r,last:o,...a}=n,l=1/(1+Math.exp(-n.logOdds)),c=n.n?Math.max(0,Math.min(1,t.reduce((u,[d,f])=>u+d*f,0))):null,h={id:n.id,n:n.n,when:n.when,logOdds:n.logOdds,weight:l,latent:c,status:n.status,deliberate:n.deliberate,on:s.slice(),off:r.slice(),last:o&&{...o}};return e?{...a,...h,expr:Cl(n.expr),history:i.slice(-fp)}:h}function Rl(n,e){for(let t of e.drop||[])n.delete(t);for(let t of e.changes){let i=n.get(t.id);!i||t.expr?n.set(t.id,t):n.set(t.id,{...i,...t,history:t.n===i.n?i.history:[...i.history,t.weight].slice(-fp)})}}var vp=n=>[...n.values()].sort((e,t)=>t.id-e.id);function wu(n){if(!xu.has(n)){let e=new Map(n.head.map(t=>[t.id,t]));for(let t of n.rows)Rl(e,t);xu.set(n,{rules:e,frames:null})}return xu.get(n)}function yp(n,e){let t=wu(n);if(Rl(t.rules,e),t.frames=null,e.size=sg.encode(JSON.stringify(e)).byteLength+16,n.rows.push(e),n.bytes+=e.size,n.bytes>cp||n.rows.length>vu){let i=new Map(n.head.map(s=>[s.id,s]));for(;(n.bytes>cp||n.rows.length>vu)&&n.rows.length>1;){let s=n.rows.shift();n.bytes-=s.size,Rl(i,s)}n.head=vp(i),n.partial=!0}}function ag(n,e){let t=e.lab,i=new Map;function s(r){return i.has(r)||i.set(r,{t:r,done:null,event:null,plan:null,tide:null,changes:[]}),i.get(r)}n.partial=t.record.length>=280||t.total!==t.rules.length;for(let r of t.record)s(r.t).event=Cl(r);for(let r of t.rules){let o=t.record.filter(u=>u.t>r.t&&u.t<=r.when&&(r.target==="neighbours"?ft[u.id]==="help":u.id===r.target));if(o.length!==r.n){n.partial=!0;continue}let a={t:r.t,done:0,log:[]};hi(a).total=r.id-1;let l=Ml(a,r.target,r.expr,r.sign,r.origin,r.reason);if(!l){n.partial=!0;continue}let c=[[r.t,Mu(l,!0)]];for(let u of o){if(a.t=u.t,a.done++,a.plan={probe:{final:!0,id:u.intentional}},Zo(a,u.id,u.x,u.base,u.yes),!l.last)break;l.last.p=u.p,l.last.error=u.error,c.push([u.t,Mu(l,!1)])}if(!(l.n===r.n&&l.status===r.status&&l.history.length===r.history.length&&l.history.every((u,d)=>Math.abs(u-r.history[d])<1e-8))){n.partial=!0;continue}for(let[u,d]of c)s(u).changes.push(d)}for(let r of[...i.values()].sort((o,a)=>o.t-a.t))r.t<e.t&&yp(n,r)}function lg(n,e){let t=n.plan;if(!t)return null;if(e?.started===t.started)return e;let{id:i,started:s,probe:r,learned:o,reason:a,net:l,ig:c,p:h,sat:u,pref:d,cost:f,dt:v}=t,b=(t.rank||[]).slice(0,7).map(g=>[g.id,g.net,g.sat,g.ig,g.pref,g.cost,g.p,g.dt,g.reason]);return{id:i,started:s,reason:a,net:l,ig:c,sat:u,pref:d,cost:f,dt:v,p:h,rank:b,curiosity:n.curiosity,...r?{probe:Cl(r)}:{},...o?{learned:o}:{}}}function cg(n){return n?{...n,rank:n.rank.map(([e,t,i,s,r,o,a,l,c])=>({id:e,net:t,sat:i,ig:s,pref:r,cost:o,p:a,dt:l,reason:c}))}:null}function hg(n){let e=n.mind;if(!Array.isArray(e?.q)||!Array.isArray(e.models)||e.q.length!==e.models.length*2)return null;let t=Nr(Qo(e,n.t));return Number.isFinite(t)?Math.max(0,Math.min(1,t)):null}function Bs(n){let e=n.lab;if(!e||n.range==="bay")return!1;if(!n.chronicle){let h=n.chronicle={version:1,head:[],rows:[],bytes:0,partial:!1};(e.record.length||e.rules.some(u=>u.t<n.t))&&ag(h,n)}let t=n.chronicle,i=t.rows.at(-1);if(i?.done===n.done&&i.total===e.total&&i.plan?.started===n.plan?.started)return!1;let s=wu(t).rules,r=[],o=[],a=new Set;for(let h of e.rules){let u=s.get(h.id);a.add(h.id),(!u||u.n!==h.n||u.status!==h.status)&&r.push(Mu(h,!u||h.n>u.n+1))}for(let h of s.keys())a.has(h)||o.push(h);let l=e.record.at(-1),c=l&&l.t>(i?.t??-1)?Cl(l):null;return yp(t,{t:n.t,done:n.done,total:e.total,plan:lg(n,i?.plan),event:c,tide:hg(n),changes:r,...o.length?{drop:o}:{}}),!0}function Su(n){if(!n?.lab)return[];let e=n.chronicle;if(!e){let s=hp.get(n);if(s&&s.t===n.t&&s.revision===n.lab.revision)e=s.c;else{let r={t:n.t,done:n.done,curiosity:n.curiosity,lab:n.lab,mind:n.mind,plan:n.plan};Bs(r),e=r.chronicle,hp.set(n,{c:e,t:n.t,revision:n.lab.revision})}}let t=wu(e);if(t.frames)return t.frames;let i=new Map(e.head.map(s=>[s.id,s]));return t.frames=e.rows.map(s=>{let{t:r,done:o,event:a,tide:l}=s,c=[],h=[];for(let u of s.changes)i.has(u.id)?h.push(u.id):u.t===r&&c.push(u.id);return Rl(i,s),{t:r,done:o,event:a,tide:l,rules:vp(i),plan:cg(s.plan),added:c,updated:h,partial:e.partial,reconstructed:o===null}}),t.frames}function Ws(n){return n.seed=Math.imul(n.seed,1664525)+1013904223>>>0,n.seed/4294967296}function Wt(n,e,t="life"){n.log.unshift({t:n.t,msg:e,tag:t}),n.log.length=Math.min(72,n.log.length)}function Ou(n=42,e="region"){let t={version:5,seed:n>>>0,t:0,body:{fuel:66,water:84,rest:91,company:65},pos:{x:-.525,z:0,yaw:.85,speed:0,contact:0},mind:op(),last:{},visits:{},log:[],art:[],dreams:[],friends:{garden:0,pier:0},pigments:[],flowers:[],seeds:0,totalArt:0,gift:null,world:{high:!1,reverse:!1,seed:n>>>0},curiosity:1,pace:2.12,speed:1,paused:!1,plan:null,done:0,meals:0,marks:0,dreamQueue:[],lastDream:-60,stats:{distance:0,sleeps:0,found:0,search:0,miss:0}};return t.seed=Math.imul(t.seed^3006350067,2654435769)+1779033703>>>0,t.mind.sight=Jf(),t.range=e,Qf(t),e!=="bay"&&mossReview.init(t),t.world.high=Ws(t.world)>.5,Wt(t,"I woke up in Bracken Bay. There\u2019s a whole town beyond the quay.","arrival"),Nu(t),t}function Nu(n){let e=ts(n);
    if(!e.length)return;
    const leisureLeader=e[0];
    const ordinaryLeader=mossHobbiesActive(n)
      ? e.reduce((best,other)=>other.net-other.hobbyBonus>best.net-best.hobbyBonus?other:best)
      : leisureLeader;
    n.range!=="bay"&&qf(n,e,Ds,Ko);let t=e[0];
    if(t===leisureLeader && t.id!==ordinaryLeader.id && !t.probe && !t.learned && !t.reason && !n.coast.requested && !n.gift) {
      t.hobbyReturn=true;
      t.reason='Making time for '+mossPastimes[t.id].toLowerCase()+' at '+Fs(n)[t.id].name+'.';
    }
    n.plan={...t,started:n.t,index:0,remaining:Fs(n)[t.id].secs,stage:"walk",rank:e.slice(0,12).map(({points:i,...s})=>s)},n.lab&&Bs(n)}function Dl(n,e,t){e==="invite"&&n.range!=="bay"&&(t===null||Object.hasOwn(ct,t))&&(n.coast.requested=t,t&&Wt(n,"A visitor suggested "+ct[t].name+". I\u2019ll consider it after this stop.","visitor")),e==="project"&&n.range!=="bay"&&$f(n,t),e==="pause"&&(n.paused=!!t),e==="speed"&&[1,4,12,32].includes(t)&&(n.speed=t),e==="pace"&&Number.isFinite(t)&&(n.pace=Hn(t,1,3)),e==="curiosity"&&Number.isFinite(t)&&(n.curiosity=Hn(t,0,2)),e==="gift"&&!n.gift&&(n.gift={x:n.pos.x>0?-1.095:1.275,z:0},Wt(n,"A small parcel has appeared on the lane.","visitor")),e==="change"&&(n.world.reverse=!n.world.reverse,n.marks++,n.switches=[...(n.switches||[]).slice(-79),n.t],Wt(n,"The feeding pattern changed. Moss received no hint.","observer")),e==="tide"&&(n.world.high=!n.world.high,Wt(n,"You turned the tide. Moss will have to sense the change.","observer"))}function Bp(n,e,t,i){let s=ap(n.mind,n.t,t,e.accuracy,i,n.plan.id);return s.grew&&Wt(n,"The two shores might change together. I\u2019ve started testing whether the tide matters.","model"),s}function ku(n,e){n.dreamQueue.length>=4&&n.dreamQueue.shift();let t=n.mind.events.slice(-20).map(s=>ui(s.t)+" "+di(s.t)+" "+ct[s.source].name+" "+(s.kind==="tide"?"reported "+(s.yes?"high":"low")+" water":s.yes?"meal":"empty")).join(`
`),i=e==="theory"?"Reed Beach is west, Shell Cove east. Tide readings are noisy and the water may change between visits. Predict food at both locations.":n.log.filter(s=>s.tag!=="observer").slice(0,8).reverse().map(s=>s.msg).join(" ");n.dreamQueue.push({t:n.t,kind:e,evidence:i+`
`+t})}function Du(n,e,t){if(!t||typeof t.note!="string"||!t.note.trim()||t.note.length>240)return!1;if(e==="theory"){if(typeof t.name!="string"||!t.name.trim()||t.name.length>36)return!1;let i=[t.westLow,t.westHigh,t.eastLow,t.eastHigh];if(!gu(n.mind,t.name,i,"naturalist"))return!1;n.mind.proposals.unshift({t:n.t,name:t.name,v:i,note:t.note}),Wt(n,"A naturalist proposed \u201C"+t.name+"\u201D. I\u2019ll test it on future visits.","model")}else if(e==="diary")n.dreams.unshift({t:n.t,note:t.note}),n.dreams.length=Math.min(24,n.dreams.length),Wt(n,t.note,"diary");else return!1;return!0}function Eg(n){let e=n.plan,t=e.id,i=Fs(n)[t];if(!i||Us(n.pos,i)>.08){n.plan=null;return}n.done++;let s=!0;if(i.kind)s=ip(n,i,Ws,Wt),i.kind==="sleep"&&ku(n,"diary");else if(i.food!==void 0){let r=Number(n.world.high)!==Number(n.world.reverse)?1:0;s=Ws(n)<(i.food===r?.91:.09),n.stats.search++,s?(n.stats.found++,n.meals++):n.stats.miss++;let o=Bp(n,i,i.food,s);s&&(n.pigments.push(t==="west"?"ochre":"blue"),n.pigments.length>6&&n.pigments.shift()),Wt(n,(t==="west"?"In the reeds":"At Shell Cove")+(s?t==="west"?" I found sea kale and a piece of amber.":" I found a kelp pod and some blue glass.":" I came up empty.")+" I gave food a "+Gt(o.prob)+" chance.",s?"meal":"miss"),n.mind.food>=4&&n.t-n.mind.lastAsked>=48&&(o.surprise>1.35||n.mind.food===4)&&(n.mind.lastAsked=n.t,ku(n,"theory"))}else if(i.accuracy){let r=Ws(n)<i.accuracy?n.world.high:!n.world.high;if(Bp(n,i,"tide",r),t==="tower")Wt(n,"The gauge at the lighthouse reads "+(r?"high":"low")+" water.","tide");else{let o=t==="garden"?"Nell":"Kit";n.friends[t]++;let a="";if(t==="garden"){let l=Kf(n.mind.sight,n.t);Wt(n,l.where+" \xB7 "+(l.n?"I checked "+l.n+" new patches of colour. "+l.warm+" had a warm tint.":"I recognised the colours from an earlier visit."),"sight")}t==="garden"&&n.seeds>0&&n.flowers.length<20&&(n.seeds--,n.flowers.push({at:n.t,hue:Math.floor(Ws(n)*5)}),a=" We planted a flower."),t==="pier"&&n.seeds<3&&(n.seeds++,a=" Kit gave me a seed."),Wt(n,o+" says the tide is "+(r?"high":"low")+"."+a,"friend")}}else if(t==="home")n.stats.sleeps++,Wt(n,"I had a sleep at Fern Cottage.","sleep"),ku(n,"diary");else if(t==="well")Wt(n,"I drank from the spring.","water");else if(t==="bakery")n.meals++,Wt(n,"I had a warm bun at the bakery.","meal");else if(t==="gift")n.gift=null,n.seeds=Math.min(4,n.seeds+1),n.pigments.push("coral"),n.pigments.length>6&&n.pigments.shift(),Wt(n,"The parcel held a plum, a seed and some coral ink.","visitor");else if(t==="studio"){let r=n.pigments.shift()||"ochre",o=Al(n.mind,n.t);n.totalArt++;let a=Os(n.t),l=(o.hi>.56?"High water":o.hi<.44?"Low water":"Between tides")+(a<5||a>21?" by moonlight":a<8?" at dawn":a>17?" at dusk":o.west>o.east?" by the reeds":" in the bay");n.art.unshift({t:n.t,seed:Math.floor(Ws(n)*1e8),paint:r,hi:o.hi,west:o.west,east:o.east,title:l,index:n.totalArt}),n.art.length=Math.min(32,n.art.length),Wt(n,"I made print "+n.totalArt+" at Ink House with "+r+" pigment.","art")}mossHobbiesActive(n)&&mossLearnPastime(n,t,i,s);n.last[t]=n.t,n.visits[t]=(n.visits[t]||0)+1,n.range!=="bay"&&sp(n,t,i,s,Wt),n.body=Ko(n.body,t,s,n.t),n.plan=null,n.pos.contact=0}function Rg(n,e){n.range!=="bay"&&n.body.fuel<16&&n.coast.provisions>0&&(n.coast.provisions--,n.coast.eaten++,n.meals++,n.body.fuel+=28,Wt(n,"I stopped for a packed lunch on the way.","meal")),n.plan||Nu(n);let t=n.plan,i=n.pos;if(n.t+=e,Ws(n.world)<.5*(1-Math.exp(-2*e/52))&&(n.world.high=!n.world.high),!t){Ds(n.body,e,0);return}if(t.stage==="walk"){let s=t.points[t.index],r=Us(i,s),o=Math.min(r,Cf(s,n.pace)*e);if(s.mode&&s.mode!==n.ride&&(n.coast[s.mode]++,n.coast.lastTrip={t:n.t,mode:s.mode,to:dl(s)}),n.ride=s.mode||null,r>1e-5){let l=s.x-i.x,c=s.z-i.z,h=Math.atan2(c,l);n.ride?i.yaw=h:i.yaw+=Hn(Math.atan2(Math.sin(h-i.yaw),Math.cos(h-i.yaw)),-e*8,e*8),i.x+=l*o/r,i.z+=c*o/r}i.speed=o/e,n.stats.distance+=o;let a=n.ride?0:o;n.coast.walk+=a,Ds(n.body,e,a),r<=o+1e-5&&(i.x=s.x,i.z=s.z,t.index++,n.ride=null,t.index===t.points.length&&(t.stage="touch",i.speed=0))}else{i.speed=0;let s=Fs(n)[t.id],r=s.side<0?-Math.PI/2:Math.PI/2;i.yaw+=Hn(Math.atan2(Math.sin(r-i.yaw),Math.cos(r-i.yaw)),-e*5,e*5),i.contact=Hn(Math.min(s.secs-t.remaining,t.remaining)*2,0,1),Ds(n.body,e,0,t.id==="home"||s.kind==="sleep"),t.remaining-=e,t.remaining<=1e-7&&(Eg(n),Nu(n))}}function Vp(n,e){if(!(!Number.isFinite(e)||e<0))for(n.carry=(n.carry||0)+e;n.carry>=.05-1e-9;)n.carry-=.05,Rg(n,.05)}function Hp(n){let e=ts(n).filter(r=>vt[r.id]?.kind==="find"&&!n.coast.theories?.[r.id]);e.sort((r,o)=>o.net+3*o.ig-(r.net+3*r.ig));let t=e[0]?.id;if(!t)return;let i=vt[t],s=["day","night"].map(r=>{let[o,a]=n.coast.evidence[t+"-"+r]||[1,1];return o+a>2?r+" "+(o-1)+" successes in "+(o+a-2)+" attempts":""}).filter(Boolean);return{kind:"town",id:t,evidence:i.verb+" at "+i.name+". "+(s.length?s.join(", ")+".":"No visits yet.")}}function Xp(n){if(n.mind.proposals.length>=4)return;let e=n.dreamQueue.filter(t=>t.kind==="theory").at(-1);if(e)return{kind:"theory",evidence:e.evidence.split(`
`).slice(-9).join(`
`).replace(/^Reed Beach is west,.*\n/,"").replaceAll("Reed Beach","West").replaceAll("Shell Cove","East")+`
Predict meals on both shores by tide. Readings are noisy.`}}function Gp(n){let e=n.log.filter(t=>["outing","meal","friend","sight","art","miss","water","tide","gift","project"].includes(t.tag)&&t.msg.length<=240&&n.t-t.t<=180).slice(0,4).reverse();if(!(e.length<2))return{kind:"diary",memories:e.map(t=>t.msg)}}function Wp(n,e,t){if(e.kind==="diary")return!Number.isInteger(t)||t<0||t>=e.memories.length?!1:Du(n,"diary",{note:e.memories[t]});if(!Array.isArray(t)||!t.every(a=>Number.isFinite(a)&&a>=.1&&a<=.9))return!1;if(e.kind==="theory"&&t.length===4){let[a,l,c,h]=t;return Du(n,"theory",{name:"Qwen \xB7 shores "+(n.mind.proposals.length+1),westLow:a,westHigh:l,eastLow:c,eastHigh:h,note:"Low and high tide forecasts. Reed Beach "+Gt(a)+" and "+Gt(l)+". Shell Cove "+Gt(c)+" and "+Gt(h)+"."})}if(e.kind!=="town"||t.length!==2||vt[e.id]?.kind!=="find")return!1;let{id:i}=e,s=n.coast;if(s.theories??={},s.theories[i])return!1;let[r,o]=t;return s.theories[i]={day:r,night:o,logOdds:Math.log(1/3),t:n.t,n:0,evidence:e.evidence,model:"Qwen2.5-0.5B-Instruct Q4_K_M"},Wt(n,"At "+vt[i].name+" the naturalist gives me a "+Gt(r)+" chance by day and "+Gt(o)+" by night. I\u2019ll check on my next visit.","model"),!0}
// The public run is independent of page loads, local saves and optional LLMs.
// Called with the same engine in the Pages build and in each spectator tab.
function publicClock(Ou, hi, Bs, Vp) {
  const epoch = Date.parse('2026-12-16T11:50:00Z'), seed = 0xa1ec2026;
  const tickAt = ms => Math.max(0, (ms - epoch) * 3 / 2000);
  function start() {
    const state = Ou(seed);
    hi(state);
    Bs(state);
    return {epoch, seed, tick:0, state};
  }
  function check(snap) {
    if (snap.epoch !== epoch || snap.seed !== seed || !Number.isSafeInteger(snap.tick)
        || snap.tick < 0 || Math.round(snap.state.t * 20) !== snap.tick
        || snap.state.paused !== false || snap.state.speed !== 1
        || !snap.state.lab.review || !snap.state.chronicle)
      throw Error('Incompatible shared life. Please refresh the page.');
    return snap;
  }
  function advance(snap, target) {
    if (!Number.isSafeInteger(target) || target < snap.tick) throw Error('Invalid public time');
    while (snap.tick < target) {
      Vp(snap.state, 0.05);
      snap.tick++;
    }
  }
  return {start, check, advance, tickAt, epoch, seed};
}

const timeline=publicClock(Ou,hi,Bs,Vp);
