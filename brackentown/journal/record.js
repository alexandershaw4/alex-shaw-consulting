// Read-only observer. model.js contains the shared project's own clock and headless decision code.
function record(life,target) {
  const events=[], s=life.state;
  if(!life.tick&&s.log.length)events.push({tick:0,notes:s.log.slice().reverse().map(l=>[l.tag,l.msg])});
  let previous=s.log[0],done=s.done,art=s.totalArt,idea=s.lab.total;
  while(life.tick<target) {
    const id=s.plan?.id, place=id && Fs(s)[id]?.name
    timeline.advance(life,life.tick+1)
    if(previous===s.log[0]&&done===s.done&&art===s.totalArt&&idea===s.lab.total)continue;
    const e={tick:life.tick,notes:[]};
    for(let i=0;i<s.log.length&&s.log[i]!==previous;i++) e.notes.unshift([s.log[i].tag,s.log[i].msg])
    if(done!==s.done){
      e.id=id;e.place=place;
      const topic=mossPastimes[id], entry=s.hobbies?.items[topic]
      if(topic)e.topic=topic;
      if(entry&&entry.lastAt===s.t){
        e.chosen=entry.recentPractice.at(-1).chosen
        e.stage=mossHobbyStage(entry)
      }
    }
    if(art!==s.totalArt){const {title,index,paint}=s.art[0];e.print={title,index,paint}}
    if(idea!==s.lab.total){const a=s.lab.rules.find(r=>r.id===s.lab.total);if(a)e.idea=[a.id,Ci(a),a.reason]}
    events.push(e)
    previous=s.log[0];done=s.done;art=s.totalArt;idea=s.lab.total
  }
  return events
}
