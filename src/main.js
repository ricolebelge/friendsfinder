import 'leaflet/dist/leaflet.css';
import './style.css';
import L from 'leaflet';
import { openStore } from './store.js';
import { VENUE, OFFLINE_BBOX, OFFLINE_ZOOMS, RULES } from './config.js';

// ---------- Constantes ----------
const COLORS = [
  ['Bleu', '#4EA8FF'], ['Rose', '#FF6FB5'], ['Orange', '#FF9F43'], ['Violet', '#A78BFA'],
  ['Turquoise', '#2DD4BF'], ['Citron', '#D9F99D'], ['Corail', '#FB7185'], ['Blanc', '#F2F2F5'],
  ['Jaune', '#FDE047'], ['Vert', '#4ADE80'], ['Lavande', '#C4B5FD'], ['Ciel', '#7DD3FC']
];
const HELP = 'SOS';
const BAR = 'Au bar';
const STATUSES = ['Je suis plein', "J'ai faim", 'Fatigué', BAR, 'Toilettes', 'Batterie faible', 'Je rentre', HELP];
const PLACES = [['taxi', 'Dépose taxi', 'T'], ['parking', 'Parking', 'P']];
const HOT_TTL_MIN = 30;
const BEERS = ['Petite bière', 'Grande bière'];
const SOFTS = ['Coca', 'Fanta', 'Sprite', 'Eau plate', 'Eau pétillante', 'Red Bull'];
const SPIRITS = ['Whisky', 'Vodka', 'Rhum'];
const DRINK_CATS = ['Bières', 'Softs', 'Alcools'];
function drinkCat(d) {
  if (!d) return 'Bières';
  if (BEERS.includes(d)) return 'Bières';
  if (SOFTS.includes(d)) return 'Softs';
  return 'Alcools';
}
const RANK = [
  { lab: 'Prochain', css: 'var(--green)', hex: '#3DDC84' },
  { lab: 'Ensuite', css: 'var(--yellow)', hex: '#FFD23F' },
  { lab: 'Dernière chance', css: 'var(--red)', hex: '#FF5A5F' }
];
const LATER = { lab: 'Plus tard', css: 'var(--muted)', hex: '#8A8DA3' };
const rk = (i) => RANK[i] || LATER;
const ANSWERS = [['go', "J'y serai", 'g'], ['late', 'En retard', 'y'], ['no', 'Je passe', 'r']];
const MIN = 60 * 1000;

