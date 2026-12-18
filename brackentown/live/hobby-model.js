// A bounded memory of leisure experiences, formed only after this version starts.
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
