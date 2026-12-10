// Serveur de test : imite Firestore (collections, fusion profonde, diffusion en temps réel aux collections suivies en direct, lecture ponctuelle avec get).
import { WebSocketServer } from 'ws';

function deepMerge(target, src) {
  const out = { ...(target || {}) };
  for (const [k, v] of Object.entries(src)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) out[k] = deepMerge(out[k], v);
    else out[k] = v;
  }
  return out;
}

const port = +(process.argv[2] || 8787);
const db = {}; // key `${sid}/${coll}` -> { id: data }
const watchers = {}; // key -> Set(ws)
const wss = new WebSocketServer({ port });

// seq : dernier message de ce client traité par le serveur (le client réapplique ses écritures plus récentes).
function broadcast(key) {
  const [, coll] = key.split('/');
  for (const ws of watchers[key] || []) {
    if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'snap', coll, docs: db[key] || {}, seq: ws.lastSeq || 0 }));
  }
}

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    const m = JSON.parse(raw);
    const key = `${m.sid}/${m.coll}`;
    ws.lastSeq = m.seq || 0;
    if (m.op === 'watch') {
      (watchers[key] = watchers[key] || new Set()).add(ws);
      ws.send(JSON.stringify({ type: 'snap', coll: m.coll, docs: db[key] || {}, seq: ws.lastSeq }));
      return;
    }
    if (m.op === 'get') {
      ws.send(JSON.stringify({ type: 'snap', coll: m.coll, docs: db[key] || {}, get: true, seq: ws.lastSeq }));
      return;
    }
    db[key] = db[key] || {};
    if (m.op === 'set') db[key][m.id] = m.merge ? deepMerge(db[key][m.id], m.data) : m.data;
    if (m.op === 'del') delete db[key][m.id];
    broadcast(key);
  });
  ws.on('close', () => { for (const s of Object.values(watchers)) s.delete(ws); });
});
console.log('mock ready on', port);
