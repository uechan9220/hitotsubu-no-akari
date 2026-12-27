// 記録の置き場。IndexedDB に残し、使えない所では localStorage、どちらもだめなら、閉じるまでの間だけ覚えておく。
// 読むのは起動の時に1回だけなので、ほかのファイルからは localStorage と同じように、待たずに使える
const Store = (() => {
  const DB = 'hitotsubu-no-akari', OS = 'kv', STAMP = 'hitotsubu.t', PRE = 'hitotsubu.', JOUR = 'hitotsubu-j', mem = new Map();
  let db = null, local = null, now = 0, last = Promise.resolve();
  try { localStorage.setItem(PRE + 'try', '1'); localStorage.removeItem(PRE + 'try'); local = localStorage; } catch {}
  const open = () => new Promise(ok => {
    let late = false; const end = v => { if (late) { v?.close(); return; } late = true; ok(v); };
    setTimeout(end, 2500, null);
    try {
      const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore(OS);
      q.onsuccess = () => end(q.result); q.onerror = q.onblocked = () => end(null);
    } catch { end(null); }
  });
  const readDb = d => new Promise(ok => {
    const m = new Map(); try {
      const t = d.transaction(OS), c = t.objectStore(OS).openCursor(); c.onsuccess = () => { const r = c.result; if (r) { m.set(r.key, r.value); r.continue(); } };
      t.oncomplete = () => ok(m); t.onerror = t.onabort = () => ok(null);
    } catch { ok(null); }
  });
  const readLocal = () => { const m = new Map(); if (local) for (let i = 0; i < local.length; i++) { const k = local.key(i); if (k.startsWith(PRE)) m.set(k, local.getItem(k)); } return m; };
  const put = (pairs) => {
    now = Math.max(now + 1, Date.now()); const me = now, all = [...pairs, [STAMP, String(me)]];
    const toLocal = () => { if (local) try { for (const [k, v] of all) v == null ? local.removeItem(k) : local.setItem(k, v); } catch {} };
    if (!db) { toLocal(); return; }
    // 書きこみの途中で画面を閉じられても残るように、終わるまで控えを置く
    if (local) try { local.setItem(JOUR, JSON.stringify({ t: me, all: [...mem] })); } catch {}
    const clean = () => { if (local && me === now) try { local.removeItem(JOUR); } catch {} };
    last = new Promise(ok => {
      try {
        const t = db.transaction(OS, 'readwrite'), s = t.objectStore(OS); for (const [k, v] of all) v == null ? s.delete(k) : s.put(v, k);
        t.oncomplete = () => { clean(); ok(); }; t.onerror = t.onabort = () => { toLocal(); ok(); };
      } catch { db = null; toLocal(); ok(); }
    });
  };
  // 新しいほうを使う。前の版は localStorage だけに残していたので、はじめの1回はそこから移す
  const ready = (async () => {
    db = await open(); let a = db && await readDb(db); if (db && !a) { db.close(); db = null; }
    if (db) db.onversionchange = () => { db?.close(); db = null; };
    const b = readLocal(), ta = a ? +a.get(STAMP) || 0 : -1, tb = b.size ? +b.get(STAMP) || 1 : 0, old = a && ta >= tb ? a : b;
    let j = null; try { j = JSON.parse(local.getItem(JOUR)); } catch {}
    const use = j && Array.isArray(j.all) && j.t > Math.max(ta, tb) ? new Map(j.all) : old; now = Math.max(ta, tb, use === old ? 0 : j.t);
    for (const [k, v] of use) if (k !== STAMP) mem.set(k, v);
    if (db && use !== a && (use !== b || b.size)) put([...mem]);
  })();
  return {
    ready, get ok() { return !!(db || local); }, get idle() { return last; }, get kind() { return db ? 'indexedDB' : local ? 'localStorage' : 'なし'; },
    getItem: k => mem.has(k) ? mem.get(k) : null,
    setItem(k, v) { v = String(v); if (mem.get(k) === v) return; mem.set(k, v); put([[k, v]]); },
    removeItem(k) { mem.delete(k); put([[k, null]]); },
  };
})();
