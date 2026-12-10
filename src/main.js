import 'leaflet/dist/leaflet.css';
import './style.css';
import L from 'leaflet';
import { openStore } from './store.js';
import { VENUE, OFFLINE_BBOX, OFFLINE_ZOOMS, RULES, FESTIVAL_UTC_OFFSET_MIN } from './config.js';
import { tr, trStatus, trDrink, LANG, LANGS, setLang, guide } from './i18n.js';

// ---------- Constantes ----------
const COLORS = [
  ['Bleu', '#4EA8FF'], ['Rose', '#FF6FB5'], ['Orange', '#FF9F43'], ['Violet', '#A78BFA'],
  ['Turquoise', '#2DD4BF'], ['Citron', '#D9F99D'], ['Corail', '#FB7185'], ['Blanc', '#F2F2F5'],
  ['Jaune', '#FDE047'], ['Vert', '#4ADE80'], ['Lavande', '#C4B5FD'], ['Ciel', '#7DD3FC'],
  ['Ambre', '#F59E0B'], ['Emeraude', '#059669'], ['Indigo', '#6366F1'], ['Fuchsia', '#E879F9'],
  ['Rouge', '#DC2626'], ['Brun', '#A16207'], ['Gris', '#94A3B8'], ['Marine', '#1E40AF'],
  ['Pêche', '#FDBA74'], ['Olive', '#65A30D'], ['Sarcelle', '#0F766E'], ['Magenta', '#BE185D']
];
const HELP = 'SOS';
const BAR = 'Au bar';
// Ordre des boutons : 🔥 Set, 🍺 bar, 🍔 manger, 🚻 toilettes, 😴 fatigué, 🤮 plein, 🪫 batterie, 🏠 je rentre, 🚕 taxi, 🆘 SOS
const STATUSES = [BAR, "J'ai faim", 'Toilettes', 'Fatigué', 'Je suis plein', 'Batterie faible', 'Je rentre', HELP];
const EMOJI = { 'Je suis plein': '🤮', "J'ai faim": '🍔', 'Fatigué': '😴', 'Au bar': '🍺', 'Toilettes': '🚻', 'Batterie faible': '🪫', 'Je rentre': '🏠', SOS: '🆘', hot: '🔥', taxi: '🚕' };
const emo = (st) => EMOJI[st] || '';
const PLACES = [['taxi', tr('place_taxi'), 'T'], ['parking', tr('place_parking'), 'P']];
const HOT_TTL_MIN = 30;
const BEERS = ['Petite bière', 'Grande bière'];
const SOFTS = ['Coca', 'Coca Zéro', 'Coca Light', 'Fanta', 'Sprite', 'Eau plate', 'Eau pétillante', 'Red Bull'];
const SPIRITS = ['Whisky', 'Vodka', 'Rhum'];
const DRINK_CATS = ['Bières', 'Softs', 'Alcools'];
function drinkCat(d) {
  if (!d) return 'Bières';
  if (BEERS.includes(d)) return 'Bières';
  if (SOFTS.includes(d)) return 'Softs';
  return 'Alcools';
}
const RANK = [
  { lab: tr('rank0'), css: 'var(--green)', hex: '#3DDC84' },
  { lab: tr('rank1'), css: 'var(--yellow)', hex: '#FFD23F' },
  { lab: tr('rank2'), css: 'var(--red)', hex: '#FF5A5F' }
];
const LATER = { lab: tr('later'), css: 'var(--muted)', hex: '#8A8DA3' };
const rk = (i) => RANK[i] || LATER;
const ANSWERS = [['go', tr('ans_go'), 'g'], ['late', tr('ans_late'), 'y'], ['no', tr('ans_no'), 'r']];
const MIN = 60 * 1000;

// ---------- Outils ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now();
const pad = (n) => String(n).padStart(2, '0');
// Heures à l'heure du festival (UTC+7), quel que soit le fuseau du téléphone.
const TZ = FESTIVAL_UTC_OFFSET_MIN * MIN;
const DAY = 24 * 60 * MIN;
const hhmm = (t) => { const d = new Date(t + TZ); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
const dayIdx = (t) => Math.floor((t + TZ) / DAY);
// "02:00", ou "02:00 (demain)" si le RDV tombe un autre jour (après minuit).
function when(t) {
  const d = dayIdx(t) - dayIdx(now());
  return d === 0 ? hhmm(t) : d === 1 ? tr('tomorrow_at', { h: hhmm(t) }) : tr('in_days_at', { n: d, h: hhmm(t) });
}
// Prochaine occurrence de "HH:MM" à l'heure du festival : aujourd'hui, ou demain si l'heure est passée.
function nextAt(hm) {
  const m = /^(\d{1,2}):(\d{2})/.exec(hm || '');
  if (!m) return null;
  let t = dayIdx(now()) * DAY - TZ + (+m[1] * 60 + +m[2]) * MIN;
  if (t <= now()) t += DAY;
  return t;
}
const rid = (n = 12) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
function until(t) {
  const ms = t - now();
  if (ms <= 0) return tr('time_now');
  const m = Math.floor(ms / MIN);
  if (m < 1) return tr('in_lt1');
  if (m < 60) return tr('in_min', { m });
  return tr('in_h', { h: Math.floor(m / 60), m: pad(m % 60) });
}
function ago(t) {
  if (!t) return '?';
  const m = Math.floor((now() - t) / MIN);
  if (m < 1) return tr('now_short');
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
  members: {}, rdvs: {}, meta: {}, ready: { members: false, rdvs: false, meta: false }, server: {},
  startedAt: now(), started: false, sheet: null, newPin: null, delay: 30,
  myPos: null, lastSent: null, centered: false, geoError: null,
  form: { name: 'TML Thaïlande', pseudo: '', color: null }, mk: {}, pk: {}, newMk: null, map: null
};
const root = $('#root');

// ---------- Démarrage ----------
// iPhone : l'appli posée sur l'écran d'accueil a son propre stockage, séparé de Safari. Son adresse de départ
// porte donc la session (s) et l'identité (u) pour y entrer directement au premier lancement.
const UA = navigator.userAgent;
const isIOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(UA);
const isStandalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isInApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Messenger|Snapchat|TikTok/i.test(UA);
const params = new URLSearchParams(location.search);
S.sid = params.get('s');
if (params.has('u')) {
  const u = params.get('u');
  params.delete('u');
  history.replaceState(null, '', location.origin + location.pathname + (params.toString() ? '?' + params : ''));
  if (isStandalone) {
    const last = lsGet('ff:last');
    if (last) S.sid = last; // l'appli a déjà servi : on reprend sa dernière session
    else if (S.sid && /^[a-z0-9]{8,32}$/.test(u || '') && !lsGet('ff:' + S.sid)) { lsSet('ff:uid:' + S.sid, u); S.adopt = true; }
    if (S.sid !== params.get('s')) history.replaceState(null, '', sessionUrl(S.sid));
  }
}
if (!S.sid && !params.has('new') && lsGet('ff:last')) {
  S.sid = lsGet('ff:last');
  history.replaceState(null, '', sessionUrl(S.sid));
}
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
  S.uid = lsGet('ff:uid:' + S.sid) || S.uid;
  S.me = lsGet('ff:' + S.sid);
  watchAll();
  if (S.adopt && !S.me) {
    // Premier lancement depuis l'écran d'accueil : on reprend son pseudo et sa couleur dès que la liste arrive.
    root.innerHTML = '<div class="join"><h1>Friendsfinder</h1></div>';
    setTimeout(() => { if (!S.me && !S.started && !S.ended) { S.adopt = false; renderJoin(); } }, 5000);
  } else if (S.me) {
    // On attend les données (3 s max, pour le mode hors réseau) afin de vérifier que la session est encore active.
    root.innerHTML = '<div class="join"><h1>Friendsfinder</h1></div>';
    setTimeout(() => { if (!S.started && !S.ended) startApp(); }, 3000);
  } else renderJoin();
}

// ---------- Ecrans d'accueil ----------
function swatchesHtml(taken) {
  return COLORS.map(([nom, hex]) => {
    const isTaken = taken.includes(hex);
    const on = S.form.color === hex;
    return `<button class="swatch ${on ? 'on' : ''}" data-act="color" data-v="${hex}" aria-label="${nom}" ${isTaken ? 'disabled' : ''}><span style="background:${hex}"></span></button>`;
  }).join('');
}

// Accueil : choisir entre créer une session et rejoindre une session.
function renderCreate() {
  if (S.homeMode === 'join') return renderHomeJoin();
  if (S.homeMode !== 'create') return renderHome();
  root.innerHTML = `<div class="join">${flagsHtml()}
    <div><button class="linkbtn" style="font-size:14px" data-act="home">← ${tr('back')}</button><h1 style="margin-top:12px">${tr('home_create')}</h1><p class="sub">${tr('create_sub')}</p></div>
    <div class="field"><label for="f-name">${tr('session_name')}</label><input id="f-name" maxlength="30" value="${esc(S.form.name)}"></div>
    <div class="field"><label for="f-pseudo">${tr('your_nick')}</label><input id="f-pseudo" maxlength="20" placeholder="${tr('ex', { n: 'Eric' })}" value="${esc(S.form.pseudo)}"></div>
    <div class="field"><span class="lab">${tr('your_color')}</span><div class="swatches" id="sw">${swatchesHtml([])}</div></div>
    ${lsGet('ff:canCreate') ? '' : `<div class="field"><label for="f-code">${tr('create_code')}</label><input id="f-code" autocapitalize="off" autocorrect="off" autocomplete="off" value="${esc(S.form.code || '')}"><p class="note" style="margin:0">${tr('ask_rico')}</p></div>`}
    <button class="btn" data-act="create" style="margin-top:auto">${tr('create_btn')}</button>
    <p class="err hidden" id="f-err"></p>
  </div><div id="sheet-root"></div>`;
  if (S.sheet) renderSheet();
}

