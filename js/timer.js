/* Sons, vibrations, écran allumé, et page Chrono (chronomètre / minuteur / intervalles) */
/* Plus aucun son : ça coupait la musique. Alerte = notification ntfy (vibration, voir plus bas)
   + vibration directe sur Android. */
const Sound = (() => {
  const vib = p => { if (S.settings.vibrate && navigator.vibrate) navigator.vibrate(p); };
  const none = () => { };
  return { tick: none, go: () => vib(200), end: () => vib([200, 100, 300]), unlock: none };
})();

/* ---------- Notification (vibration même en silencieux) via ntfy.sh ----------
   Au lancement d'un minuteur on demande à ntfy.sh d'envoyer une notification dans X secondes
   (envoi différé, gratuit, sans compte). Elle arrive dans l'appli iPhone "ntfy" et fait vibrer le
   téléphone comme n'importe quelle notification. Si le minuteur est annulé/passé, on la supprime.
   Seul un message générique ("Repos terminé") et ton sujet secret sont envoyés. */
const Ntfy = (() => {
  const BASE = 'https://ntfy.sh';
  let seq = null, endAt = 0, paused = null, msg = '', status = '';
  const cfg = () => S.settings.ntfy;
  const ready = () => cfg() && cfg().on && cfg().topic;
  const rid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function send(sec, text, title = 'Ma Salle') {
    if (!ready()) { status = 'désactivé'; return Promise.resolve(false); }
    if (sec < 10) { status = 'minuteur trop court (< 10 s)'; return Promise.resolve(false); }
    const id = rid(), topic = cfg().topic;
    seq = id; endAt = Date.now() + sec * 1000; msg = text;
    // JSON en text/plain = requête "simple" : pas de pré-vérification CORS, ça marche depuis Safari
    return fetch(BASE + '/', {
      method: 'POST', keepalive: true,
      body: JSON.stringify({ topic, sequence_id: id, delay: Math.round(sec) + 's', title, message: text, priority: 4, tags: ['muscle'] }),
    }).then(r => { status = r.ok ? 'notification programmée' : 'ntfy a répondu ' + r.status; return r.ok; })
      .catch(() => { status = 'pas de réseau : notification non programmée'; return false; });
  }
  function cancel() {
    if (seq && Date.now() < endAt && cfg()) fetch(`${BASE}/${cfg().topic}/${seq}/delete`, { keepalive: true }).catch(() => { });
    seq = null;
  }
  return {
    start(sec, text) { cancel(); paused = null; return send(sec, text || 'Minuteur terminé 💪'); },
    stop() { cancel(); paused = null; },
    pause() { if (seq && Date.now() < endAt) { paused = { left: (endAt - Date.now()) / 1000, msg }; cancel(); } },
    resume() { if (paused) { const p = paused; paused = null; send(p.left, p.msg); } },
    test() { cancel(); return send(10, 'Test réussi : tu recevras ça à chaque fin de repos ✅'); },
    get status() { return status; },
    newTopic() { const a = new Uint8Array(10); crypto.getRandomValues(a); return 'ma-salle-' + [...a].map(b => b.toString(16).padStart(2, '0')).join(''); },
  };
})();

/* Alarm : mêmes appels qu'avant, mais ne fait que programmer / annuler la notification ntfy. */
const Alarm = {
  countdown(sec, meta) { return Ntfy.start(sec, meta && meta.notif); },
  phases(phases, meta) { return Ntfy.start(phases.reduce((t, p) => t + p.dur, 0), meta && meta.notif); },
  stop() { Ntfy.stop(); }, pause() { Ntfy.pause(); }, resume() { Ntfy.resume(); },
};

const Wake = (() => {
  let lock = null;
  async function on() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); } } catch (e) { } }
  async function off() { try { if (lock) await lock.release(); } catch (e) { } lock = null; }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Wake.want) on(); });
  return { on() { Wake.want = true; on(); }, off() { Wake.want = false; off(); }, want: false };
})();

