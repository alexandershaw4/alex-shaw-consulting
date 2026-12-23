importScripts('model.js','record.js')
let cursor
onmessage=async ({data:{tick,snapshot}})=>{
 try{
   if(cursor?.tick!==tick)cursor=timeline.check(snapshot||await (await fetch('checkpoint.json')).json())
   if(cursor.tick!==tick)throw Error('Mismatched replay')
   const target=Math.floor(timeline.tickAt(Date.now()))
   if(target<tick-60)throw Error('Your device clock is behind this journal.')
   const events=record(cursor,Math.max(tick,target))
   postMessage({events,tick:cursor.tick,snapshot:cursor})
 }catch(e){cursor=null;postMessage({error:e.message})}
}
