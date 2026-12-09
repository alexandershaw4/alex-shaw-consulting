/** Promise-based main-thread adapter for the browser simulation worker. */
const worker = new Worker(new URL('./browser-worker.js?build=20261209.2', import.meta.url),
  {type:'module',name:'island-observatory-20261209.2'});
const pending = new Map(), listeners = new Set();
let sequence = 0, latestStatus = null, startupError = null, visibilityPaused = false;

export function subscribe(listener) {
  listeners.add(listener);
  if (latestStatus) listener({type:'status',status:latestStatus});
  if (startupError) listener({type:'error',message:startupError});
  return () => listeners.delete(listener);
}
function emit(event) {
  for (const listener of listeners) {
    try { listener(event); } catch (error) { console.error(error); }
  }
}
export function request(command, payload = {}) {
  return new Promise((resolve,reject) => {
    const id = ++sequence;
    pending.set(id,{resolve,reject});
    try { worker.postMessage({id,command,payload}); }
    catch (error) { pending.delete(id); reject(error); }
  });
}
worker.onmessage = ({data}) => {
  if (data.type) {
    if (data.type === 'status') latestStatus = data.status;
    if (data.type === 'error') startupError = data.message;
    emit(data); return;
  }
  const promise = pending.get(data.id);
  if (!promise) return;
  pending.delete(data.id);
  if (data.error) promise.reject(new Error(data.error)); else promise.resolve(data.result);
};
worker.onerror = event => {
  startupError = event.message || 'The browser simulation could not start.';
  for (const promise of pending.values()) promise.reject(new Error(startupError));
  pending.clear(); emit({type:'error',message:startupError});
};
export const ready = request('init');
// A UI may attach after this module's initial import. Keep rejection observable
// through ready and subscribers without an unhandled Promise rejection.
ready.catch(error => { startupError = error.message; emit({type:'error',message:error.message}); });

export async function readJSON(path) {
  await ready;
  const url = new URL(path,location.href), route = url.pathname;
  if (route.endsWith('/api/status')) return request('status');
  if (route.endsWith('/api/world')) return request('world');
  if (route.endsWith('/api/history')) return request('history',{start:Number(url.searchParams.get('start') ?? 0),limit:Number(url.searchParams.get('limit') ?? 120)});
  let match = route.match(/\/api\/ticks\/(\d+)$/);
  if (match) return request('event',{tick:Number(match[1])});
  match = route.match(/\/api\/counterfactual\/(\d+)$/);
  if (match) return request('counterfactual',{tick:Number(match[1]),resident:url.searchParams.get('resident') ?? 'amber'});
  throw new Error(`Unsupported browser API path: ${route}`);
}

document.addEventListener('visibilitychange', async () => {
  try {
    await ready;
    if (document.hidden) {
      const status = await request('status');
      visibilityPaused = !status.paused && !status.error;
      if (visibilityPaused) await request('pause');
    } else if (visibilityPaused) {
      visibilityPaused = false;
      await request('resume');
    }
  } catch (error) { emit({type:'error',message:error.message}); }
});
