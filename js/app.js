/* ============ État & stockage (tout reste dans le téléphone : localStorage) ============ */
const KEY = 'coach-salle-v1';
const DEFAULT = {
  profile: { goal: 'muscle', level: 1, days: [0, 2, 4], duration: 60, focus: [] },
  equip: Object.fromEntries(EQUIPMENT.map(e => [e.id, true])),
  program: null,
  history: [],
  last: {},
  live: null,
  settings: { vibrate: true, ntfy: { on: false, topic: '' }, iv: { work: 30, rest: 30, rounds: 8 } },
};
let S;
try { S = Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || '{}')); }
catch (e) { S = structuredClone(DEFAULT); }
S.settings = Object.assign(structuredClone(DEFAULT.settings), S.settings);
function store() { localStorage.setItem(KEY, JSON.stringify(S)); }

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const DAYS_L = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const GOALS = {
  muscle: 'Prise de muscle', force: 'Force', perte: 'Perte de poids / sèche', forme: 'Remise en forme', endurance: 'Endurance / cardio',
};
const LEVELS = { 1: 'Débutant', 2: 'Intermédiaire', 3: 'Avancé' };
const FOCUS = { pecs: 'Pecs', dos: 'Dos', epaules: 'Épaules', bras: 'Bras', jambes: 'Jambes', fessiers: 'Fessiers', abdos: 'Abdos', cardio: 'Cardio' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const todayIdx = () => (new Date().getDay() + 6) % 7; // 0 = lundi
const isoDate = d => { const z = new Date(d); z.setMinutes(z.getMinutes() - z.getTimezoneOffset()); return z.toISOString().slice(0, 10); };
const mondayOf = d => { const z = new Date(d); z.setHours(0, 0, 0, 0); z.setDate(z.getDate() - ((z.getDay() + 6) % 7)); return z; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.id); toast.id = setTimeout(() => t.hidden = true, 2200); }
const available = ex => ex.eq.every(id => S.equip[id]);

/* ============ Générateur de programme ============ */
const TEMPLATES = {
  fullA: { n: 'Full body A', slots: ['squat', 'push_h', 'pull_v', 'hinge', 'push_v', 'pull_h', 'core', 'biceps', 'triceps', 'core'] },
  fullB: { n: 'Full body B', slots: ['hinge', 'pull_h', 'push_h', 'lunge', 'side_delt', 'pull_v', 'core', 'triceps', 'biceps', 'lower_back'] },
  fullC: { n: 'Full body C', slots: ['squat', 'pull_v', 'push_h', 'glute_iso', 'rear_delt', 'quad_iso', 'core', 'ham_iso', 'push_iso'] },
  upper: { n: 'Haut du corps', slots: ['push_h', 'pull_v', 'push_v', 'pull_h', 'push_iso', 'side_delt', 'biceps', 'triceps', 'rear_delt'] },
  lower: { n: 'Bas du corps + abdos', slots: ['squat', 'hinge', 'lunge', 'glute_iso', 'quad_iso', 'ham_iso', 'core', 'calves', 'lower_back', 'core'] },
  push: { n: 'Push – pecs, épaules, triceps', slots: ['push_h', 'push_v', 'push_h', 'push_iso', 'side_delt', 'triceps', 'triceps', 'core'] },
  pull: { n: 'Pull – dos, biceps', slots: ['pull_v', 'pull_h', 'pull_v', 'rear_delt', 'biceps', 'lower_back', 'biceps', 'core'] },
  legs: { n: 'Jambes + abdos', slots: ['squat', 'hinge', 'lunge', 'quad_iso', 'ham_iso', 'glute_iso', 'core', 'calves', 'core'] },
};
function splitFor(n, level) {
  n = Math.max(1, Math.min(6, n));
  if (n === 1) return ['fullA'];
  if (n === 2) return ['fullA', 'fullB'];
  if (n === 3) return level === 1 ? ['fullA', 'fullB', 'fullC'] : ['push', 'pull', 'legs'];
  if (n === 4) return ['upper', 'lower', 'upper', 'lower'];
  if (n === 5) return ['push', 'pull', 'legs', 'upper', 'lower'];
  return ['push', 'pull', 'legs', 'push', 'pull', 'legs'];
}
const FOCUS_SLOT = { pecs: 'push_iso', dos: 'pull_h', epaules: 'side_delt', bras: 'biceps', jambes: 'squat', fessiers: 'glute_iso', abdos: 'core' };
const FOCUS_FITS = { // dans quels types de séances on ajoute l'exercice "focus"
  pecs: ['fullA', 'fullB', 'fullC', 'upper', 'push'], dos: ['fullA', 'fullB', 'fullC', 'upper', 'pull'], epaules: ['fullA', 'fullB', 'fullC', 'upper', 'push'],
  bras: ['fullA', 'fullB', 'fullC', 'upper', 'pull', 'push'], jambes: ['fullA', 'fullB', 'fullC', 'lower', 'legs'], fessiers: ['fullA', 'fullB', 'fullC', 'lower', 'legs'], abdos: Object.keys(TEMPLATES),
};

function candidates(pat, level, exclude = []) {
  let c = EXERCISES.filter(e => e.pat === pat && available(e) && !exclude.includes(e.id));
  const easy = c.filter(e => e.lvl <= level);
  return easy.length ? easy : c;
}

function params(ex, idx, p) {
  const lvl = p.level, goal = p.goal;
  if (ex.stretch) return { sets: 1, time: 30, rest: 10, stretch: true };
  if (ex.type === 'time') {
    const t = [30, 40, 60][lvl - 1] + (goal === 'endurance' ? 15 : 0);
    return { sets: 3, time: t, rest: 45 };
  }
  if (ex.pat === 'core' || ex.pat === 'calves' || ex.pat === 'lower_back')
    return { sets: 3, reps: ex.sides ? '10 / côté' : '12-15', rest: 45 };
  const big = ex.compound && idx < 2;
  switch (goal) {
    case 'force':
      if (big) return lvl === 1 ? { sets: 4, reps: '6', rest: 150 } : { sets: 5, reps: '5', rest: 180 };
      return ex.compound ? { sets: 4, reps: '6-8', rest: 150 } : { sets: 3, reps: '8-10', rest: 90 };
    case 'perte': return { sets: 3, reps: '12-15', rest: 45 };
    case 'forme': return { sets: lvl === 1 ? 2 : 3, reps: '12', rest: 60 };
    case 'endurance': return { sets: 3, reps: '15-20', rest: 40 };
    default: // muscle
      if (big) return { sets: lvl === 1 ? 3 : 4, reps: '8-10', rest: 120 };
      return { sets: 3, reps: '10-12', rest: ex.compound ? 90 : 75 };
  }
}

