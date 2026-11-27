/* Sons, vibrations, écran allumé, et page Chrono (chronomètre / minuteur / intervalles) */
const Sound = (() => {
  let ctx = null;
  const unlock = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ctx && ctx.state === 'suspended') ctx.resume(); };
  document.addEventListener('pointerdown', unlock, { once: false, passive: true });
  function beep(freq = 880, ms = 150, vol = 0.25) {
    if (!S.settings.sound || LockAudio.active) return; // si la piste "écran verrouillé" joue, c'est elle qui bipe
    unlock(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000 + 0.02);
  }
  const vib = p => { if (S.settings.vibrate && navigator.vibrate) navigator.vibrate(p); };
  return {
    tick: () => beep(660, 110),
    go: () => { beep(1046, 350, 0.3); vib(250); },
    end: () => { beep(880, 200); setTimeout(() => beep(1175, 400, 0.3), 220); vib([200, 100, 300]); },
    unlock,
  };
})();

/* ---------- Minuteur qui marche écran verrouillé ----------
   Le navigateur met la page en pause quand le téléphone est verrouillé, mais il
   continue de lire une piste audio. On fabrique donc une piste (silence + bips
   placés aux bons moments) de la durée exacte du minuteur. Bonus : l'écran de
   verrouillage / la Dynamic Island affichent le lecteur avec le titre, une barre
   de progression et le temps restant. */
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