// ---------- Outils ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now();
const pad = (n) => String(n).padStart(2, '0');
const hhmm = (t) => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const rid = (n = 12) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
function until(t) {
  const ms = t - now();
  if (ms <= 0) return "C'est l'heure !";
  const m = Math.floor(ms / MIN);
  if (m < 1) return "dans moins d'1 min";
  if (m < 60) return 'dans ' + m + ' min';
  return 'dans ' + Math.floor(m / 60) + ' h ' + pad(m % 60);
}
function ago(t) {
  if (!t) return '?';
  const m = Math.floor((now() - t) / MIN);
  if (m < 1) return 'maintenant';
  if (m < 60) return m + ' min';
  return Math.floor(m / 60) + ' h';
}
function dist(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

function getUid() {
  let u = lsGet('ff:uid');
  if (!u) { u = rid(16); lsSet('ff:uid', u); }
  return u;
}

// ---------- Etat ----------
const S = {
  sid: null, store: null, uid: getUid(), me: null,
  members: {}, rdvs: {}, meta: {}, ready: { members: false, rdvs: false, meta: false },
  startedAt: now(), started: false, sheet: null, newPin: null, delay: 30,
  myPos: null, lastSent: null, centered: false, geoError: null,
  form: { name: 'TML Thaïlande', pseudo: '', color: null }, mk: {}, pk: {}, newMk: null, map: null
};
const root = $('#root');

// ---------- Démarrage ----------
const params = new URLSearchParams(location.search);
S.sid = params.get('s');
if (S.sid) boot(); else renderCreate();

function sessionUrl(sid) {
  const p = new URLSearchParams(location.search);
  p.set('s', sid);
  return location.origin + location.pathname + '?' + p.toString();
}
function inviteUrl() {
  return location.origin + location.pathname + '?s=' + S.sid;
}

async function boot() {
  try {
    S.store = await openStore(S.sid);
  } catch (e) {
    root.innerHTML = `<div class="join"><h1>Oups</h1><p class="err">${esc(e.message)}</p></div>`;
    return;
  }
  S.me = lsGet('ff:' + S.sid);
  S.store.watch('members', (d) => onData('members', d));
  S.store.watch('rdvs', (d) => onData('rdvs', d));
  S.store.watch('meta', (d) => onData('meta', d));
  if (S.me) startApp(); else renderJoin();
}

// ---------- Ecrans d'accueil ----------
function swatchesHtml(taken) {
  return COLORS.map(([nom, hex]) => {
    const isTaken = taken.includes(hex);
    const on = S.form.color === hex;
    return `<button class="swatch ${on ? 'on' : ''}" data-act="color" data-v="${hex}" aria-label="${nom}" ${isTaken ? 'disabled' : ''}><span style="background:${hex}"></span></button>`;
  }).join('');
}

function renderCreate() {
  root.innerHTML = `<div class="join">
    <div><h1>Friendsfinder</h1><p class="sub">Crée la session de ton groupe, puis partage le lien d'invitation.</p></div>
    <div class="field"><label for="f-name">Nom de la session</label><input id="f-name" maxlength="30" value="${esc(S.form.name)}"></div>
    <div class="field"><label for="f-pseudo">Ton pseudo</label><input id="f-pseudo" maxlength="20" placeholder="Ex. : Eric" value="${esc(S.form.pseudo)}"></div>
    <div class="field"><span class="lab">Ta pastille de couleur</span><div class="swatches" id="sw">${swatchesHtml([])}</div></div>
    <button class="btn" data-act="create" style="margin-top:auto">Créer la session</button>
    <p class="err hidden" id="f-err"></p>
  </div>`;
}

function renderJoin() {
  const info = S.meta.info || {};
  const taken = Object.entries(S.members).filter(([id]) => id !== S.uid).map(([, m]) => m.color);
  if (taken.includes(S.form.color)) S.form.color = null;
  const n = Object.keys(S.members).length;
  root.innerHTML = `<div class="join">
    <div style="margin-top:24px"><p class="sub">${info.byName ? esc(info.byName) + " t'invite dans la session" : 'Invitation à la session'}</p>
    <h1 style="margin-top:4px">${esc(info.name || '...')}</h1><p class="sub">${n} ami${n > 1 ? 's' : ''} déjà connecté${n > 1 ? 's' : ''}</p></div>
    <div class="field"><label for="f-pseudo">Ton pseudo</label><input id="f-pseudo" maxlength="20" placeholder="Ex. : Tom" value="${esc(S.form.pseudo)}"></div>
    <div class="field"><span class="lab">Ta pastille de couleur</span><div class="swatches" id="sw">${swatchesHtml(taken)}</div></div>
    <p class="note" style="margin-top:auto">Ta position n'est partagée qu'avec cette session, et seulement quand l'appli est ouverte.</p>
    <button class="btn" data-act="join">Rejoindre</button>
    <p class="err hidden" id="f-err"></p>
  </div>`;
}

function formError(msg) {
  const e = $('#f-err');
  if (e) { e.textContent = msg; e.classList.remove('hidden'); }
}

function readForm() {
  const p = $('#f-pseudo'); const n = $('#f-name');
  if (p) S.form.pseudo = p.value.trim();
  if (n) S.form.name = n.value.trim();
}

async function doCreate() {
  readForm();
  if (!S.form.name) return formError('Donne un nom à la session.');
  if (!S.form.pseudo) return formError('Choisis un pseudo.');
  if (!S.form.color) return formError('Choisis une couleur.');
  S.sid = rid(12);
  history.replaceState(null, '', sessionUrl(S.sid));
  try { S.store = await openStore(S.sid); } catch (e) { return formError(e.message); }
  await S.store.set('meta', 'info', { name: S.form.name, by: S.uid, byName: S.form.pseudo, createdAt: now() }, false);
  saveMe();
  S.store.watch('members', (d) => onData('members', d));
  S.store.watch('rdvs', (d) => onData('rdvs', d));
  S.store.watch('meta', (d) => onData('meta', d));
  startApp();
  openSheet({ type: 'invite', first: true });
}

function doJoin() {
  readForm();
  if (!S.form.pseudo) return formError('Choisis un pseudo.');
  if (!S.form.color) return formError('Choisis une couleur.');
  saveMe();
  startApp();
}

function saveMe() {
  S.me = { pseudo: S.form.pseudo, color: S.form.color };
  lsSet('ff:' + S.sid, S.me);
  S.store.set('members', S.uid, { pseudo: S.me.pseudo, color: S.me.color, joinedAt: now() });
}

// ---------- Données temps réel ----------
function onData(coll, docs) {
  const prev = S[coll];
  S[coll] = docs;
  S.ready[coll] = true;
  if (!S.started) {
    if (!S.me && S.sid) renderJoin();
    return;
  }
  if (coll === 'members') detectMembers(prev, docs);
  if (coll === 'rdvs') detectRdvs(prev, docs);
  if (coll === 'meta') detectMeta(prev, docs);
  renderTop(); renderTiles(); renderMarkers(); renderStatuses(); renderTBanner(); renderSosBanner();
  if (coll === 'meta' && S.sheet && S.sheet.type === 'sos' && !sosActive()) S.sheet = null;
  if (coll === 'meta' && S.sheet && S.sheet.type === 'tournee' && prev.tournee && !prev.tournee.closed && !tourneeView()) S.sheet = null;
  if (S.sheet && ['rdv', 'tournee', 'sos', 'places'].includes(S.sheet.type)) renderSheet();
  else if (!S.sheet) renderSheet();
}

const fresh = (t) => t && t > S.startedAt;

function detectMembers(prev, docs) {
  for (const [id, m] of Object.entries(docs)) {
    if (id === S.uid) continue;
    const p = prev[id] || {};
    if (m.hotAt && fresh(m.hotAt) && m.hotAt !== p.hotAt) {
      toast(`${m.pseudo} : le set est top ici !`, { color: m.color, btn: 'Voir', onBtn: () => focusHot(id) });
    }
    if (m.status && fresh(m.statusAt) && m.statusAt !== p.statusAt) {
      if (m.status !== BAR && m.status !== HELP && m.status) {
        toast(`${m.pseudo} : ${m.status}`, { color: m.color });
      }
    }
  }
}

function detectRdvs(prev, docs) {
  for (const [id, r] of Object.entries(docs)) {
    if (!prev[id] && r.by !== S.uid && fresh(r.createdAt)) {
      toast(`${r.byName} propose un RDV à ${hhmm(r.at)}`, { color: r.byColor, btn: 'Répondre', onBtn: () => openSheet({ type: 'rdv', id }) });
    }
  }
}

function detectMeta(prev, docs) {
  const ping = docs.ping;
  if (ping && ping.by !== S.uid && ping.at > now() - RULES.pingTtlMin * MIN) {
    const key = 'ff:ping:' + S.sid;
    if ((lsGet(key) || 0) < ping.at) {
      lsSet(key, ping.at);
      sendPositionNow();
      toast(`${ping.byName} demande où vous êtes : ta position est envoyée`, { color: ping.byColor });
    }
  }
  const sos = docs.sos, ps = prev.sos || {};
  if (sos && sos.by !== S.uid && fresh(sos.at)) {
    if (sos.at !== ps.at && !sos.ended) {
      toast(`SOS de ${sos.byName} !`, { color: sos.byColor, urgent: true });
      openSheet({ type: 'sos' });
    }
    if (sos.ended && !ps.ended && ps.at === sos.at) {
      toast(`${sos.byName} va bien : SOS terminé`, { color: sos.byColor });
    }
  }
  if (sos && sos.by === S.uid && sos.at === ps.at && !sos.ended) {
    for (const [uid, r] of Object.entries(sos.replies || {})) {
      const pr = (ps.replies || {})[uid];
      if (uid !== S.uid && r && (!pr || pr.r !== r.r)) {
        toast(r.r === 'come' ? `${r.pseudo} arrive !` : `${r.pseudo} ne sait pas venir`, { color: r.color, urgent: r.r === 'come' });
      }
    }
  }
  const t = docs.tournee, pt = prev.tournee || {};
  if (t && t.by !== S.uid) {
    if (fresh(t.openedAt) && t.openedAt !== pt.openedAt && !t.closed) {
      toast(`${t.byName} va au bar`, { color: t.byColor, btn: 'Ma boisson', onBtn: () => openSheet({ type: 'tournee' }), sticky: true });
    }
    if (t.closed && !pt.closed && pt.openedAt === t.openedAt && fresh(t.closedAt)) {
      toast(t.cancelled ? `${t.byName} a annulé la tournée` : `${t.byName} arrive avec la commande ! On se retrouve : ${meetInfo(t).text}`, { color: t.byColor, btn: t.cancelled ? null : 'Voir', onBtn: () => openSheet({ type: 'tournee' }) });
    }
  }
}

// ---------- Appli principale ----------
function startApp() {
  S.started = true;
  root.innerHTML = `<div class="app">
    <div class="top">
      <div style="min-width:0"><div class="title">Friendsfinder</div><button class="meta linkbtn" id="top-meta" data-act="members"></button></div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="iconbtn" data-act="invite" aria-label="Inviter des amis"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/></svg></button>
        <div class="clock"><span>Maintenant</span><b id="clock"></b></div>
      </div>
    </div>
    <div class="tiles" id="tiles"></div>
    <div id="sosbanner"></div>
    <div id="tbanner"></div>
    <div class="mapwrap">
      <div id="map"></div>
      <div class="mapbanner hidden" id="banner">Touche la carte pour placer le pin</div>
      <div class="netstate" id="net"></div>
      <button class="iconbtn mapbtn" data-act="center" aria-label="Me centrer sur la carte"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>
    </div>
    <div class="actions">
      <button class="btn" data-act="ping">Où êtes-vous ?</button>
      <button class="btn ghost" data-act="newrdv">+ Poser un RDV</button>
    </div>
    <div class="statuses" id="statuses"></div>
  </div>
  <div class="toasts" id="toasts"></div>
  <div id="sheet-root"></div>`;
  initMap();
  renderTop(); renderTiles(); renderMarkers(); renderStatuses(); renderTBanner(); renderSosBanner(); renderNet();
  startGeo();
  setInterval(tick, 1000);
  setInterval(() => { renderMarkers(); renderTBanner(); renderSosBanner(); cleanup(); heartbeat(); }, 20000);
  addEventListener('online', renderNet);
  addEventListener('offline', renderNet);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sendPositionNow(); });
  registerSW();
}