function renderHome() {
  root.innerHTML = `<div class="join">${flagsHtml()}
    <div style="margin-top:24px"><h1>Friendsfinder</h1><p class="sub">${tr('home_sub')}</p></div>
    <div style="display:flex;flex-direction:column;gap:12px;margin-top:auto">
      <button class="homecard" data-act="homejoin"><b>${tr('home_join')}</b><span>${tr('home_join_sub')}</span></button>
      <button class="homecard" data-act="homecreate"><b>${tr('home_create')}</b><span>${tr('home_create_sub')}</span></button>
    </div>
    ${recentHtml()}
  </div><div id="sheet-root"></div>`;
  if (S.sheet) renderSheet();
}

function renderHomeJoin() {
  root.innerHTML = `<div class="join">${flagsHtml()}
    <div><button class="linkbtn" style="font-size:14px" data-act="home">← ${tr('back')}</button><h1 style="margin-top:12px">${tr('home_join')}</h1><p class="sub">${tr('join_note')}</p></div>
    ${pasteHtml()}
    <p class="err hidden" id="f-err"></p>
    ${recentHtml()}
  </div><div id="sheet-root"></div>`;
  if (S.sheet) renderSheet();
}

function renderJoin() {
  const info = S.meta.info || {};
  const taken = Object.entries(S.members).filter(([id]) => id !== S.uid).map(([, m]) => m.color);
  if (taken.includes(S.form.color)) S.form.color = null;
  const n = Object.keys(S.members).length;
  root.innerHTML = `<div class="join">${flagsHtml()}
    <div style="margin-top:8px"><p class="sub">${info.byName ? tr('invites_you', { n: esc(info.byName) }) : tr('invitation')}</p>
    <h1 style="margin-top:4px">${esc(info.name || '...')}</h1><p class="sub">${tr('n_connected', n)}</p></div>
    <div class="field"><label for="f-pseudo">${tr('your_nick')}</label><input id="f-pseudo" maxlength="20" placeholder="${tr('ex', { n: 'Tom' })}" value="${esc(S.form.pseudo)}"></div>
    <div class="field"><span class="lab">${tr('your_color')}</span><div class="swatches" id="sw">${swatchesHtml(taken)}</div></div>
    <p class="note" style="margin-top:auto">${tr('privacy_note')}</p>
    <button class="btn" data-act="join">${tr('join_btn')}</button>
    ${claimHtml()}
    <p class="err hidden" id="f-err"></p>
  </div><div id="sheet-root"></div>`;
  if (S.sheet) renderSheet();
}

// Un ami qui a changé de téléphone ou de navigateur reprend sa place (même nom, couleur, RDV).
function claimHtml() {
  const others = Object.entries(S.members).filter(([id, m]) => id !== S.uid && m && m.pseudo && !isOnline(id, m));
  if (!others.length) return '';
  return `<div class="field"><span class="lab">${tr('claim_title')}</span><p class="note" style="margin:0">${tr('claim_note')}</p>
    <div class="list">${others.map(([id, m]) => `<button class="li" data-act="claim" data-v="${esc(id)}" style="border:none;color:inherit;width:100%;text-align:left"><span class="d" style="background:${esc(m.color)}"></span><span class="n">${esc(m.pseudo)}</span><span class="v">${tr('claim_btn')}</span></button>`).join('')}</div></div>`;
}

// Coller un lien d'invitation (utile dans l'appli installée sur iPhone, sans barre d'adresse).
function pasteHtml() {
  return `<div class="field"><label for="f-link">${tr('link_label')}</label>
    <div class="row" style="display:flex;gap:8px"><input id="f-link" style="flex:1;min-width:0" placeholder="${tr('link_ph')}" autocapitalize="off" autocorrect="off"><button class="btn small" data-act="openlink">${tr('join_btn')}</button></div></div>`;
}

function recentHtml() {
  const list = (lsGet('ff:sessions') || []);
  if (!list.length) return '';
  return `<div class="field"><span class="lab">${tr('recent_sessions')}</span><div class="list">${list.map((x) => `<button class="li" data-act="gosession" data-v="${esc(x.sid)}" style="border:none;color:inherit;width:100%;text-align:left"><span class="n">${esc(x.name || x.sid)}</span><span class="v">${new Date(x.at).toLocaleDateString(LANG, { day: 'numeric', month: 'short' })}</span></button>`).join('')}</div></div>`;
}

function flagsHtml() {
  return `<div class="flags"><button class="linkbtn" style="margin-right:auto;font-size:14px" data-act="guide">${tr('guide_link')}</button>${LANGS.map(([code, flag, name]) => `<button class="flag ${code === LANG ? 'on' : ''}" data-act="lang" data-v="${code}" aria-label="${name}">${flag}</button>`).join('')}</div>`;
}

function formError(msg) {
  const e = $('#f-err');
  if (e) { e.textContent = msg; e.classList.remove('hidden'); }
}

function readForm() {
  const c = $('#f-code'); if (c) S.form.code = c.value.trim();
  const p = $('#f-pseudo'); const n = $('#f-name');
  if (p) S.form.pseudo = p.value.trim();
  if (n) S.form.name = n.value.trim();
}

// Le code de création est la date du jour (ex. 05/12/2026, 05122026, 5-12-26, 2026-12-05).
// On accepte la date du téléphone et celle de la veille ou du lendemain (décalage Belgique / Thaïlande).
function todayCodes() {
  const out = new Set();
  for (const shift of [-1, 0, 1]) {
    const d = new Date(now() + shift * 24 * 60 * MIN);
    const dd = d.getDate(), mm = d.getMonth() + 1, yyyy = d.getFullYear(), yy = String(yyyy).slice(2);
    for (const D of [String(dd), pad(dd)]) {
      for (const M of [String(mm), pad(mm)]) {
        out.add(D + M + yyyy); out.add(D + M + yy);
      }
    }
    out.add(yyyy + pad(mm) + pad(dd));
  }
  return out;
}
async function codeOk(code) {
  const digits = code.replace(/\D/g, '');
  if (digits && todayCodes().has(digits)) return true;
  // Tests automatiques uniquement (serveur de test local) : code "test".
  return import.meta.env.DEV && params.has('mock') && code === 'test';
}

async function doCreate() {
  readForm();
  if (!S.form.name) return formError(tr('err_name'));
  if (!S.form.pseudo) return formError(tr('err_nick'));
  if (!S.form.color) return formError(tr('err_color'));
  if (!lsGet('ff:canCreate')) {
    if (!(await codeOk(S.form.code || ''))) return formError(tr('err_code'));
    lsSet('ff:canCreate', 1);
  }
  S.sid = rid(12);
  history.replaceState(null, '', sessionUrl(S.sid));
  try { S.store = await openStore(S.sid); } catch (e) { return formError(e.message); }
  await S.store.set('meta', 'info', { name: S.form.name, by: S.uid, byName: S.form.pseudo, createdAt: now() }, false);
  saveMe();
  watchAll();
  startApp();
  openSheet({ type: 'invite', first: true });
}

function doJoin() {
  readForm();
  if (!S.form.pseudo) return formError(tr('err_nick'));
  if (!S.form.color) return formError(tr('err_color'));
  saveMe();
  startApp();
  if (!lsGet('ff:guideSeen')) { lsSet('ff:guideSeen', 1); openSheet({ type: 'guide' }); }
}

function saveMe() {
  S.me = { pseudo: S.form.pseudo, color: S.form.color };
  lsSet('ff:' + S.sid, S.me);
  S.store.set('members', S.uid, { pseudo: S.me.pseudo, color: S.me.color, joinedAt: now(), removed: false });
}

// ---------- Données ----------
// Économie de batterie : amis et RDV ne sont relus qu'à la demande (bouton Synchro, ouverture de l'appli).
// Seules les alertes (meta : SOS, « Où êtes-vous ? », tournée) arrivent en direct.
function watchAll() {
  S.store.watch('members', (d, c) => onData('members', d, c));
  S.store.watch('rdvs', (d, c) => onData('rdvs', d, c));
  S.store.watch('meta', (d, c) => onData('meta', d, c), true);
  S.store.refresh();
}

// ---------- Données temps réel ----------
// Dernière activité de la session : présence, positions, statuts, RDV, tournée, SOS...
function lastActivity() {
  let t = 0;
  const bump = (v) => { if (typeof v === 'number' && v > t) t = v; };
  for (const m of Object.values(S.members)) ['lastSeen', 'posAt', 'statusAt', 'hotAt', 'joinedAt'].forEach((k) => bump(m && m[k]));
  for (const r of Object.values(S.rdvs)) bump(r && r.createdAt);
  const meta = S.meta;
  bump(meta.info && meta.info.createdAt); bump(meta.info && meta.info.reopenedAt);
  bump(meta.ping && meta.ping.at); bump(meta.sos && meta.sos.at);
  bump(meta.tournee && meta.tournee.openedAt); bump(meta.tournee && meta.tournee.closedAt);
  for (const pl of Object.values(meta.places || {})) bump(pl && pl.at);
  return t;
}

function checkExpired() {
  // Uniquement sur des données confirmées par le serveur : le cache local peut être ancien.
  if (S.expiryChecked || !(S.server.members && S.server.rdvs && S.server.meta)) return false;
  S.expiryChecked = true;
  const last = lastActivity();
  if (last && last < now() - RULES.sessionIdleMs) { renderEnded(last); return true; }
  return false;
}

// Celui qui a créé la session la gère (retirer un ami, clôturer). Session sans créateur connu : tout le monde.
const isAdmin = () => !(S.meta.info && S.meta.info.by) || S.meta.info.by === S.uid;
const isClosed = () => { const i = S.meta.info; return i && i.closedAt && !(i.reopenedAt > i.closedAt) ? i : null; };