const fmt = (ms, tenths = false) => {
  const neg = ms < 0; ms = Math.abs(ms);
  const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, t = Math.floor(ms / 100) % 10;
  return (neg ? '-' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + (tenths ? '.' + t : '');
};

/* Compte à rebours générique basé sur l'horloge réelle (fiable même si l'écran saccade) */
function Countdown(ms, { onTick, onEnd, beeps = true } = {}) {
  let end = Date.now() + ms, left = ms, paused = false, id = null, lastSec = null;
  function loop() {
    if (paused) return;
    left = end - Date.now();
    const sec = Math.ceil(left / 1000);
    if (beeps && sec !== lastSec && sec <= 3 && sec > 0) Sound.tick();
    lastSec = sec;
    if (left <= 0) { left = 0; onTick && onTick(0); stop(); Sound.end(); onEnd && onEnd(); return; }
    onTick && onTick(left);
    id = setTimeout(loop, 100);
  }
  function stop() { clearTimeout(id); id = null; }
  loop();
  return {
    get left() { return left; },
    get paused() { return paused; },
    pause() { paused = true; stop(); left = end - Date.now(); },
    resume() { if (!paused) return; paused = false; end = Date.now() + left; loop(); },
    add(d) { end += d; left += d; if (paused) onTick && onTick(left); },
    stop,
  };
}

function ringSVG(frac, color = 'var(--acc)') {
  const r = 46, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--bg3)" stroke-width="6"/>
  <circle class="arc" cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"
  stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - frac)}"/></svg>`;
}
function setRing(root, frac, color) {
  const arc = root.querySelector('.arc'); if (!arc) return;
  const c = 2 * Math.PI * 46;
  arc.setAttribute('stroke-dashoffset', c * (1 - Math.max(0, Math.min(1, frac))));
  if (color) arc.setAttribute('stroke', color);
}