function activeRdvs() {
  const limit = now() - RULES.rdvGraceMin * MIN;
  return Object.entries(S.rdvs)
    .filter(([, r]) => r && r.at > limit)
    .map(([id, r]) => ({ id, ...r }))
    .sort((a, b) => a.at - b.at);
}

function renderTop() {
  const ms = Object.values(S.members);
  const online = ms.filter((m) => m.posAt && m.posAt > now() - 10 * MIN).length;
  const name = (S.meta.info && S.meta.info.name) || '';
  const el = $('#top-meta');
  if (el) el.textContent = `${name ? name + ' · ' : ''}${ms.length} ami${ms.length > 1 ? 's' : ''} · ${online} en ligne`;
  const c = $('#clock'); if (c) c.textContent = hhmm(now());
}

function renderTiles() {
  const el = $('#tiles'); if (!el) return;
  const list = activeRdvs();
  let html = '';
  for (let i = 0; i < RULES.shownRdv; i++) {
    const r = list[i];
    if (!r) { html += `<button class="tile empty" data-act="newrdv">Poser un RDV</button>`; continue; }
    const answers = Object.values(r.responses || {});
    const go = answers.filter((a) => a === 'go').length, late = answers.filter((a) => a === 'late').length;
    const isNow = r.at <= now();
    html += `<button class="tile ${isNow ? 'now' : ''}" style="--c:${rk(i).css}" data-act="rdv" data-id="${r.id}">
      <span class="lab">${rk(i).lab}</span><span class="h">${hhmm(r.at)}</span>
      <span class="left" data-until="${r.at}">${until(r.at)}</span>
      <span class="s">${esc(r.repere || 'Pin ' + (i + 1))}</span>
      <span class="s">${go} vien${go > 1 ? 'nent' : 't'}${late ? ' · ' + late + ' en retard' : ''}</span></button>`;
  }
  const more = list.length - RULES.shownRdv;
  if (more > 0) html += `<button class="more" data-act="rdvlist">+ ${more} autre${more > 1 ? 's' : ''} RDV plus tard · voir tous les RDV</button>`;
  el.innerHTML = html;
}

function renderStatuses() {
  const el = $('#statuses'); if (!el) return;
  const mine = S.members[S.uid] || {};
  const active = mine.status && mine.statusAt > now() - RULES.statusTtlMin * MIN ? mine.status : null;
  const st = (s) => `<button class="st ${s === HELP ? 'urgent' : ''} ${active === s ? 'on' : ''}" data-act="status" data-v="${esc(s)}">${esc(s)}</button>`;
  const hotOn = mine.hotAt && mine.hotAt > now() - HOT_TTL_MIN * MIN;
  el.innerHTML = `<button class="st hot ${hotOn ? 'on' : ''}" data-act="hot">Set top ici</button>`
    + STATUSES.filter((s) => s !== HELP).map(st).join('')
    + `<button class="st taxi" data-act="places">Taxi / Parking</button>`
    + st(HELP);
}

function renderNet() {
  const el = $('#net'); if (!el) return;
  if (S.geoError) { el.textContent = S.geoError; el.className = 'netstate off'; el.dataset.act = 'retrygeo'; return; }
  delete el.dataset.act;
  if (!navigator.onLine) { el.textContent = 'Hors réseau : les envois partiront au retour du réseau'; el.className = 'netstate off'; return; }
  el.textContent = lsGet('ff:tiles') ? 'En ligne · carte hors ligne prête' : 'En ligne';
  el.className = 'netstate';
}

function tick() {
  const c = $('#clock'); if (c) c.textContent = hhmm(now());
  document.querySelectorAll('[data-until]').forEach((e) => { e.textContent = until(+e.dataset.until); });
  if (S.sheet && S.sheet.type === 'new') { const t = $('#new-time'); if (t) t.textContent = hhmm(newRdvTime()); }
  // Un RDV qui vient d'expirer : on rafraîchit les dalles une fois par minute.
  if (new Date().getSeconds() === 0) { renderTiles(); renderMarkers(); renderTop(); }
}

// ---------- Carte ----------
function initMap() {
  S.map = L.map('map', { zoomControl: false, attributionControl: true }).setView([VENUE.lat, VENUE.lng], VENUE.zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; OpenStreetMap'
  }).addTo(S.map);
  S.map.on('click', (e) => {
    if (S.sheet && S.sheet.type === 'new') { S.newPin = { lat: e.latlng.lat, lng: e.latlng.lng }; renderNewPin(); }
  });
}

function icon(html) {
  return L.divIcon({ html, className: '', iconSize: [0, 0], iconAnchor: [0, 0] });
}

function renderMarkers() {
  if (!S.map) return;
  const seen = new Set();
  for (const [id, m] of Object.entries(S.members)) {
    const isMe = id === S.uid;
    const pos = isMe && S.myPos ? { lat: S.myPos.lat, lng: S.myPos.lng, posAt: S.myPos.t } : m;
    if (pos.lat == null) continue;
    seen.add(id);
    const status = m.status && m.statusAt > now() - RULES.statusTtlMin * MIN ? m.status : '';
    const stale = !isMe && (!pos.posAt || pos.posAt < now() - 30 * MIN);
    const label = `${isMe ? 'Moi' : esc(m.pseudo) + ' · ' + ago(pos.posAt)}${status ? ' · ' + esc(status) : ''}`;
    const html = `<div class="ff-friend ${isMe ? 'me' : ''} ${stale ? 'stale' : ''} ${status === HELP ? 'help' : ''}"><div class="dot" style="background:${esc(m.color)}"></div><div class="lbl">${label}</div></div>`;
    if (!S.mk[id]) S.mk[id] = L.marker([pos.lat, pos.lng], { icon: icon(html), zIndexOffset: isMe ? 1000 : 0, keyboard: false }).addTo(S.map);
    else { S.mk[id].setLatLng([pos.lat, pos.lng]); if (S.mk[id]._ffHtml !== html) S.mk[id].setIcon(icon(html)); }
    S.mk[id]._ffHtml = html;
  }
  for (const id of Object.keys(S.mk)) if (!seen.has(id)) { S.mk[id].remove(); delete S.mk[id]; }

  const extra = {};
  for (const [kind, label, letter] of PLACES) {
    const pl = (S.meta.places || {})[kind];
    if (pl && pl.lat != null) extra['place:' + kind] = { lat: pl.lat, lng: pl.lng, html: `<div class="ff-place"><b>${letter}</b><span>${label}</span></div>`, open: () => openSheet({ type: 'places' }) };
  }
  for (const [id, m] of Object.entries(S.members)) {
    if (m.hotAt && m.hotAt > now() - HOT_TTL_MIN * MIN && m.hotLat != null) {
      extra['hot:' + id] = { lat: m.hotLat, lng: m.hotLng, html: `<div class="ff-hot"><b>TOP</b><span>Set top ici · ${esc(id === S.uid ? 'moi' : m.pseudo)} · ${ago(m.hotAt)}</span></div>`, open: () => focusHot(id) };
    }
  }
  S.xk = S.xk || {};
  for (const [k, x] of Object.entries(extra)) {
    if (!S.xk[k]) { S.xk[k] = L.marker([x.lat, x.lng], { icon: icon(x.html), zIndexOffset: 300 }).addTo(S.map); S.xk[k].on('click', () => S.xk[k]._ffOpen()); }
    else { S.xk[k].setLatLng([x.lat, x.lng]); if (S.xk[k]._ffHtml !== x.html) S.xk[k].setIcon(icon(x.html)); }
    S.xk[k]._ffHtml = x.html; S.xk[k]._ffOpen = x.open;
  }
  for (const k of Object.keys(S.xk)) if (!extra[k]) { S.xk[k].remove(); delete S.xk[k]; }

  const pins = activeRdvs();
  const seenP = new Set();
  pins.forEach((r, i) => {
    seenP.add(r.id);
    const html = `<div class="ff-pin" style="background:${rk(i).hex}"><b>${i + 1}</b></div>`;
    if (!S.pk[r.id]) {
      S.pk[r.id] = L.marker([r.lat, r.lng], { icon: icon(html), zIndexOffset: 500 }).addTo(S.map);
      S.pk[r.id].on('click', () => openSheet({ type: 'rdv', id: r.id }));
    } else { S.pk[r.id].setLatLng([r.lat, r.lng]); S.pk[r.id].setIcon(icon(html)); }
  });
  for (const id of Object.keys(S.pk)) if (!seenP.has(id)) { S.pk[id].remove(); delete S.pk[id]; }
}