function renderEnded(last, closed) {
  S.ended = true;
  S.endedByClose = !!closed;
  S.sheet = null;
  const name = (S.meta.info && S.meta.info.name) || '';
  const when = new Date(last).toLocaleString(LANG, { weekday: 'long', hour: '2-digit', minute: '2-digit' });
  const canReopen = !closed || isAdmin() || closed.closedByUid === S.uid;
  root.innerHTML = `<div class="join">${flagsHtml()}
    <div style="margin-top:24px"><p class="sub">${esc(name)}</p><h1 style="margin-top:4px">${closed ? tr('closed_title') : tr('ended_title')}</h1>
    <p class="sub">${closed ? tr('closed_note', { n: esc(closed.closedBy || '?'), d: when }) : tr('ended_note', { d: when })}</p></div>
    <button class="btn" style="margin-top:auto" data-act="newsession">${tr('new_session')}</button>
    ${canReopen ? `<button class="btn ghost" data-act="reopen">${tr('reopen')}</button>` : ''}
  </div><div id="sheet-root"></div>`;
}

// iPhone dans Safari : l'icône posée sur l'écran d'accueil ouvrira cette adresse (session + identité).
function setHomeScreenUrl() {
  if (!isIOS || isStandalone) return;
  const p = new URLSearchParams(location.search);
  p.set('s', S.sid); p.set('u', S.uid);
  const url = location.origin + location.pathname + '?' + p.toString();
  history.replaceState(null, '', url);
  const link = document.querySelector('link[rel=manifest]');
  if (!link) return;
  const abs = (f) => new URL(f, location.href).href;
  const manifest = {
    name: 'Friendsfinder', short_name: 'Friendsfinder', start_url: url, scope: abs('./'), display: 'standalone',
    background_color: '#0E0F1A', theme_color: '#0E0F1A',
    icons: [{ src: abs('icon-192.png'), sizes: '192x192', type: 'image/png' }, { src: abs('icon-512.png'), sizes: '512x512', type: 'image/png' }]
  };
  link.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(manifest));
}

function rememberSession() {
  lsSet('ff:last', S.sid);
  const name = (S.meta.info && S.meta.info.name) || (S.form && S.form.name) || '';
  const list = (lsGet('ff:sessions') || []).filter((x) => x.sid !== S.sid);
  list.unshift({ sid: S.sid, name, at: now() });
  lsSet('ff:sessions', list.slice(0, 8));
}

function onData(coll, docs, fromCache) {
  const prev = S[coll];
  if (coll === 'members') {
    if (S.me && docs[S.uid] && docs[S.uid].removed) {
      lsSet('ff:' + S.sid, null);
      location.reload();
      return;
    }
    docs = Object.fromEntries(Object.entries(docs).filter(([, m]) => m && !m.removed));
  }
  S[coll] = docs;
  S.ready[coll] = true;
  if (!fromCache) S.server[coll] = true;
  if (coll === 'meta') {
    const closed = isClosed();
    if (closed && !S.ended) { renderEnded(closed.closedAt, closed); return; }
    if (!closed && S.ended && S.endedByClose) { location.reload(); return; }
  }
  if (S.ended) return;
  if (checkExpired()) return;
  if (!S.started) {
    if (S.adopt && !S.me && S.members[S.uid]) {
      const m = S.members[S.uid];
      S.me = { pseudo: m.pseudo, color: m.color }; lsSet('ff:' + S.sid, S.me);
    }
    if (S.adopt && !S.me && !S.server.members) return;
    if (S.me) { if (S.ready.members && S.ready.rdvs && S.ready.meta) startApp(); }
    else if (S.sid) renderJoin();
    return;
  }
  if (coll === 'members') detectMembers(prev, docs);
  if (coll === 'rdvs') detectRdvs(prev, docs);
  if (coll === 'meta') detectMeta(prev, docs);
  renderTop(); renderTiles(); renderMarkers(); renderStatuses(); renderTBanner(); renderSosBanner(); renderHomeBanner();
  if (coll === 'meta' && S.sheet && S.sheet.type === 'sos' && !sosActive()) S.sheet = null;
  if (coll === 'meta' && S.sheet && S.sheet.type === 'tournee' && prev.tournee && !prev.tournee.closed && !tourneeView()) S.sheet = null;
  if (S.sheet && ['rdv', 'tournee', 'sos', 'places', 'home'].includes(S.sheet.type)) renderSheet();
  else if (!S.sheet) renderSheet();
}

const fresh = (t) => t && t > S.startedAt;

function detectMembers(prev, docs) {
  for (const [id, m] of Object.entries(docs)) {
    if (id === S.uid) continue;
    const p = prev[id] || {};
    if (m.hotAt && fresh(m.hotAt) && m.hotAt !== p.hotAt) {
      toast(EMOJI.hot + ' ' + tr('t_hot', { n: m.pseudo }), { color: m.color, btn: tr('see'), onBtn: () => focusHot(id) });
    }
    if (m.status && fresh(m.statusAt) && m.statusAt !== p.statusAt) {
      if (m.status === HOME) {
        toast(`${m.pseudo} : ${emo(m.status)} ${trStatus(m.status)}`, { color: m.color, btn: tr('reply'), onBtn: () => openSheet({ type: 'home', id }), sticky: true });
      } else if (m.status !== BAR && m.status !== HELP && m.status) {
        toast(`${m.pseudo} : ${emo(m.status)} ${trStatus(m.status)}`, { color: m.color });
      }
    }
  }
  // Réponses à mon "Je rentre"
  const me = docs[S.uid], pme = prev[S.uid] || {};
  if (me && homeActive(me)) {
    for (const [uid, r] of Object.entries(me.homeReplies || {})) {
      const pr = (pme.homeReplies || {})[uid];
      if (uid !== S.uid && r && r.for === me.statusAt && (!pr || pr.r !== r.r || pr.for !== r.for)) {
        toast(r.r === 'with' ? tr('home_reply_with', { n: r.pseudo }) : tr('home_reply_stay', { n: r.pseudo }), { color: r.color });
      }
    }
  }
}