const LockAudio = (() => {
  // WAV 16 bits mono 8 kHz : format "classique" que iOS lit sans problème
  // (la version précédente en 5 kHz / 8 bits était refusée par iOS).
  const RATE = 8000;
  let audio = null, url = null, lastErr = '', lastInfo = '';
  const api = { active: false, version: 4 };

  function wav(total, events) {
    const n = Math.ceil(total * RATE), bytes = n * 2;
    const buf = new Uint8Array(44 + bytes), dv = new DataView(buf.buffer);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) buf[o + i] = s.charCodeAt(i); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + bytes, true); w(8, 'WAVE'); w(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, RATE, true); dv.setUint32(28, RATE * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    w(36, 'data'); dv.setUint32(40, bytes, true);
    // le silence = des zéros : rien à remplir
    for (const e of events) {
      const s = Math.max(0, Math.floor(e.t * RATE)), len = Math.floor(e.d * RATE);
      for (let i = 0; i < len && s + i < n; i++) {
        const env = Math.min(1, i / 60, (len - i) / 400);
        dv.setInt16(44 + (s + i) * 2, Math.round(26000 * env * Math.sin(2 * Math.PI * e.f * i / RATE)), true);
      }
    }
    return new Blob([buf], { type: 'audio/wav' });
  }
  // Un "bip" = deux notes rapprochées, plus audibles qu'une seule
  const bip = (t, f, d = 0.16) => [{ t, f, d }, { t: t + d + 0.05, f: f * 1.25, d }];
  const ticks = T => [3, 2, 1].filter(k => T - k > 0.2).map(k => ({ t: T - k, f: 700, d: 0.14 }));
  const endB = T => [...bip(T, 880, 0.2), ...bip(T + 0.55, 1175, 0.3)];
  const goB = t => ({ t, f: 1046, d: 0.35 });
  const hhmm = sec => new Date(Date.now() + sec * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    audio.style.display = 'none';
    document.body.appendChild(audio);
    audio.addEventListener('ended', () => { api.active = false; setState('none'); });
    audio.addEventListener('error', () => { lastErr = 'erreur de lecture (code ' + (audio.error && audio.error.code) + ')'; api.active = false; });
    return audio;
  }
  const setState = s => { try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = s; } catch (e) { } };

  function play(total, events, meta) {
    stopAudio();
    lastErr = ''; lastInfo = '';
    if (!S.settings.sound || !S.settings.lockAudio || total < 2) return Promise.resolve(false);
    const dur = total + 1.4;
    url = URL.createObjectURL(wav(dur, events));
    const a = ensureAudio();
    a.src = url;
    a.volume = 1;
    api.active = true;
    // Lecteur de l'écran de verrouillage : on renseigne tout AVANT de lancer la lecture
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: meta.title, artist: (meta.artist || '') + ' · fin à ' + hhmm(total), album: 'Ma Salle – Coach',
          artwork: [{ src: new URL('icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' }, { src: new URL('icon-192.png', location.href).href, sizes: '192x192', type: 'image/png' }],
        });
      } catch (e) { }
    }
    const p = a.play();
    return Promise.resolve(p).then(() => {
      lastInfo = 'lecture OK (' + Math.round(dur) + ' s)';
      setState('playing');
      try { if ('mediaSession' in navigator) navigator.mediaSession.setPositionState({ duration: dur, playbackRate: 1, position: 0 }); } catch (e) { }
      return true;
    }).catch(err => { api.active = false; lastErr = 'lecture refusée : ' + (err && err.name); return false; });
  }
  function stop() { stopAudio(); Ntfy.stop(); }
  function stopAudio() {
    api.active = false;
    if (audio) { audio.pause(); audio.removeAttribute('src'); try { audio.load(); } catch (e) { } }
    if (url) { URL.revokeObjectURL(url); url = null; }
    setState('none');
  }
  api.countdown = (sec, meta, startGo = false) => { Ntfy.start(sec, meta.notif); return play(sec, [...(startGo ? [goB(0)] : []), ...ticks(sec), ...endB(sec)], meta); };
  api.phases = (phases, meta) => {
    let t = 0; const ev = [];
    phases.forEach((p, i) => { if (p.go) ev.push(goB(t)); t += p.dur; if (i < phases.length - 1) ev.push(...ticks(t)); });
    ev.push(...ticks(t), ...endB(t));
    Ntfy.start(t, meta.notif);
    return play(t, ev, meta);
  };
  api.pause = () => { Ntfy.pause(); if (api.active && audio) { audio.pause(); setState('paused'); } };
  api.resume = () => { Ntfy.resume(); if (api.active && audio) audio.play().then(() => setState('playing')).catch(() => { }); };
  api.stop = stop;
  api.diag = () => lastErr || lastInfo || 'rien lancé pour l\'instant';
  return api;
})();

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
      <p class="muted small" style="text-align:center;margin:12px 0 0">Bips aux 3 dernières secondes, même écran verrouillé. Le temps restant s'affiche sur l'écran de verrouillage.</p></div>`;
    const T = el.querySelector('#cdT'), ring = el.querySelector('#cdRing'), go = el.querySelector('#cdGo');
    const show = ms => { cdLeft = ms; if (!T.isConnected) return; T.textContent = fmt(Math.ceil(ms / 1000) * 1000); setRing(ring, ms / cdTotal); };
    const btn = () => go.textContent = cd && !cd.paused ? 'Pause' : (cd ? 'Reprendre' : 'Démarrer');
    const lock = () => LockAudio.countdown(cdLeft / 1000, { title: '⏱ Minuteur', artist: 'Ma Salle' });
    const start = (withAudio = true) => { Sound.go(); Wake.on(); if (withAudio) lock(); cd = Countdown(cdLeft, { onTick: show, onEnd: () => { cd = null; Wake.off(); cdLeft = cdTotal; if (go.isConnected) { btn(); show(cdTotal); el.querySelector('#cdPh').textContent = 'Terminé !'; } } }); btn(); };
    go.onclick = () => { if (!cd) start(); else if (cd.paused) { cd.resume(); LockAudio.resume(); btn(); } else { cd.pause(); LockAudio.pause(); btn(); } };
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (cd) cd.stop(); cd = null; cdTotal = cdLeft = b.dataset.s * 1000; show(cdLeft); btn(); start(); });
    el.querySelector('#cdPlus').onclick = () => { if (cd) { cd.add(15000); if (!cd.paused) lock(); } else { cdTotal += 15000; show(cdLeft + 15000); } cdTotal = Math.max(cdTotal, cdLeft); };
    el.querySelector('#cdMinus').onclick = () => { if (cd) { cd.add(-15000); if (!cd.paused) lock(); } else if (cdLeft > 15000) { cdTotal -= 15000; show(cdLeft - 15000); } };
    el.querySelector('#cdReset').onclick = () => { if (cd) cd.stop(); cd = null; LockAudio.stop(); cdLeft = cdTotal; show(cdLeft); btn(); Wake.off(); };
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
        LockAudio.phases(ph, { title: `🔥 Intervalles ${c.work}/${c.rest} × ${c.rounds}`, artist: 'Ma Salle' });
        phase('prep', 1);
      } else if (iv.paused) { iv.resume(); LockAudio.resume(); } else { iv.pause(); LockAudio.pause(); }
      draw();
    };
    $('#ivStop').onclick = () => { if (iv) iv.stop(); iv = null; LockAudio.stop(); ivState = null; Wake.off(); save(); $('#ivPh').textContent = 'Prêt'; $('#ivGo').textContent = 'Démarrer'; setRing($('#ivRing'), 1, 'var(--ok)'); };
    draw();
  }

  return { render };
})();
