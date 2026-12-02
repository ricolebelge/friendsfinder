// Couche de données : Firestore en production, serveur de test local pour les tests automatisés.
// Interface commune :
//   watch(coll, cb)              -> cb({ id: data, ... }) à chaque changement
//   set(coll, id, data, merge)   -> fusion profonde si merge = true
//   del(coll, id)
// Les collections vivent sous sessions/{sid}/{coll}/{id}.

import { firebaseConfig } from './config.js';

export async function openStore(sid) {
  const mockUrl = new URLSearchParams(location.search).get('mock');
  if (mockUrl && import.meta.env.DEV) return openMockStore(sid, mockUrl);
  if (!firebaseConfig.projectId) {
    throw new Error("Configuration Firebase manquante dans src/config.js");
  }
  return openFirestore(sid);
}

async function openFirestore(sid) {
  const { initializeApp } = await import('firebase/app');
  const {
    initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
    collection, doc, onSnapshot, setDoc, deleteDoc
  } = await import('firebase/firestore');

  const app = initializeApp(firebaseConfig);
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });

  return {
    watch(coll, cb) {
      return onSnapshot(collection(db, 'sessions', sid, coll), (snap) => {
        const out = {};
        snap.forEach((d) => { out[d.id] = d.data(); });
        cb(out);
      }, (err) => console.error('Firestore', coll, err));
    },
    set(coll, id, data, merge = true) {
      return setDoc(doc(db, 'sessions', sid, coll, id), data, { merge });
    },
    del(coll, id) {
      return deleteDoc(doc(db, 'sessions', sid, coll, id));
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
  const subs = {};
  const queue = [];
  const send = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); else queue.push(m); };
  ws.onopen = () => { while (queue.length) ws.send(JSON.stringify(queue.shift())); };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.type === 'snap' && subs[m.coll]) subs[m.coll].forEach((cb) => cb(m.docs));
  };
  return Promise.resolve({
    watch(coll, cb) {
      (subs[coll] = subs[coll] || []).push(cb);
      send({ op: 'watch', sid, coll });
      return () => { subs[coll] = subs[coll].filter((c) => c !== cb); };
    },
    set(coll, id, data, merge = true) { send({ op: 'set', sid, coll, id, data, merge }); return Promise.resolve(); },
    del(coll, id) { send({ op: 'del', sid, coll, id }); return Promise.resolve(); }
  });
}