function renderNewPin() {
  if (S.newMk) { S.newMk.remove(); S.newMk = null; }
  if (S.newPin && S.sheet && S.sheet.type === 'new') {
    S.newMk = L.marker([S.newPin.lat, S.newPin.lng], { icon: icon('<div class="ff-pin new"><b>+</b></div>'), zIndexOffset: 2000 }).addTo(S.map);
  }
}

function focusMember(id) {
  const m = S.members[id];
  if (m && m.lat != null) S.map.setView([m.lat, m.lng], 17);
}

// ---------- Position ----------
function startGeo() {
  if (!('geolocation' in navigator)) { S.geoError = 'Position indisponible sur ce téléphone'; renderNet(); return; }
  navigator.geolocation.watchPosition(onPos, onGeoErr, { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 });
}

function onGeoErr(err) {
  if (err.code === 1) {
    if (!S.geoError || !S.geoError.startsWith('Position refusée')) {
      toast("Ta position est bloquée : tes amis ne te voient pas sur la carte. Autorise la localisation pour ce site dans ton navigateur (icône à gauche de l'adresse) et dans les réglages du téléphone, puis recharge la page.", { urgent: true, sticky: true });
    }
    S.geoError = 'Position refusée : touche ici pour réessayer';
  }
  else if (!S.myPos) S.geoError = 'Recherche de la position...';
  renderNet();
}

function onPos(p) {
  S.geoError = null;
  S.myPos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0), t: now() };
  if (!S.centered) {
    S.centered = true;
    if (dist(S.myPos, VENUE) > 3000) S.map.setView([S.myPos.lat, S.myPos.lng], 16);
  }
  const ls = S.lastSent;
  if (!ls) sendPos();
  else {
    const dt = now() - ls.t, d = dist(ls, S.myPos);
    if ((d >= RULES.sendMinDistanceM && dt >= RULES.sendMinIntervalMs) || dt >= RULES.heartbeatMs) sendPos();
  }
  renderMarkers(); renderNet();
}

function sendPos() {
  if (!S.myPos || !S.store) return;
  S.lastSent = { lat: S.myPos.lat, lng: S.myPos.lng, t: now() };
  S.store.set('members', S.uid, { lat: S.myPos.lat, lng: S.myPos.lng, acc: S.myPos.acc, posAt: now() });
}

function sendPositionNow() {
  if (!('geolocation' in navigator)) return;
  navigator.geolocation.getCurrentPosition((p) => { onPos(p); sendPos(); }, () => sendPos(), { enableHighAccuracy: false, maximumAge: 30000, timeout: 15000 });
}

function heartbeat() {
  if (S.lastSent && now() - S.lastSent.t >= RULES.heartbeatMs && !document.hidden) sendPositionNow();
}

function cleanup() {
  // Supprime les RDV passés depuis plus de 10 min pour libérer la base.
  for (const [id, r] of Object.entries(S.rdvs)) {
    if (r && r.at < now() - (RULES.rdvGraceMin + 10) * MIN) S.store.del('rdvs', id);
  }
}

// ---------- Actions ----------
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  unlockAudio();
  const act = b.dataset.act, v = b.dataset.v;
  switch (act) {
    case 'color': readForm(); S.form.color = v; S.sid && !S.started ? renderJoin() : renderCreate(); break;
    case 'create': doCreate(); break;
    case 'join': doJoin(); break;
    case 'invite': openSheet({ type: 'invite' }); break;
    case 'members': openSheet({ type: 'members' }); break;
    case 'focus': closeSheet(); focusMember(v); break;
    case 'retrygeo': S.geoError = null; renderNet(); sendPositionNow(); break;
    case 'center': if (S.myPos) S.map.setView([S.myPos.lat, S.myPos.lng], 17); else S.map.setView([VENUE.lat, VENUE.lng], VENUE.zoom); break;
    case 'ping': doPing(); break;
    case 'newrdv': openNewRdv(); break;
    case 'rdv': openSheet({ type: 'rdv', id: b.dataset.id }); break;
    case 'rdvlist': openSheet({ type: 'rdvlist' }); break;
    case 'answer': answerRdv(S.sheet.id, v); break;
    case 'delrdv': S.store.del('rdvs', S.sheet.id); closeSheet(); break;
    case 'showrdv': { const r = S.rdvs[S.sheet.id]; closeSheet(); if (r) S.map.setView([r.lat, r.lng], 17); break; }
    case 'delay': S.delay = +v; renderSheet(); break;
    case 'saverdv': saveRdv(); break;
    case 'status': doStatus(v); break;
    case 'hot': doHot(); break;
    case 'places': openSheet({ type: 'places' }); break;
    case 'saveplace': savePlace(v); break;
    case 'delplace': S.store.set('meta', 'places', { [v]: null }); if (S.meta.places) S.meta.places[v] = null; renderMarkers(); renderSheet(); break;
    case 'showplace': { const pl = (S.meta.places || {})[v]; closeSheet(); if (pl) S.map.setView([pl.lat, pl.lng], 17); break; }
    case 'showhot': closeSheet(); focusHot(v); break;
    case 'helpok': sendSos(); break;
    case 'sos': openSheet({ type: 'sos' }); break;
    case 'sosreply': {
      const reply = { pseudo: S.me.pseudo, color: S.me.color, r: v, at: now() };
      S.store.set('meta', 'sos', { replies: { [S.uid]: reply } });
      if (S.meta.sos) S.meta.sos.replies = { ...(S.meta.sos.replies || {}), [S.uid]: reply };
      if (v === 'come') sendPositionNow();
      renderSheet(); renderSosBanner(); break;
    }
    case 'sosend':
      S.store.set('meta', 'sos', { ended: true, endedAt: now() });
      if (S.meta.sos) S.meta.sos.ended = true;
      setStatus(null); closeSheet(); renderSosBanner(); toast('SOS terminé, tout le monde est prévenu'); break;
    case 'showsos': { const a = sosActive(); closeSheet(); if (a) { const p = sosPos(a); if (p.lat != null) S.map.setView([p.lat, p.lng], 17); } break; }
    case 'drink': S.spirit = null; pickDrink(v); break;
    case 'dcat': S.drinkCat = v; S.spirit = null; renderSheet(); break;
    case 'spirit': S.spirit = v; renderSheet(); break;
    case 'opentournee': openTournee(); break;
    case 'tournee': openSheet({ type: 'tournee' }); break;
    case 'meet': {
      const meet = v === 'pos' ? { kind: 'pos' } : { kind: 'rdv', id: v };
      S.store.set('meta', 'tournee', { meet });
      if (S.meta.tournee) S.meta.tournee.meet = meet;
      renderSheet(); renderTBanner(); break;
    }
    case 'showmeet': { const t = tourneeView(); if (t) { const m = meetInfo(t.t); closeSheet(); if (m.lat != null) S.map.setView([m.lat, m.lng], 17); } break; }
    case 'ordered': {
      const at = now();
      S.store.set('meta', 'tournee', { closed: true, closedAt: at });
      if (S.meta.tournee) Object.assign(S.meta.tournee, { closed: true, closedAt: at });
      closeSheet(); renderTBanner(); toast('Bien joué, tout le monde est prévenu'); break;
    }
    case 'canceltournee': S.store.set('meta', 'tournee', { closed: true, cancelled: true, closedAt: now() }); if (S.meta.tournee) Object.assign(S.meta.tournee, { closed: true, cancelled: true }); closeSheet(); renderTBanner(); break;
    case 'share': shareInvite(); break;
    case 'copy': copyInvite(); break;
    case 'close': closeSheet(); break;
  }
});