let PREV = new Set();   // exercices du programme précédent : on essaie de ne pas les reprendre
function preferFresh(list) { const f = list.filter(e => !PREV.has(e.id)); return f.length ? f : list; }
function pickCardio(exclude = []) {
  const c = EXERCISES.filter(e => e.type === 'cardio' && available(e) && !exclude.includes(e.id));
  return c.length ? shuffle(preferFresh(c))[0] : null;
}
function pickHiit() {
  const c = EXERCISES.filter(e => e.pat === 'hiit' && available(e));
  return c.length ? shuffle(preferFresh(c))[0] : null;
}
// Étirements ciblés sur les muscles travaillés
const STRETCH_FOR = {
  pecs: ['et_pecs'], epaules: ['et_pecs', 'et_triceps'], biceps: ['et_pecs'], triceps: ['et_triceps'], dos: ['et_enfant'], lombaires: ['et_enfant', 'et_fessiers'],
  quadri: ['et_quadri', 'et_hanches'], ischios: ['et_ischios'], fessiers: ['et_fessiers', 'et_papillon'], mollets: ['et_ischios'], abdos: ['et_enfant', 'et_hanches'],
};
function stretchBlock(items, p) {
  const want = [];
  const gs = items.filter(i => i.kind === 'main').map(i => EX[i.id].g);
  gs.forEach(g => (STRETCH_FOR[g] || []).forEach(id => { if (!want.includes(id)) want.push(id); }));
  const max = p.duration >= 75 ? 5 : p.duration >= 45 ? 4 : 3;
  const avail = id => EX[id] && available(EX[id]);
  let pick = want.filter(avail).slice(0, max);
  if (pick.length < Math.min(3, max)) shuffle(EXERCISES.filter(e => e.stretch && available(e) && !pick.includes(e.id))).slice(0, Math.min(3, max) - pick.length).forEach(e => pick.push(e.id));
  return pick.map(id => Object.assign({ id, kind: 'main' }, params(EX[id], 0, p)));
}

function buildSession(key, p, usedWeek) {
  const t = TEMPLATES[key];
  const n = { 30: 4, 45: 5, 60: 6, 75: 7, 90: 8 }[p.duration] || 6;
  let slots = t.slots.slice();
  p.focus.forEach(f => { if (FOCUS_SLOT[f] && FOCUS_FITS[f].includes(key)) slots.splice(Math.min(2, slots.length), 0, FOCUS_SLOT[f]); });
  if (p.focus.includes('bras') && FOCUS_FITS.bras.includes(key)) slots.splice(3, 0, 'triceps');
  const items = [];
  const used = [];
  for (const slot of slots) {
    if (items.filter(i => i.kind === 'main').length >= n) break;
    let c = candidates(slot, p.level, used);
    if (!c.length) continue;
    const fresh = c.filter(e => !usedWeek.has(e.id) && !PREV.has(e.id));
    const semi = c.filter(e => !usedWeek.has(e.id));
    const ex = shuffle(fresh.length ? fresh : semi.length ? semi : c)[0];
    used.push(ex.id); usedWeek.add(ex.id);
    items.push(Object.assign({ id: ex.id, kind: 'main' }, params(ex, items.length, p)));
  }
  // compléter si du matériel manque
  if (items.length < n) {
    const extra = shuffle(EXERCISES.filter(e => available(e) && !used.includes(e.id) && !['cardio', 'hiit', 'stretch'].includes(e.pat)));
    for (const ex of extra) { if (items.length >= n) break; used.push(ex.id); items.push(Object.assign({ id: ex.id, kind: 'main' }, params(ex, items.length, p))); }
  }
  // échauffement
  const wu = pickCardio();
  if (wu) items.unshift({ id: wu.id, kind: 'warmup', min: p.duration <= 30 ? 5 : 8, note: 'Intensité modérée, puis 1 série légère du 1er exercice' });
  // fin de séance
  if (p.goal === 'perte' || p.focus.includes('cardio')) {
    const h = pickHiit();
    if (h) items.push({ id: h.id, kind: 'hiit', work: 30, rest: 30, rounds: p.level === 1 ? 6 : 8 });
    if (p.duration >= 60) { const c = pickCardio(wu ? [wu.id] : []); if (c) items.push({ id: c.id, kind: 'cardio', min: 12, note: 'Rythme régulier, essoufflé mais capable de parler' }); }
  } else if (p.goal === 'endurance') {
    const c = pickCardio(wu ? [wu.id] : []); if (c) items.push({ id: c.id, kind: 'cardio', min: p.duration >= 60 ? 20 : 12, note: 'Rythme régulier' });
  }
  // retour au calme
  items.push(...stretchBlock(items, p));
  return { key, name: t.n, items };
}

function generateProgram() {
  const p = S.profile;
  const days = p.days.slice().sort((a, b) => a - b).slice(0, 6);
  if (!days.length) { toast('Choisis au moins un jour'); return false; }
  const split = splitFor(days.length, p.level);
  PREV = new Set(S.program ? S.program.sessions.flatMap(se => se.items.map(i => i.id)) : []);
  const usedWeek = new Set();
  const sessions = split.map(k => buildSession(k, p, usedWeek));
  // noms A/B quand une séance revient deux fois
  const count = {};
  sessions.forEach(s => { count[s.name] = (count[s.name] || 0) + 1; });
  const seen = {};
  sessions.forEach(s => { if (count[s.name] > 1) { seen[s.name] = (seen[s.name] || 0) + 1; s.name += ' ' + 'AB'[seen[s.name] - 1]; } });
  const schedule = {};
  days.forEach((d, i) => schedule[d] = i);
  S.program = { created: Date.now(), sessions, schedule, profile: structuredClone(p) };
  store();
  return true;
}

