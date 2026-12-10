// Couche de données : Firestore en production, serveur de test local pour les tests automatisés.
// Interface commune :
//   watch(coll, cb, live)        -> cb({ id: data, ... }, fromCache) : en direct si live = true,
//                                   sinon seulement à chaque refresh() (économie de batterie)
//   refresh()                    -> relit une fois toutes les collections suivies
// Les écritures locales sont appliquées tout de suite à la copie locale (cb appelé).
//   set(coll, id, data, merge)   -> fusion profonde si merge = true
//   del(coll, id)
// Les collections vivent sous sessions/{sid}/{coll}/{id}.

import { firebaseConfig } from './config.js';
import { initializeApp } from 'firebase/app';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, onSnapshot, getDocs, setDoc, deleteDoc
} from 'firebase/firestore';

export async function openStore(sid) {
  const mockUrl = new URLSearchParams(location.search).get('mock');
  if (mockUrl && import.meta.env.DEV) return openMockStore(sid, mockUrl);
  if (!firebaseConfig.projectId) {
    throw new Error("Configuration Firebase manquante dans src/config.js");
  }
  return openFirestore(sid);
}

let db = null;
function getDb() {
  if (db) return db;
  const app = initializeApp(firebaseConfig);
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
  return db;
}

// Copie locale commune aux deux magasins : les écritures s'y appliquent tout de suite,
// les lectures du serveur la remplacent collection par collection.
function localMirror() {
  const subs = {}, data = {};
  // Comme Firestore, les rappels sont asynchrones : l'appelant de set() finit son travail avant.
  const emit = (coll, fromCache) => queueMicrotask(() => (subs[coll] || []).forEach((cb) => cb({ ...(data[coll] || {}) }, fromCache)));
  return {
    subs,
    add(coll, cb) { (subs[coll] = subs[coll] || []).push(cb); },
    load(coll, docs, fromCache) { data[coll] = docs; emit(coll, fromCache); },
    set(coll, id, val, merge) {
      const cur = data[coll] || {};
      data[coll] = { ...cur, [id]: merge ? deepMerge(cur[id], val) : val };
      emit(coll, true);
    },
    del(coll, id) {
      const cur = { ...(data[coll] || {}) }; delete cur[id]; data[coll] = cur;
      emit(coll, true);
    }
  };
}

async function openFirestore(sid) {
  const db = getDb();
  const mirror = localMirror();
  const read = (snap) => { const out = {}; snap.forEach((d) => { out[d.id] = d.data(); }); return out; };

  return {
    watch(coll, cb, live = false) {
      mirror.add(coll, cb);
      if (live) {
        onSnapshot(collection(db, 'sessions', sid, coll), (snap) => mirror.load(coll, read(snap), snap.metadata.fromCache),
          (err) => console.error('Firestore', coll, err));
      }
    },
    async refresh() {
      await Promise.all(Object.keys(mirror.subs).map(async (coll) => {
        try {
          const snap = await getDocs(collection(db, 'sessions', sid, coll));
          mirror.load(coll, read(snap), snap.metadata.fromCache);
        } catch (e) { console.error('Firestore', coll, e); }
      }));
    },
    set(coll, id, data, merge = true) {
      mirror.set(coll, id, data, merge);
      setDoc(doc(db, 'sessions', sid, coll, id), data, { merge }).catch((e) => console.error('Firestore', coll, e));
      return Promise.resolve();
    },
    del(coll, id) {
      mirror.del(coll, id);
      deleteDoc(doc(db, 'sessions', sid, coll, id)).catch((e) => console.error('Firestore', coll, e));
      return Promise.resolve();
    }
  };
}

export function deepMerge(target, src) {
  const out = { ...(target || {}) };
  for (const [k, v] of Object.entries(src)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) out[k] = deepMerge(out[k], v);
    else out[k] = v;
  }
  return out;
}

function openMockStore(sid, url) {
  const ws = new WebSocket(url);
  const mirror = localMirror();
  const queue = [];
  const waiting = {}; // coll -> [resolve]
  // Comme Firestore, une lecture tient compte de nos écritures pas encore traitées par le serveur.
  let seq = 0;
  let pending = []; // écritures envoyées : { seq, coll, id, data, merge, del }
  const send = (m) => { m.seq = ++seq; if (ws.readyState === 1) ws.send(JSON.stringify(m)); else queue.push(m); return m; };
  ws.onopen = () => { while (queue.length) ws.send(JSON.stringify(queue.shift())); };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.type !== 'snap') return;
    pending = pending.filter((w) => w.seq > m.seq);
    const docs = { ...m.docs };
    for (const w of pending) {
      if (w.coll !== m.coll) continue;
      if (w.del) delete docs[w.id]; else docs[w.id] = w.merge ? deepMerge(docs[w.id], w.data) : w.data;
    }
    mirror.load(m.coll, docs, false);
    if (m.get) (waiting[m.coll] || []).splice(0).forEach((r) => r());
  };
  return Promise.resolve({
    watch(coll, cb, live = false) {
      mirror.add(coll, cb);
      if (live) send({ op: 'watch', sid, coll });
    },
    refresh() {
      return Promise.all(Object.keys(mirror.subs).map((coll) => new Promise((res) => {
        (waiting[coll] = waiting[coll] || []).push(res);
        send({ op: 'get', sid, coll });
      })));
    },
    set(coll, id, data, merge = true) {
      mirror.set(coll, id, data, merge);
      const m = send({ op: 'set', sid, coll, id, data, merge });
      pending.push({ seq: m.seq, coll, id, data, merge });
      return Promise.resolve();
    },
    del(coll, id) {
      mirror.del(coll, id);
      const m = send({ op: 'del', sid, coll, id });
      pending.push({ seq: m.seq, coll, id, del: true });
      return Promise.resolve();
    }
  });
}
