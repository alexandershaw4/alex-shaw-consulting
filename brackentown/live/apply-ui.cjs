'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const asset = name => fs.readFileSync(path.join(__dirname,name),'utf8');

// Apply only to the public spectator page after building the original shared view.
function applyUi(html) {
  function replace(from,to) {
    assert(html.includes(from) && html.indexOf(from)===html.lastIndexOf(from),'Public UI anchor changed: '+from.slice(0,80));
    html = html.replace(from,()=>to);
  }
  replace('async function v1(n){', asset('venues.js')+'\nasync function v1(n){');
  replace("function te(ie,q,K,Q,W){let fe=q.x*10",
    "const updateVisitDoor=makeVisitDoor(t);function te(ie,q,K,Q,W){const visitPose=sampleVisitPose(ie,q);updateVisitDoor(visitPose);let fe=q.x*10");
  replace("L.position.set(fe,m,ue),P.position.set(fe,m+.013,ue);let V=Math.PI/2-q.yaw",
    "const actorX=visitPose?.x??fe, actorZ=visitPose?.z??ue, actorY=m+xt(actorX,actorZ)-be;\nL.position.set(actorX,actorY,actorZ);P.position.set(actorX,actorY+.013,actorZ);\nlet V=Math.PI/2-(visitPose?.yaw??q.yaw)");
  replace("if(L.visible=P.visible=oe!==\"eyes\",oe===\"eyes\")",
    "if(L.visible=P.visible=oe!==\"eyes\"&&!visitPose?.inside,oe===\"eyes\")");
  replace("w(K,q.speed>0?1.55:0,ie.plan?.stage===\"touch\"?Me:null)",
    "w(K,q.speed>0||visitPose?.moving?1.55:0,ie.plan?.stage===\"touch\"&&!visitPose?.moving?Me:null)");
  replace("    ai.draw(Oe,pos,A1,dt,_h);",
    "    pos.visitFraction=fraction;\n    ai.draw(Oe,pos,A1,dt,_h);");
  replace("s?i.verb+\"  \\xB7  \"+Math.ceil",
    "s?(indoorVisits.has(t.id)?\"Inside \u00b7 \":\"\")+i.verb+\"  \\xB7  \"+Math.ceil");
  // A separate public journal link. Keep the existing in-town log and controls intact.
  const journalLink = '<a class="pill guide-link" style="position:absolute;top:calc(100% + 8px);left:auto;right:0;padding:10px 12px" href="https://moss-brackentown-journal.alexandershaw4.chatgpt.site/" target="_blank" rel="noopener" aria-label="Moss’s Journal (opens in a new tab)" title="Explore daily logs, interests and discoveries">Moss’s Journal <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M8 4Q5 2 1 3v10q4-1 7 1 3-2 7-1V3q-4-1-7 1v10"/></svg></a>';
  replace('<nav class="flex">', '<nav class="flex">'+journalLink);
  const journalButton="<button data-open=\"life\" aria-label=\"Journal\"><span data-glyph=\"book\"></span><span class=\"labels\">Journal</span></button>";
  replace(journalButton,journalButton+
    "<button data-open=\"moss\" aria-label=\"Moss dashboard\" title=\"Moss dashboard (P)\" aria-controls=\"detail\" aria-expanded=\"false\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"8\" r=\"3.3\"/><path d=\"M5 20v-1a7 7 0 0 1 14 0v1\"/></svg><span class=\"labels\">Moss</span></button>");
  replace('</head>', '<style>\n'+asset('dashboard.css')+'\n</style></head>');
  replace('function ll(name) {', asset('dashboard.js')+'\nfunction ll(name) {');
  replace("map:'Town map',about:'One shared life'", "map:'Town map',about:'One shared life',moss:'Moss'");
  replace("if (name==='map') sM();", "if (name==='map') sM();\n    if (name==='moss') mossDashboardMount();");
  replace('Ts==="life"&&aM()', 'Ts==="life"&&aM(),Ts==="moss"&&mossDashboardRender(Oe)');
  replace("KeyJ:'life'", "KeyJ:'life',KeyP:'moss'");
  replace('function I1(){tu?.destroy()', `function I1(){const mossButton=document.querySelector('[data-open="moss"]');if(mossButton?.getAttribute('aria-expanded')==='true'){mossButton.setAttribute('aria-expanded','false');mossButton.focus({preventScroll:true})}tu?.destroy()`);
  replace('        Oe=snap.state;', '        mossViewReady=false;\n        Oe=snap.state;');
  replace('      sync.dataset.tick=snap.tick;', '      mossViewReady=true;\n      sync.dataset.tick=snap.tick;');
  replace('function L1(){let n=We("#map");','function L1(n=We("#map")){');
  replace('<footer class="bottom flex split">','<footer class="bottom flex split"><small id="shared-view-note" hidden>Town map · 3D view unavailable</small>');
  replace('  await Promise.all([refresh(),v1(S1).then(renderer=>{ai=renderer;ai.size(Io)})]);', `
  async function openTownView() {
    try {
      ai=await v1(S1);
      ai.size(Io);
    } catch (error) {
      console.warn('Opening the town map because the 3D view is unavailable.',error);
      const map=document.createElement('canvas');
      map.id='shared-town-map';map.width=1440;map.height=906;
      map.setAttribute('aria-label','Town map showing Moss and his route');
      S1.insertAdjacentElement('afterend',map);
      S1.hidden=true;
      document.body.classList.add('shared-map-view');
      We('#shared-view-note').hidden=false;
      ai={view:{mode:'map',point:{}},size(){},change(){},draw(){L1(map)}};
    }
  }
  await Promise.all([refresh(),openTownView()]);`);
  return html;
}
module.exports = { applyUi };