function swapExercise(si, ii) {
  const s = S.program.sessions[si], it = s.items[ii], ex = EX[it.id];
  const used = s.items.map(i => i.id);
  let c;
  if (it.kind === 'main') c = candidates(ex.pat, S.profile.level + 1, used);
  else c = EXERCISES.filter(e => e.pat === ex.pat && available(e) && !used.includes(e.id));
  if (!c.length) c = EXERCISES.filter(e => e.g === ex.g && available(e) && !used.includes(e.id) && e.pat !== 'cardio' && e.pat !== 'hiit');
  if (!c.length) { toast('Pas d\'autre exercice disponible'); return; }
  const nx = shuffle(c)[0];
  if (it.kind === 'main') { delete it.reps; delete it.time; Object.assign(it, { id: nx.id }, params(nx, ii, S.profile)); }
  else it.id = nx.id;
  store();
  toast('Remplacé par : ' + nx.n);
}

/* ============ Affichage commun ============ */
function prescription(it) {
  if (it.kind === 'warmup' || it.kind === 'cardio') return `${it.min} min`;
  if (it.kind === 'hiit') return `${it.rounds} × ${it.work}s / ${it.rest}s`;
  const ex = EX[it.id];
  const what = it.time ? `${it.time} s` : `${it.reps} reps`;
  return `${it.sets} × ${what}${ex.sides && it.time ? ' / côté' : ''} · repos ${it.rest < 120 ? it.rest + ' s' : (it.rest / 60).toFixed(it.rest % 60 ? 1 : 0).replace('.', ',') + ' min'}`;
}
const KIND_LABEL = { warmup: 'Échauffement', main: '', hiit: 'Finisher HIIT', cardio: 'Cardio' };
const kindLabel = it => (it.stretch || EX[it.id].stretch) ? 'Étirement' : (KIND_LABEL[it.kind] || '');

function exRow(it, n, extra = '') {
  const ex = EX[it.id];
  const last = S.last[it.id];
  return `<button class="ex" data-ex="${it.id}">
    <div class="thumb" data-fig="${it.id}"></div>
    <div class="grow"><h3>${n ? n + '. ' : ''}${esc(ex.n)}</h3>
      <div class="meta">${prescription(it)}</div>
      <div class="small muted">${kindLabel(it) ? '<span class="tag acc">' + kindLabel(it) + '</span>' : ''}${esc(ex.m)}${last && last.kg ? ' · dernière fois ' + last.kg + ' kg × ' + last.reps : ''}</div>
    </div>${extra}</button>`;
}
function mountThumbs(root, animate = false) {
  $$('[data-fig]', root).forEach(d => Figure.render(d, EX[d.dataset.fig], { static: !animate }));
}

function exerciseSheet(id, opts = {}) {
  const ex = EX[id];
  const eq = ex.eq.map(e => EQUIPMENT.find(q => q.id === e)).map(e => `<span class="tag">${e.i} ${esc(e.n)}</span>`).join(' ');
  const last = S.last[id];
  openModal(`
    <div class="row between"><h2 style="margin:0">${esc(ex.n)}</h2><button class="icon-btn" data-close>✕</button></div>
    <p class="muted small" style="margin:6px 0 10px">${esc(ex.m)}</p>
    <div id="bigfig"></div>
    <div style="margin-top:10px">${eq}</div>
    <h3 style="margin-top:14px">Comment faire</h3>
    <ol class="cues">${ex.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ol>
    ${last && last.kg ? `<p class="small">📈 Dernière fois : <b>${last.kg} kg × ${last.reps}</b> (${new Date(last.date).toLocaleDateString('fr-FR')})</p>` : ''}
    ${ex.type !== 'cardio' && ex.type !== 'time' ? '<p class="small muted">Progression : quand tu atteins le haut de la fourchette de répétitions sur toutes les séries, augmente la charge de 2,5 à 5 kg.</p>' : ''}
    ${opts.swap ? '<button class="btn block" id="swapBtn" style="margin-top:8px">🔄 Remplacer cet exercice</button>' : ''}
  `);
  Figure.render($('#bigfig'), ex);
  if (opts.swap) $('#swapBtn').onclick = () => { opts.swap(); closeModal(); };
}