/* ---------------- Page Chrono ---------------- */
const ChronoPage = (() => {
  let mode = 'minuteur';
  // état persistant pendant la navigation
  const sw = { start: 0, acc: 0, run: false, laps: [], id: null };
  let cd = null, cdTotal = 60000, cdLeft = 60000;
  let iv = null, ivState = null, ivEl = null;

  function render(root) {
    root.innerHTML = `
      <div class="seg">
        <button data-m="minuteur">Minuteur</button>
        <button data-m="intervalles">Intervalles</button>
        <button data-m="chrono">Chronomètre</button>
      </div><div id="cp"></div>`;
    root.querySelectorAll('.seg button').forEach(b => {
      b.classList.toggle('on', b.dataset.m === mode);
      b.onclick = () => { mode = b.dataset.m; render(root); };
    });
    const cp = root.querySelector('#cp');
    ({ chrono: renderSW, minuteur: renderCD, intervalles: renderIV })[mode](cp);
  }

  /* Chronomètre */
  function renderSW(el) {
    el.innerHTML = `<div class="card"><div class="big" id="swT">00:00.0</div>
      <div class="row"><button class="btn grow" id="swLap">Tour</button><button class="btn primary grow" id="swGo"></button></div>
      <div class="laps" id="swLaps"></div><button class="btn ghost block" id="swReset" style="margin-top:10px">Remettre à zéro</button></div>`;
    const T = el.querySelector('#swT'), go = el.querySelector('#swGo');
    const now = () => sw.acc + (sw.run ? Date.now() - sw.start : 0);
    const upd = () => { if (!T.isConnected) return clearInterval(sw.id); T.textContent = fmt(now(), true); };
    const laps = () => el.querySelector('#swLaps').innerHTML = sw.laps.map((l, i) => `<div><span>Tour ${i + 1}</span><span>${fmt(l, true)}</span></div>`).reverse().join('');
    const btn = () => { go.textContent = sw.run ? 'Pause' : (now() ? 'Reprendre' : 'Démarrer'); };
    go.onclick = () => {
      if (sw.run) { sw.acc += Date.now() - sw.start; sw.run = false; Wake.off(); }
      else { sw.start = Date.now(); sw.run = true; Wake.on(); Sound.go(); }
      btn();
    };
    el.querySelector('#swLap').onclick = () => { if (!now()) return; const tot = now(); const prev = sw.laps.reduce((a, b) => a + b, 0); sw.laps.push(tot - prev); laps(); };
    el.querySelector('#swReset').onclick = () => { sw.run = false; sw.acc = 0; sw.laps = []; laps(); btn(); upd(); Wake.off(); };
    clearInterval(sw.id); sw.id = setInterval(upd, 100); upd(); laps(); btn();
  }

  /* Minuteur (repos / gainage) */
  function renderCD(el) {
    const presets = [20, 30, 45, 60, 90, 120, 180];
    el.innerHTML = `<div class="card">
      <div class="ring" id="cdRing">${ringSVG(cdLeft / cdTotal)}<div class="lbl"><div class="phase" id="cdPh">Minuteur</div><div class="big" id="cdT">${fmt(cdLeft)}</div></div></div>
      <div class="chips" style="justify-content:center;margin-bottom:12px">${presets.map(p => `<button class="chip" data-s="${p}">${p < 60 ? p + ' s' : (p / 60) + ' min'}</button>`).join('')}</div>
      <div class="row" style="margin-bottom:10px"><button class="btn grow" id="cdMinus">−15 s</button><button class="btn grow" id="cdPlus">+15 s</button></div>
      <div class="row"><button class="btn ghost grow" id="cdReset">Reset</button><button class="btn primary grow" id="cdGo"></button></div>
      <p class="muted small" style="text-align:center;margin:12px 0 0">Pour être prévenu par vibration quand tu verrouilles le téléphone : active les notifications dans Profil.</p></div>`;
    const T = el.querySelector('#cdT'), ring = el.querySelector('#cdRing'), go = el.querySelector('#cdGo');
    const show = ms => { cdLeft = ms; if (!T.isConnected) return; T.textContent = fmt(Math.ceil(ms / 1000) * 1000); setRing(ring, ms / cdTotal); };
    const btn = () => go.textContent = cd && !cd.paused ? 'Pause' : (cd ? 'Reprendre' : 'Démarrer');
    const lock = () => Alarm.countdown(cdLeft / 1000, { title: '⏱ Minuteur', artist: 'Ma Salle' });
    const start = (withAudio = true) => { Sound.go(); Wake.on(); if (withAudio) lock(); cd = Countdown(cdLeft, { onTick: show, onEnd: () => { cd = null; Wake.off(); cdLeft = cdTotal; if (go.isConnected) { btn(); show(cdTotal); el.querySelector('#cdPh').textContent = 'Terminé !'; } } }); btn(); };
    go.onclick = () => { if (!cd) start(); else if (cd.paused) { cd.resume(); Alarm.resume(); btn(); } else { cd.pause(); Alarm.pause(); btn(); } };
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (cd) cd.stop(); cd = null; cdTotal = cdLeft = b.dataset.s * 1000; show(cdLeft); btn(); start(); });
    el.querySelector('#cdPlus').onclick = () => { if (cd) { cd.add(15000); if (!cd.paused) lock(); } else { cdTotal += 15000; show(cdLeft + 15000); } cdTotal = Math.max(cdTotal, cdLeft); };
    el.querySelector('#cdMinus').onclick = () => { if (cd) { cd.add(-15000); if (!cd.paused) lock(); } else if (cdLeft > 15000) { cdTotal -= 15000; show(cdLeft - 15000); } };
    el.querySelector('#cdReset').onclick = () => { if (cd) cd.stop(); cd = null; Alarm.stop(); cdLeft = cdTotal; show(cdLeft); btn(); Wake.off(); };
    // reconnecte l'affichage si un minuteur tourne déjà
    if (cd) { const old = cd; old.pause(); cd = null; cdLeft = old.left; start(false); }
    show(cdLeft); btn();
  }

  /* Intervalles (Tabata, HIIT, gainage répété) */
  function renderIV(el) {
    const c = S.settings.iv;
    el.innerHTML = `<div class="card">
      <div class="ring" id="ivRing">${ringSVG(1, 'var(--ok)')}<div class="lbl"><div class="phase" id="ivPh">Prêt</div><div class="big" id="ivT">${fmt(c.work * 1000)}</div><div class="muted" id="ivR">Tour 1 / ${c.rounds}</div></div></div>
      <div class="chips" style="justify-content:center;margin-bottom:10px">
        <button class="chip" data-p="20,10,8">Tabata 20/10 ×8</button>
        <button class="chip" data-p="30,30,10">30/30 ×10</button>
        <button class="chip" data-p="40,20,8">40/20 ×8</button>
        <button class="chip" data-p="45,15,6">45/15 ×6</button>
      </div>
      <div class="inputs" style="grid-template-columns:1fr 1fr 1fr">
        <div><label>Effort (s)</label><input type="number" id="ivW" min="5" value="${c.work}"></div>
        <div><label>Repos (s)</label><input type="number" id="ivRe" min="0" value="${c.rest}"></div>
        <div><label>Tours</label><input type="number" id="ivN" min="1" value="${c.rounds}"></div>
      </div>
      <div class="row" style="margin-top:14px"><button class="btn ghost grow" id="ivStop">Stop</button><button class="btn primary grow" id="ivGo">Démarrer</button></div></div>`;
    ivEl = el;
    const $ = s => ivEl.querySelector(s);
    const save = () => { c.work = +$('#ivW').value || 20; c.rest = +$('#ivRe').value || 0; c.rounds = +$('#ivN').value || 1; store(); $('#ivR').textContent = `Tour 1 / ${c.rounds}`; $('#ivT').textContent = fmt(c.work * 1000); };
    ['#ivW', '#ivRe', '#ivN'].forEach(s => $(s).onchange = save);
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [w, r, n] = b.dataset.p.split(','); $('#ivW').value = w; $('#ivRe').value = r; $('#ivN').value = n; save(); });
    const draw = () => {
      if (!ivState || !$('#ivT')) return;
      const { phase, round, left, total } = ivState;
      $('#ivPh').textContent = { prep: 'Prépare-toi', work: 'Effort !', rest: 'Repos', done: 'Terminé' }[phase];
      $('#ivT').textContent = fmt(Math.ceil(left / 1000) * 1000);
      $('#ivR').textContent = `Tour ${round} / ${c.rounds}`;
      setRing($('#ivRing'), total ? left / total : 0, phase === 'work' ? 'var(--acc)' : phase === 'rest' ? 'var(--info)' : 'var(--ok)');
      $('#ivGo').textContent = iv ? (iv.paused ? 'Reprendre' : 'Pause') : 'Démarrer';
    };
    const phase = (ph, round) => {
      const dur = { prep: 5, work: c.work, rest: c.rest }[ph] * 1000;
      if (ph === 'rest' && !dur) return phase('work', round + 1);
      if (ph !== 'prep') Sound.go();
      ivState = { phase: ph, round, left: dur, total: dur };
      iv = Countdown(dur, {
        onTick: ms => { ivState.left = ms; draw(); },
        onEnd: () => {
          if (ph === 'prep') return phase('work', 1);
          if (ph === 'work') return round >= c.rounds ? finish() : phase('rest', round);
          return phase('work', round + 1);
        }
      });
      draw();
    };
    const finish = () => { iv = null; ivState = { phase: 'done', round: c.rounds, left: 0, total: 1 }; Wake.off(); draw(); };
    $('#ivGo').onclick = () => {
      if (!iv) {
        save(); Wake.on();
        const ph = [{ dur: 5 }];
        for (let r = 1; r <= c.rounds; r++) { ph.push({ dur: c.work, go: true }); if (r < c.rounds && c.rest > 0) ph.push({ dur: c.rest, go: true }); }
        Alarm.phases(ph, { title: `🔥 Intervalles ${c.work}/${c.rest} × ${c.rounds}`, artist: 'Ma Salle' });
        phase('prep', 1);
      } else if (iv.paused) { iv.resume(); Alarm.resume(); } else { iv.pause(); Alarm.pause(); }
      draw();
    };
    $('#ivStop').onclick = () => { if (iv) iv.stop(); iv = null; Alarm.stop(); ivState = null; Wake.off(); save(); $('#ivPh').textContent = 'Prêt'; $('#ivGo').textContent = 'Démarrer'; setRing($('#ivRing'), 1, 'var(--ok)'); };
    draw();
  }

  return { render };
})();
