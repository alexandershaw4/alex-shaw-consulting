// Apply the same opt-in model to the build-time simulation and the public viewer.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const model = fs.readFileSync(path.join(__dirname, 'hobby-model.js'), 'utf8');

function applyHobbies(code, activationTick) {
  assert(Number.isSafeInteger(activationTick) && activationTick >= 0, 'Expected an absolute cutover tick');
  function edit(before, after) {
    const index = code.indexOf(before);
    assert(index >= 0 && index === code.lastIndexOf(before), 'Ambiguous hobby integration point: '+before.slice(0,60));
    code = code.replace(before, () => after);
  }

  // The snapshot AT the cutover is wholly legacy. Only later experiences may
  // acquire leisure value. Never stamp a pre-transition plan or ranking row.
  edit('function ts(n){let e=[],', model + '\n' +
    'function mossHobbiesActive(state){return Math.round(state.t*20)>'+activationTick+'}\n'+
    'function ts(n){const hobbyActive=mossHobbiesActive(n);let e=[],');
  edit('T+=L.pref+E;let w=',
    'const hobbyBonus=hobbyActive?mossHobbyBonus(n,s,f):0;T+=hobbyActive?L.pref+E+hobbyBonus:L.pref+E;let w=');
  edit('net:N,reason:L.reason','net:N,...(hobbyActive?{hobbyBonus}:{}),reason:L.reason');
  edit('if(!e.length)return;n.range!=="bay"&&qf(n,e,Ds,Ko);let t=e[0];n.plan=',`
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
    n.plan=`);
  edit('n.last[t]=n.t,n.visits[t]=','mossHobbiesActive(n)&&mossLearnPastime(n,t,i,s);n.last[t]=n.t,n.visits[t]=');
  return code;
}
module.exports = {applyHobbies};