function doPing() {
  S.store.set('meta', 'ping', { by: S.uid, byName: S.me.pseudo, byColor: S.me.color, at: now() }, false);
  sendPositionNow();
  toast('Demande envoyée : les positions arrivent dès que chacun ouvre l\'appli');
}

function doStatus(v) {
  if (v === HELP) { const a = sosActive(); openSheet({ type: a && a.by === S.uid ? 'sos' : 'help' }); return; }
  const mine = S.members[S.uid] || {};
  const active = mine.status && mine.statusAt > now() - RULES.statusTtlMin * MIN ? mine.status : null;
  if (v === BAR) {
    setStatus(BAR);
    if (!tourneeOpen()) openTournee(); else openSheet({ type: 'tournee' });
    return;
  }
  setStatus(active === v ? null : v);
}

function setStatus(v) {
  S.store.set('members', S.uid, { status: v, statusAt: now() });
  S.members[S.uid] = { ...(S.members[S.uid] || {}), status: v, statusAt: now() };
  renderStatuses(); renderMarkers();
}

// ---------- RDV ----------
function newRdvTime() {
  return Math.ceil((now() + S.delay * MIN) / MIN) * MIN;
}

function openNewRdv() {
  if (activeRdvs().length >= RULES.maxRdv) { toast(`Déjà ${RULES.maxRdv} RDV prévus : attends qu'un RDV soit passé ou supprime-en un`); return; }
  const c = S.map.getCenter();
  S.newPin = S.myPos ? { lat: S.myPos.lat, lng: S.myPos.lng } : { lat: c.lat, lng: c.lng };
  S.delay = 30;
  openSheet({ type: 'new' });
}

function saveRdv() {
  if (!S.newPin) return;
  if (activeRdvs().length >= RULES.maxRdv) { toast(`Déjà ${RULES.maxRdv} RDV prévus`); closeSheet(); return; }
  const rep = ($('#repere') && $('#repere').value.trim().slice(0, 60)) || '';
  const id = rid(10);
  S.store.set('rdvs', id, {
    lat: S.newPin.lat, lng: S.newPin.lng, at: newRdvTime(), repere: rep,
    by: S.uid, byName: S.me.pseudo, byColor: S.me.color, createdAt: now(),
    responses: { [S.uid]: 'go' }
  }, false);
  closeSheet();
  toast('RDV posé à ' + hhmm(newRdvTime()));
}

function answerRdv(id, v) {
  S.store.set('rdvs', id, { responses: { [S.uid]: v } });
  const r = S.rdvs[id]; if (r) { r.responses = { ...(r.responses || {}), [S.uid]: v }; }
  renderSheet(); renderTiles();
}

// ---------- Tournée ----------
function tourneeOpen() {
  const t = S.meta.tournee;
  return t && !t.closed && t.openedAt > now() - RULES.tourneeTtlMin * MIN ? t : null;
}

// ---------- Set top ici / Lieux ----------
function doHot() {
  const mine = S.members[S.uid] || {};
  const on = mine.hotAt && mine.hotAt > now() - HOT_TTL_MIN * MIN;
  if (on) {
    S.store.set('members', S.uid, { hotAt: null });
    S.members[S.uid] = { ...mine, hotAt: null };
  } else {
    if (!S.myPos) { toast("Position inconnue : impossible d'indiquer où tu es"); return; }
    const hot = { hotAt: now(), hotLat: S.myPos.lat, hotLng: S.myPos.lng };
    S.store.set('members', S.uid, hot);
    S.members[S.uid] = { ...mine, ...hot };
    toast('Tout le monde sait que le set est top ici !');
  }
  renderStatuses(); renderMarkers();
}
function focusHot(id) {
  const m = S.members[id];
  if (m && m.hotLat != null) S.map.setView([m.hotLat, m.hotLng], 17);
}
function savePlace(kind) {
  if (!S.myPos) { toast("Position inconnue : active la localisation pour enregistrer ce lieu"); return; }
  const pl = { lat: S.myPos.lat, lng: S.myPos.lng, by: S.uid, byName: S.me.pseudo, at: now() };
  S.store.set('meta', 'places', { [kind]: pl });
  S.meta.places = { ...(S.meta.places || {}), [kind]: pl };
  renderMarkers(); renderSheet();
  toast(`${PLACES.find((x) => x[0] === kind)[1]} enregistré${kind === 'taxi' ? 'e' : ''} à ta position`);
}
const directions = (pl) => `https://www.google.com/maps/dir/?api=1&destination=${pl.lat},${pl.lng}&travelmode=walking`;

// ---------- SOS ----------
function sosActive() {
  const s = S.meta.sos;
  return s && !s.ended && s.at > now() - 60 * MIN ? s : null;
}
function sosPos(s) {
  if (s.by === S.uid && S.myPos) return S.myPos;
  const m = S.members[s.by] || {};
  return m.lat != null ? m : { lat: s.lat, lng: s.lng };
}
function sendSos() {
  const s = { by: S.uid, byName: S.me.pseudo, byColor: S.me.color, at: now(), ended: false, replies: {},
    lat: S.myPos ? S.myPos.lat : null, lng: S.myPos ? S.myPos.lng : null };
  S.store.set('meta', 'sos', s, false);
  S.meta = { ...S.meta, sos: s };
  setStatus(HELP);
  sendPositionNow();
  openSheet({ type: 'sos' });
  renderSosBanner();
}
function sosCounts(s) {
  const r = Object.values(s.replies || {});
  return { come: r.filter((x) => x.r === 'come').length, cant: r.filter((x) => x.r === 'cant').length };
}
function renderSosBanner() {
  const el = $('#sosbanner'); if (!el) return;
  const s = sosActive();
  if (!s) { el.innerHTML = ''; return; }
  const c = sosCounts(s), isMine = s.by === S.uid;
  const mine = ((s.replies || {})[S.uid] || {}).r;
  const line2 = `${c.come} arrive${c.come > 1 ? 'nt' : ''} · ${c.cant} ne ${c.cant > 1 ? 'savent' : 'sait'} pas venir`;
  const go = isMine ? 'Voir' : (mine ? 'Voir' : 'Répondre');
  el.innerHTML = `<button class="tban sos" data-act="sos"><span class="d" style="background:${esc(s.byColor)}"></span>
    <span class="tx"><b>${isMine ? 'Ton SOS est en cours' : 'SOS de ' + esc(s.byName)}</b><span>${line2}</span></span><span class="go">${go}</span></button>`;
}

