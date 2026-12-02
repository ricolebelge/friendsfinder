// Couche de données : Firestore en production, serveur de test local pour les tests automatisés.
// Interface commune :
//   watch(coll, cb)              -> cb({ id: data, ... }) à chaque changement
//   set(coll, id, data, merge)   -> fusion profonde si merge = true
//   del(coll, id)
// Les collections vivent sous sessions/{sid}/{coll}/{id}.

import { firebaseConfig } from './config.js';
import { initializeApp } from 'firebase/app';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, onSnapshot, setDoc, deleteDoc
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

async function openFirestore(sid) {
  const db = getDb();

  return {
    watch(coll, cb) {
      return onSnapshot(collection(db, 'sessions', sid, coll), { includeMetadataChanges: true }, (snap) => {
        const out = {};
        snap.forEach((d) => { out[d.id] = d.data(); });
        cb(out, snap.metadata.fromCache);
      }, (err) => console.error('Firestore', coll, err));
    },
    set(coll, id, data, merge = true) {
      setDoc(doc(db, 'sessions', sid, coll, id), data, { merge }).catch((e) => console.error('Firestore', coll, e));
      return Promise.resolve();
    },
    del(coll, id) {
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