const HOME = 'Je rentre';
const homeActive = (m) => m && m.status === HOME && m.statusAt > now() - RULES.statusTtlMin * MIN;
const homeReplies = (m) => Object.entries(m.homeReplies || {}).filter(([, r]) => r && r.for === m.statusAt);
function homeCounts(m) {
  const r = homeReplies(m).map(([, x]) => x.r);
  return { w: r.filter((x) => x === 'with').length, s: r.filter((x) => x === 'stay').length };
}
// Bandeau : mon propre départ en priorité, sinon le départ le plus récent d'un ami.
// Ajouter à l'écran d'accueil : bandeau bien visible tant que l'appli n'est pas installée (masquable 12 h).
let installPrompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; renderA2hsBanner(); });
addEventListener('appinstalled', () => { installPrompt = null; lsSet('ff:a2hsHide', now() + 365 * 24 * 60 * MIN); renderA2hsBanner(); });
const canA2hs = () => !isStandalone && (isIOS || isAndroid || !!installPrompt);
function renderA2hsBanner() {
  const el = $('#a2hsbanner'); if (!el) return;
  if (!canA2hs() || (lsGet('ff:a2hsHide') || 0) > now()) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="tban a2hs"><button class="tx linkbtn" data-act="a2hs" style="text-align:left;color:inherit"><b>${tr('a2hs_title')}</b><span>${tr('a2hs_sub')}</span></button>
    <button class="go linkbtn" data-act="a2hs">${tr('a2hs_go')}</button><button class="x linkbtn" data-act="a2hshide" aria-label="${tr('a2hs_later')}">✕</button></div>`;
}
const SHARE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;color:#4EA8FF"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg>';
function a2hsSheetHtml() {
  const steps = (keys) => `<ol class="steps">${keys.map((k) => `<li>${tr(k, { i: SHARE_ICON })}</li>`).join('')}</ol>`;
  let body = `<h2>${tr('a2hs_sheet')}</h2><p class="note">${tr('a2hs_why')}</p>`;
  if (isInApp) body += `<div class="placebox warn"><b>${tr('a2hs_inapp')}</b></div>`;
  if (installPrompt) body += `<button class="btn" data-act="a2hsinstall">${tr('a2hs_install')}</button>`;
  else if (isIOS) body += steps(['a2hs_ios1', 'a2hs_ios2', 'a2hs_ios3']);
  else body += steps(['a2hs_and1', 'a2hs_and2', 'a2hs_and3']);
  return body + `<button class="btn small ghost" data-act="close">${tr('close')}</button>`;
}

function renderHomeBanner() {
  const el = $('#homebanner'); if (!el) return;
  const list = Object.entries(S.members).filter(([, m]) => homeActive(m))
    .sort((a, b) => (b[0] === S.uid) - (a[0] === S.uid) || b[1].statusAt - a[1].statusAt);
  if (!list.length) { el.innerHTML = ''; return; }
  const [id, m] = list[0], isMine = id === S.uid, c = homeCounts(m);
  const mine = (homeReplies(m).find(([uid]) => uid === S.uid) || [])[1];
  el.innerHTML = `<button class="tban home" data-act="homesheet" data-v="${esc(id)}"><span class="d" style="background:${esc(m.color)}"></span>
    <span class="tx"><b>🏠 ${isMine ? tr('home_me_title') : tr('home_title_x', { n: esc(m.pseudo) })}${list.length > 1 ? ` (+${list.length - 1})` : ''}</b><span>${tr('home_counts', c.w, c.s)}</span></span>
    <span class="go">${isMine || mine ? tr('see') : tr('reply')}</span></button>`;
}

function detectRdvs(prev, docs) {
  for (const [id, r] of Object.entries(docs)) {
    if (!prev[id] && r.by !== S.uid && fresh(r.createdAt)) {
      toast(tr('t_rdv', { n: r.byName, h: when(r.at) }), { color: r.byColor, btn: tr('reply'), onBtn: () => openSheet({ type: 'rdv', id }) });
    }
  }
}

function detectMeta(prev, docs) {
  const ping = docs.ping;
  if (ping && ping.by !== S.uid && ping.at > now() - RULES.pingTtlMin * MIN) {
    const key = 'ff:ping:' + S.sid;
    if ((lsGet(key) || 0) < ping.at) {
      lsSet(key, ping.at);
      locateOnce();
      toast(tr('t_ping', { n: ping.byName }), { color: ping.byColor });
    }
  }
  const sos = docs.sos, ps = prev.sos || {};
  if (sos && sos.by !== S.uid && fresh(sos.at)) {
    if (sos.at !== ps.at && !sos.ended) {
      toast(EMOJI.SOS + ' ' + tr('t_sos', { n: sos.byName }), { color: sos.byColor, urgent: true });
      openSheet({ type: 'sos' });
    }
    if (sos.ended && !ps.ended && ps.at === sos.at) {
      toast(tr('t_sos_end', { n: sos.byName }), { color: sos.byColor });
    }
  }
  if (sos && sos.by === S.uid && sos.at === ps.at && !sos.ended) {
    for (const [uid, r] of Object.entries(sos.replies || {})) {
      const pr = (ps.replies || {})[uid];
      if (uid !== S.uid && r && (!pr || pr.r !== r.r)) {
        toast(r.r === 'come' ? tr('t_sos_come', { n: r.pseudo }) : tr('t_sos_cant', { n: r.pseudo }), { color: r.color, urgent: r.r === 'come' });
      }
    }
  }
  const t = docs.tournee, pt = prev.tournee || {};
  if (t && t.by !== S.uid) {
    if (fresh(t.openedAt) && t.openedAt !== pt.openedAt && !t.closed) {
      toast(EMOJI['Au bar'] + ' ' + tr('t_bar', { n: t.byName }), { color: t.byColor, btn: tr('my_drink'), onBtn: () => openSheet({ type: 'tournee' }), sticky: true });
    }
    if (t.closed && !pt.closed && pt.openedAt === t.openedAt && fresh(t.closedAt)) {
      toast(t.cancelled ? tr('t_tour_cancel', { n: t.byName }) : tr('t_tour_coming', { n: t.byName, m: meetInfo(t).text }), { color: t.byColor, btn: t.cancelled ? null : tr('see'), onBtn: () => openSheet({ type: 'tournee' }) });
    }
  }
}

// ---------- Appli principale ----------
function startApp() {
  S.started = true;
  rememberSession();
  setHomeScreenUrl();
  root.innerHTML = `<div class="app">
    <div class="top">
      <div style="min-width:0"><div class="title">Friendsfinder</div><button class="meta linkbtn" id="top-meta" data-act="members"></button></div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="iconbtn helpbtn" data-act="guide" aria-label="${tr('guide_aria')}">?</button>
        <button class="iconbtn flagbtn" data-act="langsheet" aria-label="${tr('lang_aria')}">${(LANGS.find((x) => x[0] === LANG) || LANGS[0])[1]}</button>
        <button class="iconbtn" data-act="invite" aria-label="${tr('invite_aria')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/></svg></button>
        <div class="clock"><span>${tr('now_label')}</span><b id="clock"></b></div>
      </div>
    </div>
    <div class="tiles" id="tiles"></div>
    <div id="sosbanner"></div>
    <div id="tbanner"></div>
    <div id="homebanner"></div>
    <div id="a2hsbanner"></div>
    <div class="mapwrap">
      <div id="map"></div>
      <div class="mapbanner hidden" id="banner">${tr('banner_pin')}</div>
      <div class="netstate" id="net"></div>
      <button class="iconbtn mapbtn syncbtn" id="syncbtn" data-act="sync" aria-label="${tr('sync_aria')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2"/><path d="M21 4v5h-5M3 20v-5h5"/></svg><span id="syncage"></span></button>
      <button class="iconbtn mapbtn" data-act="center" aria-label="${tr('center_aria')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>
    </div>
    <div class="actions">
      <button class="btn" data-act="ping">${tr('where_btn')}</button>
      <button class="btn ghost" data-act="newrdv">${tr('new_rdv_btn')}</button>
    </div>
    <div class="statuses" id="statuses"></div>
  </div>
  <div class="toasts" id="toasts"></div>
  <div id="sheet-root"></div>`;
  initMap();
  renderTop(); renderTiles(); renderMarkers(); renderStatuses(); renderTBanner(); renderSosBanner(); renderHomeBanner(); renderA2hsBanner(); renderNet();
  renderSync();
  if (!('geolocation' in navigator)) { S.geoError = tr('geo_unavailable'); renderNet(); }
  locateOnce().then(() => { S.lastSync = now(); renderSync(); });
  // Une mise à jour par minute, calée sur le changement de minute (l'affichage ne change pas plus souvent).
  setTimeout(() => { tick(); setInterval(tick, MIN); }, MIN - (Date.now() % MIN) + 50);
  addEventListener('online', renderNet);
  addEventListener('offline', renderNet);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) presence(false);
    else sync();
  });
  addEventListener('pagehide', () => presence(false));
  presence(true);
  registerSW();
}

// « C'est l'heure » reste affiché 5 min à partir du moment où on l'a vu, même si on ouvre l'appli en retard
// (dans la limite de rdvKeepMin). Mémorisé par téléphone.
function rdvSeen() { return lsGet('ff:rdvSeen:' + S.sid) || {}; }
function markRdvSeen(id) {
  if (document.hidden) return;
  const seen = rdvSeen(); if (seen[id]) return;
  seen[id] = now();
  for (const [k, t] of Object.entries(seen)) if (t < now() - DAY) delete seen[k];
  lsSet('ff:rdvSeen:' + S.sid, seen);
}
function activeRdvs() {
  const seen = rdvSeen(), grace = RULES.rdvGraceMin * MIN;
  return Object.entries(S.rdvs)
    .filter(([id, r]) => r && r.at > now() - RULES.rdvKeepMin * MIN
      && (r.at > now() - grace || !seen[id] || seen[id] > now() - grace))
    .map(([id, r]) => ({ id, ...r }))
    .sort((a, b) => a.at - b.at);
}

function renderTop() {
  const ms = Object.values(S.members);
  const online = Object.entries(S.members).filter(([id, m]) => isOnline(id, m)).length;
  const name = (S.meta.info && S.meta.info.name) || '';
  const el = $('#top-meta');
  if (el) el.textContent = `${name ? name + ' · ' : ''}${tr('top_meta', ms.length, online)}`;
  const c = $('#clock'); if (c) c.textContent = hhmm(now());
}

function renderTiles() {
  const el = $('#tiles'); if (!el) return;
  const list = activeRdvs();
  let html = '';
  for (let i = 0; i < RULES.shownRdv; i++) {
    const r = list[i];
    if (!r) { html += `<button class="tile empty" data-act="newrdv">${tr('tile_empty')}</button>`; continue; }
    const answers = Object.values(r.responses || {});
    const go = answers.filter((a) => a === 'go').length, late = answers.filter((a) => a === 'late').length;
    const isNow = r.at <= now();
    if (isNow) markRdvSeen(r.id);
    html += `<button class="tile ${isNow ? 'now' : ''}" style="--c:${rk(i).css}" data-act="rdv" data-id="${r.id}">
      <span class="lab">${rk(i).lab}</span><span class="h">${hhmm(r.at)}</span>
      <span class="left" data-until="${r.at}">${until(r.at)}</span>
      <span class="s">${esc(r.repere || tr('pin_n', { n: i + 1 }))}</span>
      <span class="s">${tr('coming_n', go)}${late ? ' · ' + tr('late_n', { n: late }) : ''}</span></button>`;
  }
  const more = list.length - RULES.shownRdv;
  if (more > 0) html += `<button class="more" data-act="rdvlist">${tr('more_rdv', more)}</button>`;
  el.innerHTML = html;
}

function renderStatuses() {
  const el = $('#statuses'); if (!el) return;
  const mine = S.members[S.uid] || {};
  const active = mine.status && mine.statusAt > now() - RULES.statusTtlMin * MIN ? mine.status : null;
  // Une émoji par bouton ; le texte reste dans l'étiquette (lecteurs d'écran, appui long) et dans les alertes.
  const st = (s) => `<button class="st ${s === HELP ? 'urgent' : ''} ${active === s ? 'on' : ''}" data-act="status" data-v="${esc(s)}" aria-label="${esc(trStatus(s))}" title="${esc(trStatus(s))}">${emo(s)}</button>`;
  const hotOn = mine.hotAt && mine.hotAt > now() - HOT_TTL_MIN * MIN;
  el.innerHTML = `<button class="st hot ${hotOn ? 'on' : ''}" data-act="hot" aria-label="${tr('hot_btn')}" title="${tr('hot_btn')}">${EMOJI.hot}</button>`
    + STATUSES.filter((s) => s !== HELP).map(st).join('')
    + `<button class="st taxi" data-act="places" aria-label="${tr('taxi_btn')}" title="${tr('taxi_btn')}">${EMOJI.taxi}</button>`
    + st(HELP);
}

function renderNet() {
  const el = $('#net'); if (!el) return;
  if (S.geoError) { el.textContent = S.geoError; el.className = 'netstate off'; el.dataset.act = 'retrygeo'; return; }
  delete el.dataset.act;
  if (!navigator.onLine) { el.textContent = tr('offline'); el.className = 'netstate off'; return; }
  el.textContent = lsGet('ff:tiles') ? tr('online_ready') : tr('online');
  el.className = 'netstate';
}

function tick() {
  if (S.ended) return;
  if (S.sheet && S.sheet.type === 'new') { const t = $('#new-time'); if (t) t.textContent = when(newRdvTime()); }
  renderTop(); renderTiles(); renderMarkers(); renderTBanner(); renderSosBanner(); renderHomeBanner(); renderSync();
  cleanup();
}

// ---------- Synchro à la demande ----------
// Rien ne part ni n'arrive tout seul (sauf les alertes) : la position est prise une fois et envoyée,
// puis les amis et RDV sont relus une fois. Au bouton Synchro et à chaque retour dans l'appli.
function sync() {
  if (!S.store || S.ended || S.syncing) return;
  S.syncing = true; renderSync();
  Promise.all([S.store.refresh().catch(() => {}), locateOnce()]).finally(() => {
    S.syncing = false; S.lastSync = now(); renderSync();
  });
}

function renderSync() {
  const b = $('#syncbtn'); if (!b) return;
  b.classList.toggle('busy', !!S.syncing);
  const age = $('#syncage');
  if (age) age.textContent = S.syncing ? '…' : S.lastSync ? (now() - S.lastSync < MIN ? tr('lt1') : ago(S.lastSync)) : '';
}

// ---------- Carte ----------
function initMap() {
  S.map = L.map('map', { zoomControl: false, attributionControl: true }).setView([VENUE.lat, VENUE.lng], VENUE.zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; OpenStreetMap'
  }).addTo(S.map);
  S.map.on('click', (e) => {
    if (isPlacing()) { S.newPin = { lat: e.latlng.lat, lng: e.latlng.lng }; renderNewPin(); }
  });
}

function icon(html) {
  return L.divIcon({ html, className: '', iconSize: [0, 0], iconAnchor: [0, 0] });
}

function renderMarkers() {
  if (!S.map || S.ended) return;
  const seen = new Set();
  for (const [id, m] of Object.entries(S.members)) {
    const isMe = id === S.uid;
    const pos = isMe && S.myPos ? { lat: S.myPos.lat, lng: S.myPos.lng, posAt: S.myPos.t } : m;
    if (pos.lat == null) continue;
    seen.add(id);
    const status = m.status && m.statusAt > now() - RULES.statusTtlMin * MIN ? m.status : '';
    const on = isOnline(id, m);
    const stale = !isMe && !on;
    const lowBat = !isMe && m.bat != null && m.bat <= LOW_BAT && !m.chg ? ` · <span class="lowbat">${m.bat} %</span>` : '';
    const label = `${isMe ? tr('me') : esc(m.pseudo) + ' · ' + (on ? '' : tr('offline_short') + ' · ') + ago(pos.posAt)}${status ? ' · ' + emo(status) : ''}${lowBat}`;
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
      extra['hot:' + id] = { lat: m.hotLat, lng: m.hotLng, html: `<div class="ff-hot"><b>${EMOJI.hot}</b><span>${tr('hot_marker', { n: esc(id === S.uid ? tr('me_lc') : m.pseudo), a: ago(m.hotAt) })}</span></div>`, open: () => focusHot(id) };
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
  if (S.newPin && isPlacing()) {
    S.newMk = L.marker([S.newPin.lat, S.newPin.lng], { icon: icon('<div class="ff-pin new"><b>+</b></div>'), zIndexOffset: 2000 }).addTo(S.map);
  }
}

function focusMember(id) {
  const m = S.members[id];
  if (m && m.lat != null) S.map.setView([m.lat, m.lng], 17);
}

// ---------- Position ----------
// Position prise une seule fois (le GPS s'éteint ensuite), puis envoyée. Sans position : présence seule.
function locateOnce() {
  return new Promise((done) => {
    if (!('geolocation' in navigator)) { presence(true); done(); return; }
    navigator.geolocation.getCurrentPosition((p) => { onPos(p); sendPos(); done(); },
      (err) => { onGeoErr(err); presence(true); done(); },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
  });
}

function onGeoErr(err) {
  if (err.code === 1) {
    if (!S.geoDenied) toast(tr('geo_blocked'), { urgent: true, sticky: true });
    S.geoDenied = true;
    S.geoError = tr('geo_denied');
  }
  else if (!S.myPos) S.geoError = tr('geo_searching');
  renderNet();
}

function onPos(p) {
  S.geoError = null;
  S.myPos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0), t: now() };
  if (!S.centered) {
    S.centered = true;
    if (dist(S.myPos, VENUE) > 3000) S.map.setView([S.myPos.lat, S.myPos.lng], 16);
  }
  renderMarkers(); renderNet();
}

// Batterie : envoyée avec la présence et la position, sans écriture en plus.
let battery = null;
if (navigator.getBattery) navigator.getBattery().then((b) => { battery = b; }).catch(() => {});
const batFields = () => (battery ? { bat: Math.round(battery.level * 100), chg: !!battery.charging } : {});
const LOW_BAT = 20;

// Présence : "en ligne" = appli ouverte au premier plan, signalée toutes les 2 min.
const isOnline = (id, m) => id === S.uid || (m && m.online !== false && (m.lastSeen || m.posAt || 0) > now() - RULES.onlineWindowMs);
function presence(online) {
  if (!S.store || !S.me || S.ended) return;
  S.lastPresence = now();
  S.store.set('members', S.uid, { online, lastSeen: now(), ...batFields() });
}

function sendPos() {
  if (!S.myPos || !S.store || S.ended) return;
  S.lastSent = { lat: S.myPos.lat, lng: S.myPos.lng, t: now() };
  S.lastPresence = now();
  S.store.set('members', S.uid, { lat: S.myPos.lat, lng: S.myPos.lng, acc: S.myPos.acc, posAt: now(), online: true, lastSeen: now(), ...batFields() });
}


function cleanup() {
  // Supprime les RDV passés depuis longtemps (gardés un moment pour ceux qui n'ont pas ouvert l'appli à l'heure).
  for (const [id, r] of Object.entries(S.rdvs)) {
    if (r && r.at < now() - RULES.rdvKeepMin * MIN) S.store.del('rdvs', id);
  }
}

// ---------- Actions ----------
// Heure précise d'un nouveau RDV : on met à jour le panneau sans le redessiner (garde le clavier et le repère).
document.addEventListener('input', (e) => {
  if (e.target.id !== 'rdv-time') return;
  S.exactAt = e.target.value || null;
  document.querySelectorAll('[data-act=delay]').forEach((c) => c.classList.toggle('on', !S.exactAt && S.delay === +c.dataset.v));
  const t = $('#new-time'); if (t) t.textContent = when(newRdvTime());
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  unlockAudio();
  const act = b.dataset.act, v = b.dataset.v;
  switch (act) {
    case 'color': readForm(); S.form.color = v; S.sid && !S.started ? renderJoin() : renderCreate(); break;
    case 'create': doCreate(); break;
    case 'home': readForm(); S.homeMode = null; renderCreate(); break;
    case 'homecreate': S.homeMode = 'create'; renderCreate(); break;
    case 'homejoin': S.homeMode = 'join'; renderCreate(); setTimeout(() => $('#f-link') && $('#f-link').focus(), 0); break;
    case 'join': doJoin(); break;
    case 'invite': openSheet({ type: 'invite' }); break;
    case 'members': openSheet({ type: 'members' }); break;
    case 'langsheet': openSheet({ type: 'lang' }); break;
    case 'newsession': lsSet('ff:last', null); location.href = location.origin + location.pathname + '?new=1'; break;
    case 'claim': {
      const m = S.members[v]; if (!m) break;
      lsSet('ff:uid:' + S.sid, v); S.uid = v;
      S.me = { pseudo: m.pseudo, color: m.color }; lsSet('ff:' + S.sid, S.me);
      S.store.set('members', v, { removed: false });
      startApp(); break;
    }
    case 'openlink': {
      const raw = ($('#f-link') && $('#f-link').value.trim()) || '';
      const m = raw.match(/[?&]s=([a-z0-9]+)/i) || raw.match(/^([a-z0-9]{8,20})$/i);
      if (!m) { formError(tr('paste_err')); break; }
      location.href = location.origin + location.pathname + '?s=' + m[1]; break;
    }
    case 'gosession': location.href = location.origin + location.pathname + '?s=' + v; break;
    case 'reopen':
      S.store.set('meta', 'info', { reopenedAt: now(), closedAt: null });
      S.meta.info = { ...(S.meta.info || {}), reopenedAt: now(), closedAt: null };
      S.ended = false; S.endedByClose = false; S.expiryChecked = true;
      if (S.started) location.reload(); else if (S.me) startApp(); else renderJoin();
      break;
    case 'closesession': openSheet({ type: 'closeconfirm' }); break;
    case 'closeok':
      S.store.set('meta', 'info', { closedAt: now(), closedBy: S.me.pseudo, closedByUid: S.uid });
      S.meta.info = { ...(S.meta.info || {}), closedAt: now(), closedBy: S.me.pseudo, closedByUid: S.uid };
      renderEnded(now(), S.meta.info); break;
    case 'rmmember': openSheet({ type: 'rmconfirm', id: v }); break;
    case 'rmok':
      S.store.set('members', S.sheet.id, { removed: true, online: false });
      delete S.members[S.sheet.id];
      if (S.mk[S.sheet.id]) { S.mk[S.sheet.id].remove(); delete S.mk[S.sheet.id]; }
      openSheet({ type: 'members' }); renderTop(); break;
    case 'guide': readForm(); openSheet({ type: 'guide' }); break;
    case 'lang': setLang(v); location.reload(); break;
    case 'focus': closeSheet(); focusMember(v); break;
    case 'retrygeo': S.geoError = null; renderNet(); sync(); break;
    case 'sync': sync(); break;
    case 'center': if (S.myPos) S.map.setView([S.myPos.lat, S.myPos.lng], 17); else S.map.setView([VENUE.lat, VENUE.lng], VENUE.zoom); break;
    case 'ping': doPing(); break;
    case 'newrdv': openNewRdv(); break;
    case 'rdv': openSheet({ type: 'rdv', id: b.dataset.id }); break;
    case 'rdvlist': openSheet({ type: 'rdvlist' }); break;
    case 'answer': answerRdv(S.sheet.id, v); break;
    case 'delrdv': S.store.del('rdvs', S.sheet.id); closeSheet(); break;
    case 'showrdv': { const r = S.rdvs[S.sheet.id]; closeSheet(); if (r) S.map.setView([r.lat, r.lng], 17); break; }
    case 'delay': S.newRepere = ($('#repere') || {}).value || ''; S.delay = +v; S.exactAt = null; renderSheet(); break;
    case 'saverdv': saveRdv(); break;
    case 'status': doStatus(v); break;
    case 'homesheet': openSheet({ type: 'home', id: v }); break;
    case 'homereply': {
      const m = S.members[S.sheet.id]; if (!m || !homeActive(m)) break;
      const reply = { pseudo: S.me.pseudo, color: S.me.color, r: v, for: m.statusAt, at: now() };
      S.store.set('members', S.sheet.id, { homeReplies: { [S.uid]: reply } });
      m.homeReplies = { ...(m.homeReplies || {}), [S.uid]: reply };
      renderSheet(); renderHomeBanner(); break;
    }
    case 'hot': doHot(); break;
    case 'places': S.newPin = defaultPin(); openSheet({ type: 'places' }); break;
    case 'saveplace': savePlace(v); break;
    case 'delplace': S.store.set('meta', 'places', { [v]: null }); if (S.meta.places) S.meta.places[v] = null; renderMarkers(); renderSheet(); break;
    case 'showplace': { const pl = (S.meta.places || {})[v]; if (pl) S.map.setView([pl.lat, pl.lng], 17); break; }
    case 'showhot': closeSheet(); focusHot(v); break;
    case 'helpok': sendSos(); break;
    case 'sos': openSheet({ type: 'sos' }); break;
    case 'sosreply': {
      const reply = { pseudo: S.me.pseudo, color: S.me.color, r: v, at: now() };
      S.store.set('meta', 'sos', { replies: { [S.uid]: reply } });
      if (S.meta.sos) S.meta.sos.replies = { ...(S.meta.sos.replies || {}), [S.uid]: reply };
      if (v === 'come') locateOnce();
      renderSheet(); renderSosBanner(); break;
    }
    case 'sosend':
      S.store.set('meta', 'sos', { ended: true, endedAt: now() });
      if (S.meta.sos) S.meta.sos.ended = true;
      setStatus(null); closeSheet(); renderSosBanner(); toast(tr('sos_ended_me')); break;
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
      closeSheet(); renderTBanner(); toast(tr('ordered_me')); break;
    }
    case 'canceltournee': S.store.set('meta', 'tournee', { closed: true, cancelled: true, closedAt: now() }); if (S.meta.tournee) Object.assign(S.meta.tournee, { closed: true, cancelled: true }); closeSheet(); renderTBanner(); break;
    case 'share': shareInvite(); break;
    case 'copy': copyInvite(); break;
    case 'close': closeSheet(); break;
    case 'a2hs': openSheet({ type: 'a2hs' }); break;
    case 'a2hshide': lsSet('ff:a2hsHide', now() + 12 * 60 * MIN); renderA2hsBanner(); break;
    case 'a2hsinstall':
      if (installPrompt) { const ev = installPrompt; installPrompt = null; ev.prompt(); ev.userChoice.finally(() => { closeSheet(); renderA2hsBanner(); }); }
      break;
  }
});

function doPing() {
  S.store.set('meta', 'ping', { by: S.uid, byName: S.me.pseudo, byColor: S.me.color, at: now() }, false);
  locateOnce();
  toast(tr('ping_sent'));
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
  if (v === HOME) { if (active === v) closeSheet(); else openSheet({ type: 'home', id: S.uid }); }
}

function setStatus(v) {
  S.store.set('members', S.uid, { status: v, statusAt: now() });
  S.members[S.uid] = { ...(S.members[S.uid] || {}), status: v, statusAt: now() };
  renderStatuses(); renderMarkers();
}

// ---------- RDV ----------
function newRdvTime() {
  if (S.exactAt) { const t = nextAt(S.exactAt); if (t) return t; }
  return Math.ceil((now() + S.delay * MIN) / MIN) * MIN;
}

function openNewRdv() {
  if (activeRdvs().length >= RULES.maxRdv) { toast(tr('max_rdv', { n: RULES.maxRdv })); return; }
  const c = S.map.getCenter();
  S.newPin = S.myPos ? { lat: S.myPos.lat, lng: S.myPos.lng } : { lat: c.lat, lng: c.lng };
  S.delay = 30; S.exactAt = null; S.newRepere = '';
  openSheet({ type: 'new' });
}

function saveRdv() {
  if (!S.newPin) return;
  if (activeRdvs().length >= RULES.maxRdv) { toast(tr('max_rdv_short', { n: RULES.maxRdv })); closeSheet(); return; }
  const rep = ($('#repere') && $('#repere').value.trim().slice(0, 60)) || '';
  const id = rid(10);
  const at = newRdvTime();
  S.store.set('rdvs', id, {
    lat: S.newPin.lat, lng: S.newPin.lng, at, repere: rep,
    by: S.uid, byName: S.me.pseudo, byColor: S.me.color, createdAt: now(),
    responses: { [S.uid]: 'go' }
  }, false);
  closeSheet();
  toast(tr('rdv_set', { h: when(at) }));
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
    if (!S.myPos) { toast(tr('no_pos_hot')); return; }
    const hot = { hotAt: now(), hotLat: S.myPos.lat, hotLng: S.myPos.lng };
    S.store.set('members', S.uid, hot);
    S.members[S.uid] = { ...mine, ...hot };
    toast(tr('hot_sent'));
  }
  renderStatuses(); renderMarkers();
}
function focusHot(id) {
  const m = S.members[id];
  if (m && m.hotLat != null) S.map.setView([m.hotLat, m.hotLng], 17);
}
// Modes où l'on place un pin sur la carte : la carte reste visible au-dessus du panneau.
const isPlacing = () => !!(S.sheet && (S.sheet.type === 'new' || S.sheet.type === 'places'));
function defaultPin() {
  const c = S.map.getCenter();
  return S.myPos ? { lat: S.myPos.lat, lng: S.myPos.lng } : { lat: c.lat, lng: c.lng };
}

function savePlace(kind) {
  const at = S.newPin || (S.myPos && { lat: S.myPos.lat, lng: S.myPos.lng });
  if (!at) { toast(tr('no_pos_place')); return; }
  const pl = { lat: at.lat, lng: at.lng, by: S.uid, byName: S.me.pseudo, at: now() };
  S.store.set('meta', 'places', { [kind]: pl });
  S.meta.places = { ...(S.meta.places || {}), [kind]: pl };
  renderMarkers(); renderSheet();
  toast(tr('place_saved', { p: PLACES.find((x) => x[0] === kind)[1] }));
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
  locateOnce();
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
  const line2 = tr('sos_counts', c.come, c.cant);
  const go = isMine || mine ? tr('see') : tr('reply');
  el.innerHTML = `<button class="tban sos" data-act="sos"><span class="d" style="background:${esc(s.byColor)}"></span>
    <span class="tx"><b>${isMine ? tr('sos_mine_banner') : tr('sos_from', { n: esc(s.byName) })}</b><span>${line2}</span></span><span class="go">${go}</span></button>`;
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
      return { kind: 'rdv', text: tr('meet_rdv', { h: hhmm(r.at), r: rk(i).lab.toLowerCase() }) + (r.repere ? ' · ' + r.repere : ''), lat: r.lat, lng: r.lng, color: rk(i).hex };
    }
  }
  const m = S.members[t.by] || {};
  const isMine = t.by === S.uid;
  const pos = isMine && S.myPos ? S.myPos : m;
  return { kind: 'pos', text: isMine ? tr('meet_me') : tr('meet_at', { n: t.byName }), lat: pos.lat, lng: pos.lng, color: t.byColor };
}

function renderTBanner() {
  const el = $('#tbanner'); if (!el) return;
  const v = tourneeView();
  if (!v) { el.innerHTML = ''; return; }
  const t = v.t, isMine = t.by === S.uid;
  const n = Object.values(t.items || {}).filter((it) => it && it.boisson).length;
  const line1 = v.phase === 'open'
    ? `${isMine ? tr('tour_of_me') : tr('tour_of', { n: t.byName })} · ${tr('drinks_n', n)}`
    : (isMine ? tr('coming_me', { d: tr('drinks_n', n) }) : tr('coming_x', { n: t.byName, d: tr('drinks_n', n) }));
  el.innerHTML = `<button class="tban ${v.phase}" data-act="tournee"><span class="d" style="background:${esc(t.byColor)}"></span>
    <span class="tx"><b>${esc(line1)}</b><span>${esc(tr('meet_label', { m: meetInfo(t).text }))}</span></span><span class="go">${v.phase === 'open' ? tr('my_drink') : tr('see')}</span></button>`;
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
  const chip = (label, value, act = 'drink') => `<button class="chip ${mine === value ? 'on' : ''}" data-act="${act}" data-v="${esc(value)}">${esc(trDrink(label))}</button>`;
  let choices = '';
  if (cat === 'Bières') choices = `<div class="chips three">${BEERS.map((b) => chip(b, b)).join('')}</div>`;
  else if (cat === 'Softs') choices = `<div class="chips three">${SOFTS.map((b) => chip(b, b)).join('')}</div>`;
  else if (!S.spirit) choices = `<div class="chips three">${SPIRITS.map((a) => `<button class="chip ${mine && mine.startsWith(a) ? 'on' : ''}" data-act="spirit" data-v="${a}">${trDrink(a)}</button>`).join('')}</div>`;
  else choices = `<p class="note" style="margin:0">${esc(tr('spirit_q', { s: trDrink(S.spirit) }))}</p>
    <div class="chips three">${chip(tr('neat'), S.spirit + ' sec')}${SOFTS.map((m) => chip('+ ' + m, S.spirit + ' + ' + m)).join('')}</div>
    <button class="btn small ghost" data-act="dcat" data-v="Alcools">${tr('change_spirit')}</button>`;
  return `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
      <p class="note" style="margin:0;font-weight:600;color:var(--text)">${esc(tr('my_drink_is', { d: mine ? trDrink(mine) : tr('none') }))}</p>
      ${mine ? '<button class="chip" style="height:36px;padding:0 12px" data-act="drink" data-v="Rien">' + tr('remove') + '</button>' : ''}</div>
    <div class="chips three">${DRINK_CATS.map((c) => `<button class="chip tab ${c === cat ? 'on' : ''}" data-act="dcat" data-v="${c}">${tr({ Bières: 'cat_beers', Softs: 'cat_softs', Alcools: 'cat_spirits' }[c])}</button>`).join('')}</div>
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
    try { await navigator.share({ title: 'Friendsfinder', text: tr('share_text'), url }); return; } catch { /* partage annulé */ }
  }
  copyInvite();
}