// Tournée visible : en cours (on choisit les boissons) ou commandée (le livreur arrive), 15 min chacune.
function tourneeView() {
  const open = tourneeOpen();
  if (open) return { t: open, phase: 'open' };
  const t = S.meta.tournee;
  if (t && t.closed && !t.cancelled && t.closedAt > now() - RULES.tourneeTtlMin * MIN) return { t, phase: 'coming' };
  return null;
}

function meetInfo(t) {
  const list = activeRdvs();
  if (t.meet && t.meet.kind === 'rdv') {
    const i = list.findIndex((r) => r.id === t.meet.id);
    if (i >= 0) {
      const r = list[i];
      return { kind: 'rdv', text: `RDV de ${hhmm(r.at)} (${rk(i).lab.toLowerCase()})${r.repere ? ' · ' + r.repere : ''}`, lat: r.lat, lng: r.lng, color: rk(i).hex };
    }
  }
  const m = S.members[t.by] || {};
  const isMine = t.by === S.uid;
  const pos = isMine && S.myPos ? S.myPos : m;
  return { kind: 'pos', text: isMine ? 'Là où je suis' : `Là où est ${t.byName}`, lat: pos.lat, lng: pos.lng, color: t.byColor };
}

function renderTBanner() {
  const el = $('#tbanner'); if (!el) return;
  const v = tourneeView();
  if (!v) { el.innerHTML = ''; return; }
  const t = v.t, isMine = t.by === S.uid;
  const n = Object.values(t.items || {}).filter((it) => it && it.boisson).length;
  const who = isMine ? 'moi' : t.byName;
  const line1 = v.phase === 'open'
    ? `Tournée de ${who} · ${n} boisson${n > 1 ? 's' : ''}`
    : `${isMine ? "J'arrive" : t.byName + ' arrive'} avec ${n} boisson${n > 1 ? 's' : ''}`;
  el.innerHTML = `<button class="tban ${v.phase}" data-act="tournee"><span class="d" style="background:${esc(t.byColor)}"></span>
    <span class="tx"><b>${esc(line1)}</b><span>On se retrouve : ${esc(meetInfo(t).text)}</span></span><span class="go">${v.phase === 'open' ? 'Ma boisson' : 'Voir'}</span></button>`;
}

function openTournee() {
  if (!tourneeOpen()) {
    const next = activeRdvs()[0];
    const t = { by: S.uid, byName: S.me.pseudo, byColor: S.me.color, openedAt: now(), closed: false, items: {}, meet: next ? { kind: 'rdv', id: next.id } : { kind: 'pos' } };
    S.store.set('meta', 'tournee', t, false);
    S.meta = { ...S.meta, tournee: t };
  }
  openSheet({ type: 'tournee' });
}

function drinkPicker(mine) {
  const cat = S.drinkCat || drinkCat(mine);
  const chip = (label, value, act = 'drink') => `<button class="chip ${mine === value ? 'on' : ''}" data-act="${act}" data-v="${esc(value)}">${esc(label)}</button>`;
  let choices = '';
  if (cat === 'Bières') choices = `<div class="chips three">${BEERS.map((b) => chip(b, b)).join('')}</div>`;
  else if (cat === 'Softs') choices = `<div class="chips three">${SOFTS.map((b) => chip(b, b)).join('')}</div>`;
  else if (!S.spirit) choices = `<div class="chips three">${SPIRITS.map((a) => `<button class="chip ${mine && mine.startsWith(a) ? 'on' : ''}" data-act="spirit" data-v="${a}">${a}</button>`).join('')}</div>`;
  else choices = `<p class="note" style="margin:0">${esc(S.spirit)} : sec ou avec quel soft ?</p>
    <div class="chips three">${chip('Sec', S.spirit + ' sec')}${SOFTS.map((m) => chip('+ ' + m, S.spirit + ' + ' + m)).join('')}</div>
    <button class="btn small ghost" data-act="dcat" data-v="Alcools">Changer d'alcool</button>`;
  return `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
      <p class="note" style="margin:0;font-weight:600;color:var(--text)">Ma boisson : ${mine ? esc(mine) : 'aucune'}</p>
      ${mine ? '<button class="chip" style="height:36px;padding:0 12px" data-act="drink" data-v="Rien">Retirer</button>' : ''}</div>
    <div class="chips three">${DRINK_CATS.map((c) => `<button class="chip tab ${c === cat ? 'on' : ''}" data-act="dcat" data-v="${c}">${c}</button>`).join('')}</div>
    ${choices}</div>`;
}

function pickDrink(d) {
  const boisson = d === 'Rien' ? null : d;
  S.store.set('meta', 'tournee', { items: { [S.uid]: { pseudo: S.me.pseudo, color: S.me.color, boisson } } });
  const t = S.meta.tournee;
  if (t) t.items = { ...(t.items || {}), [S.uid]: { pseudo: S.me.pseudo, color: S.me.color, boisson } };
  renderSheet();
}

// ---------- Invitation ----------
async function shareInvite() {
  const url = inviteUrl();
  if (navigator.share) {
    try { await navigator.share({ title: 'Friendsfinder', text: 'Rejoins-nous sur Friendsfinder', url }); return; } catch { /* partage annulé */ }
  }
  copyInvite();
}

async function copyInvite() {
  try { await navigator.clipboard.writeText(inviteUrl()); toast('Lien copié'); } catch { toast('Copie impossible : sélectionne le lien à la main'); }
}

// ---------- Feuilles ----------
function openSheet(s) { if (s.type === 'tournee' && (!S.sheet || S.sheet.type !== 'tournee')) { S.drinkCat = null; S.spirit = null; } S.sheet = s; renderSheet(); }
function closeSheet() { S.sheet = null; renderSheet(); renderNewPin(); }