function openModal(html) { $('#sheet').innerHTML = html; $('#modal').hidden = false; $$('[data-close]', $('#sheet')).forEach(b => b.onclick = closeModal); }
function closeModal() { $('#modal').hidden = true; $('#sheet').innerHTML = ''; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* ============ Navigation ============ */
let tab = 'planning', tabArg = null;
function go(t, arg = null) {
  tab = t; tabArg = arg;
  $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  const hb = $('#hdrBtn'); hb.hidden = true; hb.onclick = null;
  const v = $('#view'); v.innerHTML = ''; window.scrollTo(0, 0);
  if (t !== 'seance' || !S.live) { if (!(t === 'chrono')) Wake.off(); }
  ({ planning: viewPlanning, seance: viewSeance, exos: viewExos, chrono: viewChrono, profil: viewProfil })[t](v, arg);
}
$$('.tabs button').forEach(b => b.onclick = () => go(b.dataset.tab));

/* ============ Planning ============ */
function doneOn(dateStr) { return S.history.find(h => (h.localDate || h.date.slice(0, 10)) === dateStr); }

function viewPlanning(v) {
  $('#title').textContent = 'Planning';
  if (!S.program) return noProgram(v);
  const mon = mondayOf(new Date());
  const ti = todayIdx();
  const p = S.program.profile;
  let html = `<div class="card"><div class="row between"><div><b>${GOALS[p.goal]}</b> · ${LEVELS[p.level]}<div class="small muted">${p.days.length} séance(s) / semaine · ~${p.duration} min</div></div>
    <button class="btn sm" id="regen">🔄 Nouveau</button></div></div>
    <div class="section-title">Cette semaine</div><div class="week">`;
  for (let d = 0; d < 7; d++) {
    const date = new Date(mon); date.setDate(mon.getDate() + d);
    const si = S.program.schedule[d];
    const s = si != null ? S.program.sessions[si] : null;
    const done = doneOn(isoDate(date));
    html += `<button class="day ${s ? '' : 'rest'} ${d === ti ? 'today' : ''}" ${s ? `data-s="${si}"` : ''}>
      <div class="d"><small>${DAYS[d]}</small><b>${date.getDate()}</b></div>
      <div class="grow">${s ? `<b>${esc(s.name)}</b><div class="small muted">${s.items.filter(i => i.kind === 'main' && !i.stretch).length} exercices${s.items.some(i => i.kind !== 'main') ? ' + cardio' : ''} + étirements</div>` : '<span class="muted">Repos 😴</span>'}</div>
      ${done ? '<span class="done">✓</span>' : s ? '<span class="muted">›</span>' : ''}</button>`;
  }
  html += `</div><div class="section-title">Historique récent</div>`;
  const recent = S.history.slice(-5).reverse();
  html += recent.length ? recent.map(h => `<div class="card small row between"><span><b>${esc(h.name)}</b><br><span class="muted">${new Date(h.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}</span></span><span class="muted">${h.minutes ? h.minutes + ' min' : ''}</span></div>`).join('') : '<p class="muted small">Aucune séance terminée pour l\'instant.</p>';
  v.innerHTML = html;
  $$('[data-s]', v).forEach(b => b.onclick = () => go('seance', +b.dataset.s));
  $('#regen').onclick = () => { if (confirm('Générer un nouveau programme avec d\'autres exercices ?')) { generateProgram(); go('planning'); toast('Nouveau programme prêt 💪'); } };
}

function noProgram(v) {
  v.innerHTML = `<div class="empty"><div style="font-size:3rem">🏋️</div><h2>Pas encore de programme</h2>
    <p>Renseigne ton objectif, ton niveau et tes jours d'entraînement : le programme est généré avec le matériel de ta salle.</p>
    <button class="btn primary" id="toProfil">Créer mon programme</button></div>`;
  $('#toProfil').onclick = () => go('profil');
}

/* ============ Séance (détail + mode live) ============ */
function nextSessionIndex() {
  const ti = todayIdx();
  for (let k = 0; k < 7; k++) { const d = (ti + k) % 7; if (S.program.schedule[d] != null) return { si: S.program.schedule[d], day: d }; }
  return { si: 0, day: null };
}

function viewSeance(v, si) {
  if (S.live) return viewLive(v);
  $('#title').textContent = 'Séance';
  if (!S.program) return noProgram(v);
  let dayLbl = '';
  if (si == null) { const n = nextSessionIndex(); si = n.si; dayLbl = n.day === todayIdx() ? "Aujourd'hui" : n.day != null ? 'Prochaine : ' + DAYS_L[n.day] : ''; }
  else { const d = Object.keys(S.program.schedule).find(k => S.program.schedule[k] === si); if (d != null) dayLbl = DAYS_L[d]; }
  const s = S.program.sessions[si];
  let n = 0;
  v.innerHTML = `
    <div class="small muted">${dayLbl}</div><h2 style="margin-top:2px">${esc(s.name)}</h2>
    <div class="chips" style="margin-bottom:12px">${S.program.sessions.map((x, i) => `<button class="chip ${i === si ? 'on' : ''}" data-si="${i}">${esc(x.name.replace(/ –.*/, ''))}</button>`).join('')}</div>
    <button class="btn primary block" id="startBtn" style="margin-bottom:14px">▶ Démarrer la séance</button>
    <div id="list">${s.items.map((it, ii) => exRow(it, it.kind === 'main' ? ++n : 0, `<span class="icon-btn" data-swap="${ii}" title="Remplacer">🔄</span>`)).join('')}</div>
    <p class="small muted">Touche un exercice pour voir le schéma animé et les consignes. 🔄 = remplacer par un autre exercice équivalent.</p>`;
  mountThumbs(v);
  $$('[data-si]', v).forEach(b => b.onclick = () => go('seance', +b.dataset.si));
  $$('.ex', v).forEach((b, ii) => b.onclick = e => {
    if (e.target.dataset.swap != null) { swapExercise(si, +e.target.dataset.swap); go('seance', si); return; }
    exerciseSheet(b.dataset.ex, { swap: () => { swapExercise(si, ii); go('seance', si); } });
  });
  $('#startBtn').onclick = () => startLive(si);
}

function startLive(si) {
  const s = S.program.sessions[si];
  S.live = { si, name: s.name, items: structuredClone(s.items), i: 0, set: 0, log: {}, start: Date.now() };
  store(); Wake.on(); go('seance');
}

let liveFig = null, overlay = null;
function viewLive(v) {
  const L = S.live;
  $('#title').textContent = L.name;
  Wake.on();
  const it = L.items[L.i], ex = EX[it.id];
  const total = L.items.length;
  const hb = $('#hdrBtn'); hb.hidden = false; hb.textContent = 'Terminer'; hb.onclick = finishLive;
  const log = L.log[L.i] || (L.log[L.i] = []);
  const sets = it.kind === 'main' ? it.sets : 1;
  const last = S.last[it.id] || {};
  const prevSet = log[log.length - 1] || {};
  const kg = prevSet.kg ?? last.kg ?? '';
  const reps = prevSet.reps ?? (last.reps || parseInt(it.reps) || '');
  const isReps = it.kind === 'main' && !it.time;
  const finished = log.length >= sets;
  let action = '';
  if (finished) action = `<p class="small" style="text-align:center;color:var(--ok)">✓ Exercice terminé</p>${L.i < total - 1 ? '<button class="btn primary block" id="nextEx">Exercice suivant ›</button>' : '<button class="btn ok block" id="endBtn">🏁 Terminer la séance</button>'}`;
  else if (isReps) action = `<div class="inputs">
      <div><label>Charge (kg)</label><div class="stepper"><button data-st="kg,-2.5">−</button><input id="kg" inputmode="decimal" value="${kg}"><button data-st="kg,2.5">+</button></div></div>
      <div><label>Répétitions</label><div class="stepper"><button data-st="reps,-1">−</button><input id="reps" inputmode="numeric" value="${reps}"><button data-st="reps,1">+</button></div></div>
    </div><button class="btn ok block" id="setDone" style="margin-top:12px">✓ Série ${log.length + 1} faite</button>`;
  else if (it.kind === 'main') action = `<button class="btn primary block" id="holdBtn">▶ Lancer ${it.time} s${ex.sides ? ' (1er côté)' : ''}</button><button class="btn ghost block" id="setDone" style="margin-top:8px">✓ Série faite sans minuteur</button>`;
  else if (it.kind === 'hiit') action = `<button class="btn primary block" id="hiitBtn">▶ Lancer ${it.rounds} × ${it.work}s / ${it.rest}s</button><button class="btn ghost block" id="setDone" style="margin-top:8px">✓ Fait</button>`;
  else action = `<button class="btn primary block" id="cardioBtn">▶ Minuteur ${it.min} min</button><button class="btn ghost block" id="setDone" style="margin-top:8px">✓ Fait</button>`;

  v.innerHTML = `<div class="live">
    <div class="progress"><div style="width:${(L.i / total) * 100}%"></div></div>
    <div class="row between small muted"><span>Exercice ${L.i + 1} / ${total}</span><span>${kindLabel(it)}</span></div>
    <h2 style="margin:4px 0 2px">${esc(ex.n)}</h2>
    <div class="meta" style="color:var(--acc2);font-weight:600">${prescription(it)}</div>
    ${it.note ? `<div class="small muted">${esc(it.note)}</div>` : ''}
    <div id="liveFig" style="margin:10px 0"></div>
    ${sets > 1 ? `<div class="setdots">${Array.from({ length: sets }, (_, k) => `<i class="${k < log.length ? 'on' : k === log.length ? 'cur' : ''}"></i>`).join('')}</div>` : ''}
    ${log.length && isReps ? `<p class="small muted" style="text-align:center;margin:0 0 6px">${log.map(l => `${l.kg || 0} kg × ${l.reps}`).join(' · ')}</p>` : ''}
    <div class="card">${action}</div>
    <details class="card"><summary>Consignes</summary><ol class="cues">${ex.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ol></details>
    <div class="row"><button class="btn ghost grow" id="prevEx" ${L.i === 0 ? 'disabled' : ''}>‹ Précédent</button><button class="btn ghost grow" id="skipEx" ${L.i >= total - 1 ? 'disabled' : ''}>Passer ›</button></div>
  </div>`;
  liveFig = Figure.render($('#liveFig'), ex);

  $$('[data-st]', v).forEach(b => b.onclick = () => { const [f, d] = b.dataset.st.split(','); const inp = $('#' + f); inp.value = Math.max(0, (parseFloat(String(inp.value).replace(',', '.')) || 0) + +d); });
  const move = d => { L.i = Math.max(0, Math.min(total - 1, L.i + d)); store(); go('seance'); };
  $('#prevEx').onclick = () => move(-1);
  $('#skipEx').onclick = () => move(1);
  if ($('#nextEx')) $('#nextEx').onclick = () => move(1);
  if ($('#endBtn')) $('#endBtn').onclick = finishLive;

  // Repos qui suivra cette série (inclus dans la piste audio "écran verrouillé")
  const restAfter = () => {
    if (log.length + 1 >= sets && !L.items[L.i + 1]) return 0;
    return it.kind === 'main' ? it.rest : 30;
  };
  const withRest = phases => { const r = restAfter(); if (r) phases.push({ dur: r, go: true }); return phases; };

  const logSet = (entry, restAudio = true) => {
    log.push(entry); store();
    const more = log.length < sets;
    const nextIt = more ? it : L.items[L.i + 1];
    if (!nextIt) return go('seance');
    const rest = it.kind === 'main' ? it.rest : 30;
    if (!more) { L.i++; store(); }
    const nextTxt = more ? `Série ${log.length + 1} / ${sets} : ${ex.n}` : `Ensuite : ${EX[nextIt.id].n}`;
    restOverlay(rest, nextTxt, () => go('seance'), restAudio);
  };
  if ($('#setDone')) $('#setDone').onclick = () => {
    if (isReps) logSet({ kg: parseFloat(String($('#kg').value).replace(',', '.')) || 0, reps: parseInt($('#reps').value) || 0 });
    else logSet({ done: true });
  };
  if ($('#holdBtn')) $('#holdBtn').onclick = () => {
    const t = it.time;
    // une seule piste pour tout l'enchaînement (gainage → changement de côté → gainage → repos)
    Alarm.phases(withRest(ex.sides ? [{ dur: t, go: true }, { dur: 10, go: true }, { dur: t, go: true }] : [{ dur: t, go: true }]), { title: '💪 ' + ex.n, artist: 'Gainage puis repos', notif: 'Gainage et repos terminés : à toi de jouer 💪' });
    const runSide = (label, then) => timedOverlay(t * 1000, label, 'Tiens bon ! 💪', then, 'var(--acc)', false);
    if (ex.sides) runSide('Côté 1', () => timedOverlay(10000, 'Change de côté', 'Prépare-toi', () => runSide('Côté 2', () => logSet({ time: t }, false)), 'var(--info)', false));
    else runSide(ex.n, () => logSet({ time: t }, false));
  };
  if ($('#cardioBtn')) $('#cardioBtn').onclick = () => {
    Alarm.phases(withRest([{ dur: it.min * 60, go: true }]), { title: '🏃 ' + ex.n, artist: it.min + ' min', notif: 'Cardio terminé 🏃' });
    timedOverlay(it.min * 60000, ex.n, 'Garde le rythme', () => logSet({ min: it.min }, false), 'var(--acc)', false);
  };
  if ($('#hiitBtn')) $('#hiitBtn').onclick = () => {
    const ph = [{ dur: 5 }];
    for (let r = 1; r <= it.rounds; r++) { ph.push({ dur: it.work, go: true }); if (r < it.rounds && it.rest) ph.push({ dur: it.rest, go: true }); }
    Alarm.phases(withRest(ph), { title: '🔥 ' + ex.n, artist: `${it.rounds} × ${it.work}s / ${it.rest}s`, notif: 'Intervalles terminés 🔥' });
    hiitOverlay(it, ex, () => logSet({ rounds: it.rounds }, false));
  };
}

// keepAudio = true quand le minuteur s'est terminé normalement (on laisse finir les bips)
function closeOverlay(keepAudio = false) {
  if (overlay) { overlay.cd && overlay.cd.stop(); overlay.el.remove(); overlay = null; if (!keepAudio) Alarm.stop(); }
}
const pauseBtn = o => e => {
  if (o.cd.paused) { o.cd.resume(); Alarm.resume(); e.target.textContent = 'Pause'; }
  else { o.cd.pause(); Alarm.pause(); e.target.textContent = 'Reprendre'; }
};
function makeOverlay(html) {
  closeOverlay();
  const el = document.createElement('div'); el.className = 'overlay'; el.innerHTML = html; document.body.appendChild(el);
  overlay = { el }; return overlay;
}

function restOverlay(sec, nextTxt, done, audio = true) {
  const o = makeOverlay(`<div class="phase muted" style="letter-spacing:.1em;text-transform:uppercase">Repos</div>
    <div class="ring" id="oRing">${ringSVG(1, 'var(--info)')}<div class="lbl"><div class="big" id="oT">${fmt(sec * 1000)}</div></div></div>
    <div class="row" style="width:100%;max-width:360px"><button class="btn grow" id="oMinus">−15 s</button><button class="btn grow" id="oPlus">+15 s</button></div>
    <button class="btn primary" id="oSkip" style="margin-top:12px;width:100%;max-width:360px">Passer le repos ›</button>
    <div class="next">${esc(nextTxt)}</div>
    <div class="small muted" style="margin-top:18px">${S.settings.ntfy.on ? '🔔 Tu seras prévenu par notification à la fin.' : 'Astuce : active les notifications (Profil) pour être prévenu par vibration.'}</div>`);
  let total = sec * 1000;
  const meta = { title: '😮‍💨 Repos', artist: nextTxt, notif: 'Repos terminé : à toi de jouer 💪' };
  if (audio) Alarm.countdown(sec, meta);
  o.cd = Countdown(total, { onTick: ms => { $('#oT', o.el).textContent = fmt(Math.ceil(ms / 1000) * 1000); setRing($('#oRing', o.el), ms / total); }, onEnd: () => { closeOverlay(true); done(); } });
  const adjust = d => { o.cd.add(d); total = Math.max(total, o.cd.left); Alarm.countdown(o.cd.left / 1000, meta); };
  $('#oPlus', o.el).onclick = () => adjust(15000);
  $('#oMinus', o.el).onclick = () => adjust(-15000);
  $('#oSkip', o.el).onclick = () => { closeOverlay(); done(); };
}

function timedOverlay(ms, title, sub, done, color = 'var(--acc)', audio = true) {
  const o = makeOverlay(`<h2>${esc(title)}</h2><div class="muted">${esc(sub)}</div>
    <div class="ring" id="oRing">${ringSVG(1, color)}<div class="lbl"><div class="big" id="oT">${fmt(ms)}</div></div></div>
    <div class="row" style="width:100%;max-width:360px"><button class="btn grow" id="oPause">Pause</button><button class="btn ghost grow" id="oStop">Arrêter</button></div>`);
  Sound.go();
  if (audio) Alarm.countdown(ms / 1000, { title, artist: sub }, true);
  o.cd = Countdown(ms, { onTick: t => { $('#oT', o.el).textContent = fmt(Math.ceil(t / 1000) * 1000); setRing($('#oRing', o.el), t / ms); }, onEnd: () => { closeOverlay(true); done(); } });
  $('#oPause', o.el).onclick = pauseBtn(o);
  $('#oStop', o.el).onclick = () => closeOverlay();
}

function hiitOverlay(it, ex, done) {
  const o = makeOverlay(`<h2>${esc(ex.n)}</h2><div class="muted" id="oR"></div>
    <div class="ring" id="oRing">${ringSVG(1)}<div class="lbl"><div class="phase" id="oPh"></div><div class="big" id="oT"></div></div></div>
    <div id="oFig" style="width:180px"></div>
    <div class="row" style="width:100%;max-width:360px;margin-top:10px"><button class="btn grow" id="oPause">Pause</button><button class="btn ghost grow" id="oStop">Arrêter</button></div>`);
  Figure.render($('#oFig', o.el), ex);
  const phase = (ph, r) => {
    const dur = (ph === 'prep' ? 5 : ph === 'work' ? it.work : it.rest) * 1000;
    if (ph !== 'prep') Sound.go();
    $('#oPh', o.el).textContent = { prep: 'Prépare-toi', work: 'Effort !', rest: 'Repos' }[ph];
    $('#oR', o.el).textContent = `Tour ${r} / ${it.rounds}`;
    const col = ph === 'work' ? 'var(--acc)' : ph === 'rest' ? 'var(--info)' : 'var(--ok)';
    o.cd = Countdown(dur, {
      onTick: t => { $('#oT', o.el).textContent = fmt(Math.ceil(t / 1000) * 1000); setRing($('#oRing', o.el), t / dur, col); },
      onEnd: () => {
        if (ph === 'prep') return phase('work', 1);
        if (ph === 'work') return r >= it.rounds ? (closeOverlay(true), done()) : it.rest ? phase('rest', r) : phase('work', r + 1);
        phase('work', r + 1);
      }
    });
  };
  phase('prep', 1);
  $('#oPause', o.el).onclick = pauseBtn(o);
  $('#oStop', o.el).onclick = () => closeOverlay();
}

function finishLive() {
  const L = S.live;
  const did = Object.values(L.log).some(l => l.length);
  if (!confirm(did ? 'Terminer et enregistrer la séance ?' : 'Aucune série enregistrée. Quitter la séance ?')) return;
  closeOverlay();
  if (did) {
    const items = L.items.map((it, i) => ({ id: it.id, sets: L.log[i] || [] })).filter(x => x.sets.length);
    items.forEach(x => {
      const best = x.sets.filter(s => s.reps != null).sort((a, b) => (b.kg - a.kg) || (b.reps - a.reps))[0];
      if (best) S.last[x.id] = { kg: best.kg, reps: best.reps, date: Date.now() };
    });
    S.history.push({ date: new Date(L.start).toISOString(), localDate: isoDate(new Date(L.start)), si: L.si, name: L.name, minutes: Math.round((Date.now() - L.start) / 60000), items });
  }
  S.live = null; store(); Wake.off();
  toast(did ? 'Séance enregistrée, bravo ! 🎉' : 'Séance annulée');
  go('planning');
}

/* ============ Bibliothèque d'exercices ============ */
let exFilter = 'all', exOnlyAvail = true, exType = 'all', exSearch = '';
const isBody = e => e.eq.every(q => ['mat', 'step', 'bench'].includes(q));
function viewExos(v) {
  $('#title').textContent = 'Exercices';
  const list = EXERCISES.filter(e => (exFilter === 'all' || e.g === exFilter) && (!exOnlyAvail || available(e)) && (exType === 'all' || (exType === 'body') === isBody(e)) && (!exSearch || e.n.toLowerCase().includes(exSearch.toLowerCase())));
  const nBody = EXERCISES.filter(e => isBody(e) && !e.stretch).length, nW = EXERCISES.filter(e => !isBody(e)).length;
  v.innerHTML = `<input id="exQ" type="search" placeholder="Rechercher un exercice…" value="${esc(exSearch)}" style="margin-bottom:8px">
    <div class="seg"><button data-t="all" class="${exType === 'all' ? 'on' : ''}">Tous (${EXERCISES.length})</button><button data-t="body" class="${exType === 'body' ? 'on' : ''}">Sans poids (${nBody})</button><button data-t="weights" class="${exType === 'weights' ? 'on' : ''}">Poids / machines (${nW})</button></div>
    <div class="chips" style="margin-bottom:8px"><button class="chip ${exFilter === 'all' ? 'on' : ''}" data-g="all">Tous</button>${Object.entries(GROUPS).map(([k, n]) => `<button class="chip ${exFilter === k ? 'on' : ''}" data-g="${k}">${n}</button>`).join('')}</div>
    <label class="check" style="border:0"><input type="checkbox" id="onlyAv" ${exOnlyAvail ? 'checked' : ''}> Seulement le matériel disponible</label>
    <div>${list.map(e => `<button class="ex" data-ex="${e.id}"><div class="thumb" data-fig="${e.id}"></div><div class="grow"><h3>${esc(e.n)}</h3><div class="small muted">${esc(e.m)}</div><div>${e.eq.map(q => `<span class="tag">${EQUIPMENT.find(x => x.id === q).i}</span>`).join('')}<span class="tag">${LEVELS[e.lvl]}</span></div></div></button>`).join('') || '<p class="empty">Aucun exercice</p>'}</div>`;
  mountThumbs(v);
  $$('[data-g]', v).forEach(b => b.onclick = () => { exFilter = b.dataset.g; viewExos(v); });
  $$('[data-t]', v).forEach(b => b.onclick = () => { exType = b.dataset.t; viewExos(v); });
  $('#exQ').oninput = e => { exSearch = e.target.value; const pos = e.target.selectionStart; viewExos(v); const q = $('#exQ'); q.focus(); q.setSelectionRange(pos, pos); };
  $('#onlyAv').onchange = e => { exOnlyAvail = e.target.checked; viewExos(v); };
  $$('.ex', v).forEach(b => b.onclick = () => exerciseSheet(b.dataset.ex));
}

/* ============ Chrono ============ */
function viewChrono(v) { $('#title').textContent = 'Chrono'; ChronoPage.render(v); }

/* ============ Profil ============ */
function viewProfil(v) {
  $('#title').textContent = 'Profil';
  const p = S.profile;
  const chips = (obj, cur, attr, multi) => Object.entries(obj).map(([k, n]) => `<button class="chip ${(multi ? cur.includes(k) : String(cur) === String(k)) ? 'on' : ''}" data-${attr}="${k}">${n}</button>`).join('');
  v.innerHTML = `
    <div class="card">
      <h3>Mon programme</h3>
      <label>Objectif</label><div class="chips">${chips(GOALS, p.goal, 'goal')}</div>
      <label>Niveau</label><div class="chips">${chips(LEVELS, p.level, 'lvl')}</div>
      <label>Jours d'entraînement</label><div class="chips">${DAYS.map((d, i) => `<button class="chip ${p.days.includes(i) ? 'on' : ''}" data-day="${i}">${d}</button>`).join('')}</div>
      <label>Durée d'une séance</label><div class="chips">${chips({ 30: '30 min', 45: '45 min', 60: '1 h', 75: '1 h 15', 90: '1 h 30' }, p.duration, 'dur')}</div>
      <label>Points à travailler en plus (optionnel)</label><div class="chips">${chips(FOCUS, p.focus, 'focus', true)}</div>
      <button class="btn primary block" id="gen" style="margin-top:16px">⚡ ${S.program ? 'Régénérer' : 'Générer'} mon programme</button>
      <p class="small muted" style="margin-bottom:0">${p.days.length > 6 ? 'Max 6 séances : garde au moins 1 jour de repos.' : 'Conseil : garde le même programme 4 à 6 semaines en augmentant les charges, puis régénère.'}</p>
    </div>
    <div class="card"><h3>Matériel disponible</h3>
      <div class="row" style="margin:6px 0 4px"><button class="btn grow sm" id="eqBody">🏠 Sans matériel</button><button class="btn grow sm" id="eqAll">🏋️ Salle complète</button></div>
      <p class="small muted" style="margin:4px 0">« Sans matériel » = poids du corps + tapis (idéal à la maison). Sinon décoche ce qui est cassé ou occupé, puis régénère.</p>
      ${EQUIPMENT.map(e => `<label class="check" style="color:var(--txt);margin:0"><input type="checkbox" data-eq="${e.id}" ${S.equip[e.id] ? 'checked' : ''}> ${e.i} ${esc(e.n)}</label>`).join('')}
    </div>
    <div class="card"><h3>Réglages</h3>
      <label class="check" style="color:var(--txt);margin:0;border:0"><input type="checkbox" id="vib" ${S.settings.vibrate ? 'checked' : ''}> 📳 Vibration directe (Android uniquement)</label>
      <p class="small muted" style="margin:2px 0 0">Aucun son : ta musique n'est jamais coupée.</p>
    </div>
    <div class="card"><h3>📳 Vibration (notification ntfy)</h3>
      <p class="small muted" style="margin:4px 0 8px">L'iPhone interdit la vibration aux sites. Astuce : une notification fait vibrer même en silencieux, sans toucher à ta musique. À chaque minuteur, le site programme gratuitement une notification via ntfy.sh (sans compte). Envoyé : un message générique (« Repos terminé ») + ton sujet secret ci-dessous. Il faut du réseau au lancement du minuteur.</p>
      <label class="check" style="color:var(--txt);margin:0"><input type="checkbox" id="ntf" ${S.settings.ntfy.on ? 'checked' : ''}> Activer les notifications de fin de minuteur</label>
      <div id="ntfBox" ${S.settings.ntfy.on ? '' : 'hidden'}>
        <ol class="small" style="padding-left:18px;margin:10px 0">
          <li>Installe l'appli gratuite <b>ntfy</b> (App Store).</li>
          <li>Dans ntfy : <b>+</b> → colle le sujet ci-dessous → laisse le serveur par défaut (ntfy.sh) → <b>Subscribe</b>. Accepte les notifications.</li>
          <li>Reviens ici et appuie sur Tester.</li>
        </ol>
        <label>Ton sujet secret (ne le partage pas)</label>
        <input id="ntfTopic" readonly value="${esc(S.settings.ntfy.topic)}" onclick="this.select()">
        <div class="row" style="margin-top:8px"><button class="btn grow sm" id="ntfCopy">Copier</button><a class="btn grow sm" id="ntfOpen" href="ntfy://ntfy.sh/${esc(S.settings.ntfy.topic)}">Ouvrir dans ntfy</a></div>
        <button class="btn block" id="ntfTest" style="margin-top:10px">🔔 Tester : notification dans 10 s</button>
        <p class="small muted" id="ntfDiag" style="margin:8px 0 0">Pour une vibration en silencieux : Réglages iPhone → Sons et vibrations → « Vibreur en mode silencieux » activé, et notifications de ntfy autorisées.</p>
      </div>
    </div>
    <div class="card"><h3>📲 Installer comme une appli</h3>
      <p class="small" style="margin:6px 0 0"><b>iPhone</b> : ouvre le site dans <b>Safari</b> → bouton Partager <b>⎋</b> → <b>« Sur l'écran d'accueil »</b> → Ajouter. L'appli s'ouvre en plein écran, avec son icône, et marche sans réseau.</p>
      <p class="small" style="margin:6px 0 0"><b>Android</b> : Chrome → menu ⋮ → « Installer l'application ».</p>
    </div>
    <div class="card"><h3>Historique (${S.history.length} séances)</h3>
      ${S.history.slice().reverse().slice(0, 30).map((h, k) => `<details style="padding:6px 0;border-bottom:1px solid var(--line)"><summary><b>${esc(h.name)}</b> <span class="muted small">${new Date(h.date).toLocaleDateString('fr-FR')}${h.minutes ? ' · ' + h.minutes + ' min' : ''}</span></summary>
        <div class="small">${h.items.map(x => `<div>• ${esc(EX[x.id] ? EX[x.id].n : x.id)} : ${x.sets.map(s => s.reps != null ? `${s.kg}kg×${s.reps}` : s.time ? s.time + 's' : s.min ? s.min + 'min' : '✓').join(', ')}</div>`).join('')}
        <button class="btn sm ghost" data-del="${S.history.length - 1 - k}" style="margin-top:6px">Supprimer</button></div></details>`).join('') || '<p class="small muted">Rien pour l\'instant.</p>'}
    </div>
    <div class="card"><h3>Sauvegarde</h3><p class="small muted" style="margin:4px 0 10px">Les données restent sur ce téléphone. Exporte-les de temps en temps (ou pour changer d'appareil).</p>
      <div class="row"><button class="btn grow" id="exp">⬇️ Exporter</button><label class="btn grow" style="margin:0;color:var(--txt)">⬆️ Importer<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
      <button class="btn ghost block" id="reset" style="margin-top:10px">Tout effacer</button>
    </div>`;
  const rerender = () => { store(); viewProfil(v); };
  $$('[data-goal]', v).forEach(b => b.onclick = () => { p.goal = b.dataset.goal; rerender(); });
  $$('[data-lvl]', v).forEach(b => b.onclick = () => { p.level = +b.dataset.lvl; rerender(); });
  $$('[data-dur]', v).forEach(b => b.onclick = () => { p.duration = +b.dataset.dur; rerender(); });
  $$('[data-day]', v).forEach(b => b.onclick = () => { const d = +b.dataset.day; p.days = p.days.includes(d) ? p.days.filter(x => x !== d) : [...p.days, d].sort(); rerender(); });
  $$('[data-focus]', v).forEach(b => b.onclick = () => { const f = b.dataset.focus; p.focus = p.focus.includes(f) ? p.focus.filter(x => x !== f) : [...p.focus, f]; rerender(); });
  $('#eqBody').onclick = () => { EQUIPMENT.forEach(e => S.equip[e.id] = e.id === 'mat'); toast('Sans matériel : poids du corps + tapis'); rerender(); };
  $('#eqAll').onclick = () => { EQUIPMENT.forEach(e => S.equip[e.id] = true); toast('Salle complète'); rerender(); };
  $$('[data-eq]', v).forEach(c => c.onchange = () => { S.equip[c.dataset.eq] = c.checked; store(); });
  $$('[data-del]', v).forEach(b => b.onclick = () => { if (confirm('Supprimer cette séance de l\'historique ?')) { S.history.splice(+b.dataset.del, 1); rerender(); } });
  $('#vib').onchange = e => { S.settings.vibrate = e.target.checked; store(); };
  $('#ntf').onchange = e => {
    const n = S.settings.ntfy; n.on = e.target.checked;
    if (n.on && !n.topic) n.topic = Ntfy.newTopic();
    store(); viewProfil(v);
  };
  if ($('#ntfCopy')) {
    $('#ntfCopy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(S.settings.ntfy.topic).then(() => toast('Sujet copié'), () => { $('#ntfTopic').select(); toast('Sélectionné : copie-le à la main'); }); };
    $('#ntfTest').onclick = () => {
      const out = $('#ntfDiag'); out.textContent = 'Envoi…';
      Ntfy.test().then(ok => { out.textContent = ok ? '✅ Programmée : verrouille ou quitte, elle arrive dans ~10 s (vérifie aussi dans l’appli ntfy).' : '❌ ' + Ntfy.status; });
    };
  }
  $('#gen').onclick = () => {
    if (p.days.length > 6) { toast('Choisis 6 jours maximum'); return; }
    if (S.program && !confirm('Remplacer le programme actuel ?')) return;
    if (generateProgram()) { toast('Programme prêt 💪'); go('planning'); }
  };
  $('#exp').onclick = () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `coach-salle-${isoDate(new Date())}.json`; a.click();
  };
  $('#imp').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!d.profile) throw 0; S = Object.assign(structuredClone(DEFAULT), d); store(); toast('Données importées'); go('planning'); }
    catch (err) { toast('Fichier invalide'); }
  };
  $('#reset').onclick = () => { if (confirm('Effacer programme, historique et réglages ?')) { localStorage.removeItem(KEY); S = structuredClone(DEFAULT); go('profil'); } };
}

/* ============ Démarrage ============ */
go(S.live ? 'seance' : S.program ? 'planning' : 'profil');
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
