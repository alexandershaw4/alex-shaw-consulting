/** One browser-local lifetime. Checkpoint and event commits are atomic. */
const DATABASE = 'island-observatory-browser-v1';
const MEMORY_LIMIT = 1000;
const clone = value => structuredClone(value);
const requested = request => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error('Browser storage request failed.'));
});
const completed = transaction => new Promise((resolve, reject) => {
  transaction.oncomplete = resolve;
  transaction.onabort = () => reject(transaction.error || new Error('Browser storage transaction failed.'));
  transaction.onerror = () => {};
});

export class BrowserStore {
  constructor() {
    this.db = null;
    this.mode = 'session-only';
    this.reason = '';
    this.memoryRun = null;
    this.memoryEvents = new Map();
  }
  async open({persist = true} = {}) {
    if (!persist) {
      this.reason = 'This browser cannot coordinate saved lifetimes across tabs. This tab uses a temporary lifetime.';
      return;
    }
    try {
      if (!globalThis.indexedDB) throw new Error('IndexedDB is not available.');
      this.db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          db.createObjectStore('run');
          db.createObjectStore('events', {keyPath: 'tick'});
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('Saved Island is open in an incompatible tab.'));
      });
      this.db.onversionchange = () => this.db.close();
      this.mode = 'persistent';
    } catch (error) {
      this.reason = `Automatic saving is unavailable (${error.message}). Export a checkpoint before leaving. Only the latest ${MEMORY_LIMIT} observations are retained in this tab.`;
    }
  }
  async load() {
    if (!this.db) return clone(this.memoryRun);
    const tx = this.db.transaction('run', 'readonly');
    return (await requested(tx.objectStore('run').get('current'))) ?? null;
  }
  async replace(run, events = []) {
    if (!this.db) {
      this.memoryRun = clone(run);
      this.memoryEvents = new Map(events.slice(-MEMORY_LIMIT).map(event => [event.tick, clone(event)]));
      return;
    }
    const tx = this.db.transaction(['run', 'events'], 'readwrite');
    const done = completed(tx);
    const table = tx.objectStore('events');
    table.clear();
    for (const event of events) table.put(event);
    tx.objectStore('run').put(run, 'current');
    await done;
  }
  async append(previous, next, event) {
    if (event.tick !== previous.checkpoint.world.tick || next.checkpoint.world.tick !== event.tick + 1)
      throw new Error('A saved checkpoint must immediately follow its observation.');
    if (!this.db) {
      if (this.memoryRun?.run_id !== previous.run_id || this.memoryRun?.checkpoint.world.tick !== event.tick)
        throw new Error('The saved lifetime changed. Reload this page.');
      this.memoryRun = clone(next);
      this.memoryEvents.set(event.tick, clone(event));
      if (this.memoryEvents.size > MEMORY_LIMIT) this.memoryEvents.delete(this.memoryEvents.keys().next().value);
      return;
    }
    const tx = this.db.transaction(['run', 'events'], 'readwrite');
    const done = completed(tx);
    const runTable = tx.objectStore('run');
    const reading = runTable.get('current');
    let conflict = false;
    reading.onsuccess = () => {
      const saved = reading.result;
      if (saved?.run_id !== previous.run_id || saved?.checkpoint.world.tick !== event.tick) {
        conflict = true;
        tx.abort();
        return;
      }
      runTable.put(next, 'current');
      tx.objectStore('events').add(event);
    };
    try { await done; }
    catch (error) {
      if (conflict) throw new Error('Another tab changed this lifetime. Reload before continuing.');
      throw error;
    }
  }
  async update(run) {
    if (!this.db) { this.memoryRun = clone(run); return; }
    const tx = this.db.transaction('run', 'readwrite');
    const done = completed(tx);
    tx.objectStore('run').put(run, 'current');
    await done;
  }
  async event(tick) {
    if (!this.db) return clone(this.memoryEvents.get(tick) ?? null);
    return (await requested(this.db.transaction('events', 'readonly').objectStore('events').get(tick))) ?? null;
  }
  async history(start = 0, limit = 120) {
    if (!this.db) return [...this.memoryEvents.values()].filter(event => event.tick >= start).slice(0, limit).map(clone);
    const table = this.db.transaction('events', 'readonly').objectStore('events');
    return requested(table.getAll(IDBKeyRange.lowerBound(start), limit));
  }
  async firstTick() {
    if (!this.db) return this.memoryEvents.keys().next().value ?? null;
    const request = this.db.transaction('events', 'readonly').objectStore('events').openKeyCursor();
    const cursor = await requested(request);
    return cursor?.key ?? null;
  }
  async all() {
    if (!this.db) return [...this.memoryEvents.values()].map(clone);
    return requested(this.db.transaction('events', 'readonly').objectStore('events').getAll());
  }
}