async function copyInvite() {
  try { await navigator.clipboard.writeText(inviteUrl()); toast(tr('copied')); } catch { toast(tr('copy_fail')); }
}

// ---------- Feuilles ----------
function openSheet(s) { if (s.type === 'tournee' && (!S.sheet || S.sheet.type !== 'tournee')) { S.drinkCat = null; S.spirit = null; } S.sheet = s; renderSheet(); }
function closeSheet() { S.sheet = null; renderSheet(); renderNewPin(); }

function renderSheet() {
  const rootEl = $('#sheet-root'); if (!rootEl) return;
  const s = S.sheet;
  const banner = $('#banner'); if (banner) banner.classList.toggle('hidden', !(s && s.type === 'new'));
  // Pose d'un RDV : on masque tout sauf la carte pour qu'elle reste visible au-dessus du panneau, même sur petit écran.
  const app = $('.app');
  const placing = isPlacing();
  if (app && app.classList.contains('placing') !== placing) {
    app.classList.toggle('placing', placing);
    if (S.map) setTimeout(() => {
      S.map.invalidateSize();
      if (placing && S.newPin) S.map.panTo([S.newPin.lat, S.newPin.lng], { animate: false });
    }, 0);
  }
  if (!s) { rootEl.innerHTML = ''; return; }
  let body = '', mask = true;
  if (s.type === 'invite') {
    body = `<h2>${s.first ? tr('invite_title_first') : tr('invite_title')}</h2>
      <p class="note">${tr('invite_note')}</p>
      <div class="linkbox">${esc(inviteUrl())}</div>
      <p class="note" style="margin:0">${tr('code_label')} <b style="color:var(--text);letter-spacing:0.05em">${esc(S.sid)}</b></p>
      <div class="row"><button class="btn" data-act="share">${tr('share')}</button><button class="btn ghost" data-act="copy">${tr('copy')}</button></div>
      ${canA2hs() ? `<button class="btn ghost" data-act="a2hs">${tr('a2hs_btn')}</button>` : ''}
      <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'a2hs') {
    body = a2hsSheetHtml();
  } else if (s.type === 'guide') {
    body = `<h2>${tr('guide_title')}</h2>
      ${guide().map(([title, text]) => `<div class="placebox"><b>${esc(title)}</b><p class="note" style="margin:6px 0 0;color:var(--text);opacity:0.85">${esc(text)}</p></div>`).join('')}
      <button class="btn" data-act="close">${tr('got_it')}</button>`;
  } else if (s.type === 'lang') {
    body = `<h2>${tr('lang_title')}</h2><div class="list">${LANGS.map(([code, flag, name]) => `<button class="li" data-act="lang" data-v="${code}" style="border:${code === LANG ? '2px solid var(--green)' : 'none'};color:inherit;width:100%;text-align:left;font-size:17px"><span style="font-size:24px">${flag}</span><span class="n">${name}</span></button>`).join('')}</div>
      <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'members') {
    const seenAt = (m) => m.lastSeen || m.posAt || 0;
    const rows = Object.entries(S.members)
      .sort((a, b) => (isOnline(b[0], b[1]) - isOnline(a[0], a[1])) || (seenAt(b[1]) - seenAt(a[1])))
      .map(([uid, m]) => {
        const isMe = uid === S.uid;
        const on = isOnline(uid, m);
        const status = m.status && m.statusAt > now() - RULES.statusTtlMin * MIN ? m.status : '';
        const pos = isMe ? (S.myPos ? tr('pos_sent') : (S.geoError || tr('pos_waiting'))) : (m.lat != null ? tr('pos_ago', { a: now() - m.posAt < MIN ? tr('lt1') : ago(m.posAt) }) : tr('never_pos'));
        const bat = (isMe ? batFields() : m).bat;
        const batTxt = bat != null ? `<span class="${bat <= LOW_BAT && !(isMe ? batFields() : m).chg ? 'lowbat' : ''}">${tr('bat_label', { p: bat })}${(isMe ? batFields() : m).chg ? ' · ' + tr('charging') : ''}</span>` : '';
        const pres = on ? tr('online_now') : (seenAt(m) ? tr('offline_seen', { a: now() - seenAt(m) < MIN ? tr('lt1') : ago(seenAt(m)) }) : tr('offline_short'));
        const can = !isMe && m.lat != null;
        const rm = !isMe && isAdmin() ? `<button class="rmbtn" data-act="rmmember" data-v="${uid}" aria-label="${tr('remove_member')} ${esc(m.pseudo)}">✕</button>` : '';
        return `<div class="li-wrap"><button class="li" ${can ? `data-act="focus" data-v="${uid}"` : 'disabled'} style="border:none;color:inherit;text-align:left;width:100%"><span class="d" style="background:${esc(m.color)}"></span>
          <span class="n" style="display:flex;flex-direction:column;gap:2px">${esc(isMe ? tr('me') : m.pseudo)}${status ? ' · ' + emo(status) + ' ' + esc(trStatus(status)) : ''}<span class="note" style="font-weight:400">${esc(pos)}${batTxt ? ' · ' + batTxt : ''}</span></span>
          <span class="v pres ${on ? 'on' : ''}">${esc(pres)}</span></button>${rm}</div>`;
      }).join('');
    body = `<h2>${tr('members_title')}</h2><div class="list">${rows}</div>
      <p class="note">${tr('never_pos_note')}</p>
      <button class="btn small ghost" data-act="newsession">${tr('change_session')}</button>
      ${isAdmin() ? `<button class="btn small ghost" style="color:var(--red);border-color:var(--red)" data-act="closesession">${tr('close_session')}</button>` : ''}
      <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'home') {
    const m = S.members[s.id];
    if (!m || !homeActive(m)) { S.sheet = null; rootEl.innerHTML = ''; return; }
    const isMine = s.id === S.uid;
    const replies = homeReplies(m).sort((a, b) => (a[1].r === 'with' ? -1 : 1));
    const mine = (replies.find(([uid]) => uid === S.uid) || [])[1];
    const rows = replies.map(([uid, r]) => `<div class="li"><span class="d" style="background:${esc(r.color)}"></span><span class="n">${esc(uid === S.uid ? tr('me') : r.pseudo)}</span><span class="v" style="color:${r.r === 'with' ? 'var(--green)' : 'var(--muted)'}">${r.r === 'with' ? tr('home_with') : tr('home_stay')}</span></div>`).join('');
    const a = now() - m.statusAt < MIN ? tr('lt1') : ago(m.statusAt);
    body = isMine
      ? `<div><h2>🏠 ${tr('home_me_title')}</h2><p class="note">${tr('home_me_note')}</p></div>
        <div class="list">${rows || `<p class="note">${tr('nobody_answered')}</p>`}</div>
        <button class="btn small ghost" data-act="status" data-v="${HOME}">${tr('home_cancel')}</button>
        <button class="btn small ghost" data-act="close">${tr('close')}</button>`
      : `<div><h2>🏠 ${tr('home_title_x', { n: esc(m.pseudo) })}</h2><p class="note">${tr('home_note', { a })}</p></div>
        <div class="row"><button class="btn ${mine && mine.r === 'with' ? 'green' : 'ghost'}" data-act="homereply" data-v="with">${tr('home_with')}</button><button class="btn ${mine && mine.r === 'stay' ? '' : 'ghost'}" data-act="homereply" data-v="stay">${tr('home_stay')}</button></div>
        <button class="btn small ghost" data-act="focus" data-v="${esc(s.id)}">${tr('see_map')}</button>
        <div class="list">${rows}</div>
        <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'closeconfirm') {
    body = `<h2>${tr('close_q')}</h2><p class="note">${tr('close_note')}</p>
      <button class="btn red" data-act="closeok">${tr('close_session')}</button><button class="btn small ghost" data-act="members">${tr('cancel')}</button>`;
  } else if (s.type === 'rmconfirm') {
    const m = S.members[s.id] || {};
    body = `<h2>${tr('rm_q', { n: esc(m.pseudo || '?') })}</h2><p class="note">${tr('rm_note')}</p>
      <button class="btn red" data-act="rmok">${tr('remove_member')}</button><button class="btn small ghost" data-act="members">${tr('cancel')}</button>`;
  } else if (s.type === 'places') {
    mask = false;
    const blocks = PLACES.map(([kind, label, letter]) => {
      const pl = (S.meta.places || {})[kind];
      const saved = pl && pl.lat != null;
      return `<div class="placebox compact"><div style="display:flex;align-items:center;gap:8px"><span class="pl-letter">${letter}</span><b style="flex:1">${label}</b>
          <span class="note" style="margin:0">${saved ? tr('saved_by', { n: esc(pl.by === S.uid ? tr('me_lc') : pl.byName), h: hhmm(pl.at) }) : tr('not_saved')}</span></div>
        <div class="row" style="margin-top:8px"><button class="btn small ${saved ? 'ghost' : ''}" data-act="saveplace" data-v="${kind}">${saved ? tr('replace_pin') : tr('save_pin')}</button>
        ${saved ? `<button class="btn small ghost" data-act="showplace" data-v="${kind}">${tr('see')}</button><a class="btn small ghost" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="${directions(pl)}" target="_blank" rel="noopener">${tr('walk_there')}</a><button class="btn small ghost" data-act="delplace" data-v="${kind}" aria-label="${tr('delete')}">✕</button>` : ''}</div></div>`;
    }).join('');
    body = `<h2>${tr('taxi_btn')}</h2><p class="note" style="margin:0">${tr('places_pin_note')}</p>
      ${blocks}<button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'rdvlist') {
    const rows = activeRdvs().map((r, i) => {
      const go = Object.values(r.responses || {}).filter((a) => a === 'go').length;
      return `<button class="li" data-act="rdv" data-id="${r.id}" style="border:none;color:inherit;width:100%;text-align:left"><span class="d" style="background:${rk(i).hex}"></span><span class="n">${when(r.at)} · ${esc(r.repere || tr('pin_n', { n: i + 1 }))}</span><span class="v"><span data-until="${r.at}">${until(r.at)}</span> · ${tr('coming_n', go)}</span></button>`;
    }).join('');
    body = `<h2>${tr('all_rdv')}</h2><div class="list">${rows || `<p class="note">${tr('no_rdv')}</p>`}</div>
      <button class="btn small ghost" data-act="newrdv">${tr('new_rdv_btn')}</button>
      <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'sos') {
    const a = sosActive();
    if (!a) { S.sheet = null; rootEl.innerHTML = ''; return; }
    const isMine = a.by === S.uid;
    const mine = ((a.replies || {})[S.uid] || {}).r;
    const rows = Object.entries(a.replies || {}).sort((x, y) => (x[1].r === 'come' ? -1 : 1)).map(([uid, r]) =>
      `<div class="li"><span class="d" style="background:${esc(r.color)}"></span><span class="n">${esc(uid === S.uid ? tr('me') : r.pseudo)}</span><span class="v" style="color:${r.r === 'come' ? 'var(--green)' : 'var(--muted)'}">${r.r === 'come' ? tr('im_coming') : tr('cant_come_short')}</span></div>`).join('');
    body = isMine
      ? `<div><h2 style="color:var(--red)">${tr('sos_sent_title')}</h2><p class="note">${tr('sos_sent_note', { a: now() - a.at < MIN ? tr('lt1') : ago(a.at) })}</p></div>
        <div class="list">${rows || `<p class="note">${tr('waiting_replies')}</p>`}</div>
        <button class="btn green" data-act="sosend">${tr('im_ok')}</button>
        <button class="btn small ghost" data-act="close">${tr('close')}</button>`
      : `<div><h2 style="color:var(--red)">${tr('sos_from', { n: esc(a.byName) })}</h2><p class="note">${tr('sos_from_note', { a: now() - a.at < MIN ? tr('lt1') : ago(a.at) })}</p></div>
        <div class="row"><button class="btn ${mine === 'come' ? 'green' : 'ghost'}" data-act="sosreply" data-v="come">${tr('im_coming')}</button><button class="btn ${mine === 'cant' ? '' : 'ghost'}" data-act="sosreply" data-v="cant">${tr('cant_come')}</button></div>
        <button class="btn small ghost" data-act="showsos">${tr('see_map')}</button>
        <div class="list">${rows}</div>
        <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'help') {
    body = `<h2>${tr('sos_q')}</h2><p class="note">${tr('sos_q_note')}</p>
      <button class="btn red" data-act="helpok">${tr('send_sos')}</button><button class="btn small ghost" data-act="close">${tr('cancel')}</button>`;
  } else if (s.type === 'new') {
    mask = false;
    const t = newRdvTime();
    body = `<h2>${tr('new_rdv_title')}</h2>
      <p class="note" style="margin:0">${tr('new_rdv_note')}</p>
      <div class="chips">${RULES.rdvDelays.map((m) => `<button class="chip ${!S.exactAt && S.delay === m ? 'on' : ''}" data-act="delay" data-v="${m}">${m === 60 ? '1 h' : m + ' min'}</button>`).join('')}</div>
      <div class="field inline"><label for="rdv-time">${tr('rdv_exact')}</label><input id="rdv-time" type="time" step="300" value="${esc(S.exactAt || '')}"></div>
      <p class="note">${tr('rdv_at_pre')}<b style="color:var(--text)" id="new-time">${when(t)}</b>${tr('rdv_at_post')}</p>
      <div class="field"><label for="repere">${tr('landmark')}</label><input id="repere" maxlength="60" placeholder="${tr('landmark_ph')}" value="${esc(S.newRepere || '')}"></div>
      <div class="row"><button class="btn small ghost" data-act="close">${tr('cancel')}</button><button class="btn small" data-act="saverdv">${tr('confirm_rdv')}</button></div>`;
  } else if (s.type === 'rdv') {
    const list = activeRdvs();
    const i = list.findIndex((r) => r.id === s.id);
    const r = list[i];
    if (!r) { S.sheet = null; rootEl.innerHTML = ''; return; }
    const mine = (r.responses || {})[S.uid];
    const rows = Object.entries(r.responses || {}).map(([uid, a]) => {
      const m = S.members[uid] || {};
      const lab = (ANSWERS.find((x) => x[0] === a) || [])[1] || '';
      return `<div class="li"><span class="d" style="background:${esc(m.color)}"></span><span class="n">${esc(uid === S.uid ? tr('me') : m.pseudo || '?')}</span><span class="v">${lab}</span></div>`;
    }).join('');
    body = `<div><span style="font-size:12px;font-weight:700;color:${rk(i).css};text-transform:uppercase">${rk(i).lab}</span>
      <h2>${tr('rdv_at_title', { h: when(r.at) })} · <span data-until="${r.at}">${until(r.at)}</span></h2>
      <p class="note">${esc(r.repere || tr('no_landmark'))} · ${esc(tr('proposed_by', { n: r.by === S.uid ? tr('me_lc') : r.byName }))}</p></div>
      <div class="chips three">${ANSWERS.map(([k, l, c]) => `<button class="chip ${c} ${mine === k ? 'on' : ''}" data-act="answer" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="list">${rows || `<p class="note">${tr('nobody_answered')}</p>`}</div>
      <div class="row"><button class="btn small ghost" data-act="showrdv">${tr('see_map')}</button>${r.by === S.uid ? `<button class="btn small red" data-act="delrdv">${tr('delete')}</button>` : ''}</div>
      <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
  } else if (s.type === 'tournee') {
    const v = tourneeView();
    if (!v) {
      body = `<h2>${tr('tour_title')}</h2><p class="note">${tr('no_tour')}</p>
        <button class="btn" data-act="opentournee">${tr('open_tour')}</button><button class="btn small ghost" data-act="close">${tr('close')}</button>`;
    } else {
      const t = v.t;
      const items = Object.entries(t.items || {}).filter(([, it]) => it && it.boisson);
      const mine = ((t.items || {})[S.uid] || {}).boisson || null;
      const isMine = t.by === S.uid;
      const meet = meetInfo(t);
      const counts = {};
      items.forEach(([, it]) => { counts[it.boisson] = (counts[it.boisson] || 0) + 1; });
      const recap = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([d, n]) => `${n} ${trDrink(d)}`).join(' · ');
      const list = `${recap ? `<p class="note" style="margin:0;color:var(--text)"><b>${tr('to_order')}</b> ${esc(recap)}</p>` : ''}<div class="list">${items.map(([uid, it]) => `<div class="li"><span class="d" style="background:${esc(it.color)}"></span><span class="n">${esc(uid === S.uid ? tr('me') : it.pseudo)}</span><span>${esc(trDrink(it.boisson))}</span></div>`).join('') || `<p class="note">${tr('nobody_ordered')}</p>`}</div>`;
      const rdvs = activeRdvs();
      const chooser = isMine && v.phase === 'open'
        ? `<div class="chips three">${rdvs.map((r, i) => `<button class="chip ${t.meet && t.meet.kind === 'rdv' && t.meet.id === r.id ? 'on' : ''}" style="border-color:${rk(i).hex}" data-act="meet" data-v="${r.id}">${tr('meet_rdv_chip', { h: hhmm(r.at) })}</button>`).join('')}<button class="chip ${meet.kind === 'pos' ? 'on' : ''}" data-act="meet" data-v="pos">${tr('meet_me')}</button></div>`
        : '';
      const meetBlock = `<div><p class="note" style="margin:0 0 8px;font-weight:600;color:var(--text)">${tr('meet_title')}</p>${chooser}
        <button class="li" data-act="showmeet" style="border:none;color:inherit;width:100%;text-align:left;margin-top:${chooser ? 8 : 0}px"><span class="d" style="background:${meet.color}"></span><span class="n">${esc(meet.text)}</span><span class="v">${tr('see')}</span></button></div>`;
      if (v.phase === 'open') {
        const left = Math.max(0, Math.ceil((t.openedAt + RULES.tourneeTtlMin * MIN - now()) / MIN));
        body = `<div><h2>${esc(isMine ? tr('tour_of_me') : tr('tour_of', { n: t.byName }))}</h2><p class="note">${tr('tour_open_note', { m: left })}</p></div>
          ${list}${meetBlock}
          ${drinkPicker(mine)}
          ${isMine ? `<button class="btn green" data-act="ordered">${tr('ordered_btn')}</button><button class="btn small ghost" data-act="canceltournee">${tr('cancel_tour')}</button>` : ''}
          <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
      } else {
        body = `<div><h2>${esc(isMine ? tr('coming_title_me') : tr('coming_title', { n: t.byName }))}</h2><p class="note">${tr('ordered_at', { h: hhmm(t.closedAt) })}</p></div>
          ${list}${meetBlock}
          <button class="btn small ghost" data-act="close">${tr('close')}</button>`;
      }
    }
  }
  const keep = $('#repere') ? $('#repere').value : null;
  rootEl.innerHTML = `${mask ? '<div class="sheet-back" data-act="close"></div>' : ''}<div class="sheet ${mask ? '' : 'nomask'}" role="dialog">${body}</div>`;
  if (isPlacing()) {
    const sh = $('.sheet'), app = $('.app');
    if (sh && app) { app.style.setProperty('--sheet-h', sh.offsetHeight + 'px'); setTimeout(() => S.map && S.map.invalidateSize(), 0); }
  }
  if (keep !== null && $('#repere')) $('#repere').value = keep;
  if (isPlacing()) renderNewPin();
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
  el.innerHTML = `${opt.color ? `<span class="d" style="background:${esc(opt.color)}"></span>` : ''}<span class="t">${esc(text)}</span>${opt.btn ? `<button>${esc(opt.btn)}</button>` : ''}<button aria-label="${tr('close')}">OK</button>`;
  const btns = el.querySelectorAll('button');
  if (opt.btn) btns[0].addEventListener('click', () => { el.remove(); opt.onBtn && opt.onBtn(); });
  btns[btns.length - 1].addEventListener('click', () => el.remove());
  box.prepend(el);
  while (box.children.length > 3) box.lastChild.remove();
  if (!opt.sticky) setTimeout(() => el.remove(), opt.color || opt.urgent ? 6000 : 3000);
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