function renderSheet() {
  const rootEl = $('#sheet-root'); if (!rootEl) return;
  const s = S.sheet;
  const banner = $('#banner'); if (banner) banner.classList.toggle('hidden', !(s && s.type === 'new'));
  if (!s) { rootEl.innerHTML = ''; return; }
  let body = '', mask = true;
  if (s.type === 'invite') {
    body = `<h2>${s.first ? 'Session créée !' : 'Inviter des amis'}</h2>
      <p class="note">Envoie ce lien à tes amis (WhatsApp, SMS...). Ils choisissent un pseudo et une couleur, et c'est parti.</p>
      <div class="linkbox">${esc(inviteUrl())}</div>
      <div class="row"><button class="btn" data-act="share">Partager</button><button class="btn ghost" data-act="copy">Copier</button></div>
      <p class="note">Astuce : ajoute l'appli à l'écran d'accueil (menu Partager puis « Sur l'écran d'accueil » sur iPhone) pour l'ouvrir en un tap.</p>
      <button class="btn small ghost" data-act="close">Fermer</button>`;
  } else if (s.type === 'members') {
    const rows = Object.entries(S.members).sort((a, b) => (b[1].posAt || 0) - (a[1].posAt || 0)).map(([uid, m]) => {
      const isMe = uid === S.uid;
      const status = m.status && m.statusAt > now() - RULES.statusTtlMin * MIN ? m.status : '';
      const pos = isMe ? (S.myPos ? 'position envoyée' : (S.geoError || 'position en attente')) : (m.lat != null ? (ago(m.posAt) === 'maintenant' ? "vu à l'instant" : 'vu il y a ' + ago(m.posAt)) : 'position jamais reçue');
      const can = !isMe && m.lat != null;
      return `<button class="li" ${can ? `data-act="focus" data-v="${uid}"` : 'disabled'} style="border:none;color:inherit;text-align:left;width:100%"><span class="d" style="background:${esc(m.color)}"></span><span class="n">${esc(isMe ? 'Moi' : m.pseudo)}${status ? ' · ' + esc(status) : ''}</span><span class="v">${esc(pos)}</span></button>`;
    }).join('');
    body = `<h2>Les amis</h2><div class="list">${rows}</div>
      <p class="note">« Position jamais reçue » : la personne doit autoriser la localisation pour ce site (navigateur et réglages du téléphone), puis rouvrir l'appli.</p>
      <button class="btn small ghost" data-act="close">Fermer</button>`;
  } else if (s.type === 'places') {
    const blocks = PLACES.map(([kind, label]) => {
      const pl = (S.meta.places || {})[kind];
      if (!pl || pl.lat == null) {
        return `<div class="placebox"><b>${label}</b><p class="note" style="margin:4px 0 8px">Pas encore enregistré.</p>
          <button class="btn small" data-act="saveplace" data-v="${kind}">Enregistrer ma position ici</button></div>`;
      }
      return `<div class="placebox"><b>${label}</b><p class="note" style="margin:4px 0 8px">Enregistré par ${esc(pl.by === S.uid ? 'moi' : pl.byName)} à ${hhmm(pl.at)}</p>
        <div class="row"><button class="btn small ghost" data-act="showplace" data-v="${kind}">Voir sur la carte</button><a class="btn small ghost" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="${directions(pl)}" target="_blank" rel="noopener">Y aller à pied</a></div>
        <div class="row" style="margin-top:8px"><button class="btn small ghost" data-act="saveplace" data-v="${kind}">Remplacer par ma position</button><button class="btn small ghost" data-act="delplace" data-v="${kind}">Supprimer</button></div></div>`;
    }).join('');
    body = `<h2>Taxi / Parking</h2><p class="note">Enregistre l'endroit où le taxi vous a déposés ou où est garée la voiture, pour tout le groupe. « Y aller à pied » ouvre l'itinéraire dans Google Maps.</p>
      ${blocks}<button class="btn small ghost" data-act="close">Fermer</button>`;
  } else if (s.type === 'rdvlist') {
    const rows = activeRdvs().map((r, i) => {
      const go = Object.values(r.responses || {}).filter((a) => a === 'go').length;
      return `<button class="li" data-act="rdv" data-id="${r.id}" style="border:none;color:inherit;width:100%;text-align:left"><span class="d" style="background:${rk(i).hex}"></span><span class="n">${hhmm(r.at)} · ${esc(r.repere || 'Pin ' + (i + 1))}</span><span class="v"><span data-until="${r.at}">${until(r.at)}</span> · ${go} vien${go > 1 ? 'nent' : 't'}</span></button>`;
    }).join('');
    body = `<h2>Tous les RDV</h2><div class="list">${rows || '<p class="note">Aucun RDV prévu.</p>'}</div>
      <button class="btn small ghost" data-act="newrdv">+ Poser un RDV</button>
      <button class="btn small ghost" data-act="close">Fermer</button>`;
  } else if (s.type === 'sos') {
    const a = sosActive();
    if (!a) { S.sheet = null; rootEl.innerHTML = ''; return; }
    const isMine = a.by === S.uid;
    const mine = ((a.replies || {})[S.uid] || {}).r;
    const rows = Object.entries(a.replies || {}).sort((x, y) => (x[1].r === 'come' ? -1 : 1)).map(([uid, r]) =>
      `<div class="li"><span class="d" style="background:${esc(r.color)}"></span><span class="n">${esc(uid === S.uid ? 'Moi' : r.pseudo)}</span><span class="v" style="color:${r.r === 'come' ? 'var(--green)' : 'var(--muted)'}">${r.r === 'come' ? "J'arrive" : 'Ne sait pas venir'}</span></div>`).join('');
    body = isMine
      ? `<div><h2 style="color:var(--red)">Ton SOS est envoyé</h2><p class="note">Envoyé il y a ${ago(a.at) === 'maintenant' ? "moins d'1 min" : ago(a.at)} avec ta position. Tes amis répondent ici.</p></div>
        <div class="list">${rows || '<p class="note">En attente des réponses...</p>'}</div>
        <button class="btn green" data-act="sosend">Je vais bien, arrêter le SOS</button>
        <button class="btn small ghost" data-act="close">Fermer</button>`
      : `<div><h2 style="color:var(--red)">SOS de ${esc(a.byName)}</h2><p class="note">Il y a ${ago(a.at) === 'maintenant' ? "moins d'1 min" : ago(a.at)} · réponds pour qu'il sache qui vient.</p></div>
        <div class="row"><button class="btn ${mine === 'come' ? 'green' : 'ghost'}" data-act="sosreply" data-v="come">J'arrive</button><button class="btn ${mine === 'cant' ? '' : 'ghost'}" data-act="sosreply" data-v="cant">Je ne sais pas venir</button></div>
        <button class="btn small ghost" data-act="showsos">Voir sur la carte</button>
        <div class="list">${rows}</div>
        <button class="btn small ghost" data-act="close">Fermer</button>`;
  } else if (s.type === 'help') {
    body = `<h2>Lancer un SOS ?</h2><p class="note">Tout le groupe reçoit une alerte avec ta position.</p>
      <button class="btn red" data-act="helpok">Envoyer le SOS</button><button class="btn small ghost" data-act="close">Annuler</button>`;
  } else if (s.type === 'new') {
    mask = false;
    const t = newRdvTime();
    body = `<h2>Nouveau RDV</h2>
      <p class="note">Le pin blanc est placé sur ta position : touche la carte pour le déplacer.</p>
      <div class="chips">${RULES.rdvDelays.map((m) => `<button class="chip ${S.delay === m ? 'on' : ''}" data-act="delay" data-v="${m}">${m === 60 ? '1 h' : m + ' min'}</button>`).join('')}</div>
      <p class="note">RDV à <b style="color:var(--text)" id="new-time">${hhmm(t)}</b>, rangé automatiquement par horaire.</p>
      <div class="field"><label for="repere">Repère (facultatif)</label><input id="repere" maxlength="60" placeholder="Ex. : bar à gauche de la grande scène"></div>
      <div class="row"><button class="btn small ghost" data-act="close">Annuler</button><button class="btn small" data-act="saverdv">Valider le RDV</button></div>`;
  } else if (s.type === 'rdv') {
    const list = activeRdvs();
    const i = list.findIndex((r) => r.id === s.id);
    const r = list[i];
    if (!r) { S.sheet = null; rootEl.innerHTML = ''; return; }
    const mine = (r.responses || {})[S.uid];
    const rows = Object.entries(r.responses || {}).map(([uid, a]) => {
      const m = S.members[uid] || {};
      const lab = (ANSWERS.find((x) => x[0] === a) || [])[1] || '';
      return `<div class="li"><span class="d" style="background:${esc(m.color)}"></span><span class="n">${esc(uid === S.uid ? 'Moi' : m.pseudo || '?')}</span><span class="v">${lab}</span></div>`;
    }).join('');
    body = `<div><span style="font-size:12px;font-weight:700;color:${rk(i).css};text-transform:uppercase">${rk(i).lab}</span>
      <h2>RDV à ${hhmm(r.at)} · <span data-until="${r.at}">${until(r.at)}</span></h2>
      <p class="note">${esc(r.repere || 'Pas de repère')} · proposé par ${esc(r.by === S.uid ? 'moi' : r.byName)}</p></div>
      <div class="chips three">${ANSWERS.map(([k, l, c]) => `<button class="chip ${c} ${mine === k ? 'on' : ''}" data-act="answer" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="list">${rows || '<p class="note">Personne n\'a encore répondu.</p>'}</div>
      <div class="row"><button class="btn small ghost" data-act="showrdv">Voir sur la carte</button>${r.by === S.uid ? '<button class="btn small red" data-act="delrdv">Supprimer</button>' : ''}</div>
      <button class="btn small ghost" data-act="close">Fermer</button>`;
  } else if (s.type === 'tournee') {
    const v = tourneeView();
    if (!v) {
      body = `<h2>Tournée</h2><p class="note">Pas de tournée en cours.</p>
        <button class="btn" data-act="opentournee">Je vais au bar : ouvrir une tournée</button><button class="btn small ghost" data-act="close">Fermer</button>`;
    } else {
      const t = v.t;
      const items = Object.entries(t.items || {}).filter(([, it]) => it && it.boisson);
      const mine = ((t.items || {})[S.uid] || {}).boisson || null;
      const isMine = t.by === S.uid;
      const meet = meetInfo(t);
      const counts = {};
      items.forEach(([, it]) => { counts[it.boisson] = (counts[it.boisson] || 0) + 1; });
      const recap = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([d, n]) => `${n} ${d}`).join(' · ');
      const list = `${recap ? `<p class="note" style="margin:0;color:var(--text)"><b>À commander :</b> ${esc(recap)}</p>` : ''}<div class="list">${items.map(([uid, it]) => `<div class="li"><span class="d" style="background:${esc(it.color)}"></span><span class="n">${esc(uid === S.uid ? 'Moi' : it.pseudo)}</span><span>${esc(it.boisson)}</span></div>`).join('') || '<p class="note">Personne n\'a encore commandé.</p>'}</div>`;
      const rdvs = activeRdvs();
      const chooser = isMine && v.phase === 'open'
        ? `<div class="chips three">${rdvs.map((r, i) => `<button class="chip ${t.meet && t.meet.kind === 'rdv' && t.meet.id === r.id ? 'on' : ''}" style="border-color:${rk(i).hex}" data-act="meet" data-v="${r.id}">RDV ${hhmm(r.at)}</button>`).join('')}<button class="chip ${meet.kind === 'pos' ? 'on' : ''}" data-act="meet" data-v="pos">Là où je suis</button></div>`
        : '';
      const meetBlock = `<div><p class="note" style="margin:0 0 8px;font-weight:600;color:var(--text)">On se retrouve</p>${chooser}
        <button class="li" data-act="showmeet" style="border:none;color:inherit;width:100%;text-align:left;margin-top:${chooser ? 8 : 0}px"><span class="d" style="background:${meet.color}"></span><span class="n">${esc(meet.text)}</span><span class="v">Voir</span></button></div>`;
      if (v.phase === 'open') {
        const left = Math.max(0, Math.ceil((t.openedAt + RULES.tourneeTtlMin * MIN - now()) / MIN));
        body = `<div><h2>Tournée de ${esc(isMine ? 'moi' : t.byName)}</h2><p class="note">Commande en cours · se ferme seule dans ${left} min</p></div>
          ${list}${meetBlock}
          ${drinkPicker(mine)}
          ${isMine ? '<button class="btn green" data-act="ordered">Commandé, j\'arrive avec la commande</button><button class="btn small ghost" data-act="canceltournee">Annuler la tournée</button>' : ''}
          <button class="btn small ghost" data-act="close">Fermer</button>`;
      } else {
        body = `<div><h2>${esc(isMine ? "J'arrive" : t.byName + ' arrive')} avec la commande</h2><p class="note">Commandé à ${hhmm(t.closedAt)}</p></div>
          ${list}${meetBlock}
          <button class="btn small ghost" data-act="close">Fermer</button>`;
      }
    }
  }
  const keep = $('#repere') ? $('#repere').value : null;
  rootEl.innerHTML = `${mask ? '<div class="sheet-back" data-act="close"></div>' : ''}<div class="sheet ${mask ? '' : 'nomask'}" role="dialog">${body}</div>`;
  if (keep !== null && $('#repere')) $('#repere').value = keep;
  if (s.type === 'new') renderNewPin();
}

// ---------- Alertes ----------
let actx = null;
function unlockAudio() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { actx = null; }
}
function beep(urgent) {
  if (!actx) return;
  const n = urgent ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = urgent ? 1046 : 880;
    g.gain.setValueAtTime(0.0001, actx.currentTime + i * 0.25);
    g.gain.exponentialRampToValueAtTime(0.3, actx.currentTime + i * 0.25 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + i * 0.25 + 0.18);
    o.connect(g).connect(actx.destination);
    o.start(actx.currentTime + i * 0.25); o.stop(actx.currentTime + i * 0.25 + 0.2);
  }
}

function toast(text, opt = {}) {
  const box = $('#toasts'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast' + (opt.urgent ? ' urgent' : '');
  el.innerHTML = `${opt.color ? `<span class="d" style="background:${esc(opt.color)}"></span>` : ''}<span class="t">${esc(text)}</span>${opt.btn ? `<button>${esc(opt.btn)}</button>` : ''}<button aria-label="Fermer">OK</button>`;
  const btns = el.querySelectorAll('button');
  if (opt.btn) btns[0].addEventListener('click', () => { el.remove(); opt.onBtn && opt.onBtn(); });
  btns[btns.length - 1].addEventListener('click', () => el.remove());
  box.prepend(el);
  while (box.children.length > 3) box.lastChild.remove();
  if (!opt.sticky) setTimeout(() => el.remove(), 6000);
  if (opt.color || opt.urgent) { beep(opt.urgent); if (navigator.vibrate) navigator.vibrate(opt.urgent ? [300, 100, 300, 100, 300] : 200); }
}

// ---------- Hors ligne ----------
function tileList() {
  const urls = [];
  const lon2x = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z);
  const lat2y = (lat, z) => Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * 2 ** z);
  for (const z of OFFLINE_ZOOMS) {
    for (let x = lon2x(OFFLINE_BBOX.west, z); x <= lon2x(OFFLINE_BBOX.east, z); x++) {
      for (let y = lat2y(OFFLINE_BBOX.north, z); y <= lat2y(OFFLINE_BBOX.south, z); y++) {
        urls.push(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`);
      }
    }
  }
  return urls;
}

function registerSW() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
    if (lsGet('ff:tiles')) return;
    navigator.serviceWorker.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'precached') { lsSet('ff:tiles', e.data.count); renderNet(); }
    });
    reg.active.postMessage({ type: 'precache', urls: tileList() });
  }).catch((e) => console.error('Service worker', e));
}

// Pour les tests automatisés uniquement.
if (import.meta.env.DEV) window.__ff = { S, tileList, activeRdvs };
