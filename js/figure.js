/* Moteur de schémas animés : bonhomme en "fil de fer" + accessoires.
   Repère SVG 200x150, sol à y=140. Angles en degrés : 0 = droite, 90 = bas, -90 = haut.
   Le bonhomme regarde vers la droite (vue de profil) sauf si front:true (vue de face). */
(function () {
  const L = { t: 42, head: 14, ua: 24, fa: 22, th: 30, sn: 30, fo: 9 };
  const rad = d => d * Math.PI / 180;
  const dir = (a, l = 1) => [Math.cos(rad(a)) * l, Math.sin(rad(a)) * l];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;

  // Cinématique inverse à 2 segments. s = sens du pli (+1 / -1)
  function ik(root, target, a, b, s) {
    let dx = target[0] - root[0], dy = target[1] - root[1];
    let d = Math.hypot(dx, dy);
    d = Math.max(Math.abs(a - b) + 0.01, Math.min(a + b - 0.01, d));
    const phi = Math.atan2(dy, dx) * 180 / Math.PI;
    const alpha = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * 180 / Math.PI;
    const a1 = phi + s * alpha;
    const joint = add(root, dir(a1, a));
    return [a1, ang(joint, target)];
  }

  // Transforme une description (avec cibles éventuelles) en angles complets
  function resolve(o) {
    const p = Object.assign({ x: 100, y: 80, t: -90, tL: 1 }, o);
    const front = !!p.front;
    const perp = dir(p.t + 90);
    const hip = [p.x, p.y];
    const sh = add(hip, dir(p.t, L.t * p.tL));
    const off = (pt, k) => front ? add(pt, [perp[0] * k, perp[1] * k]) : pt;
    // côté 1 (devant / droite de l'écran), côté 2 (derrière / gauche)
    const sh1 = off(sh, 10), sh2 = off(sh, -10), hp1 = off(hip, 6), hp2 = off(hip, -6);
    const r = { x: p.x, y: p.y, t: p.t, tL: p.tL, front: front ? 1 : 0 };
    const limb = (suffix, s1, h1) => {
      const H = p['hand' + suffix], F = p['foot' + suffix];
      if (H) { [r['ua' + suffix], r['fa' + suffix]] = ik(s1, H, L.ua, L.fa, p['eb' + suffix] ?? 1); }
      else { r['ua' + suffix] = p['ua' + suffix]; r['fa' + suffix] = p['fa' + suffix]; }
      if (F) { [r['th' + suffix], r['sn' + suffix]] = ik(h1, F, L.th, L.sn, p['kb' + suffix] ?? -1); }
      else { r['th' + suffix] = p['th' + suffix]; r['sn' + suffix] = p['sn' + suffix]; }
      r['uaL' + suffix] = p['uaL' + suffix] ?? 1;
      r['faL' + suffix] = p['faL' + suffix] ?? 1;
    };
    limb('', sh1, hp1);
    // valeurs par défaut côté 1
    if (r.ua == null) r.ua = 90; if (r.fa == null) r.fa = r.ua;
    if (r.th == null) r.th = 90; if (r.sn == null) r.sn = r.th;
    // côté 2 : copie (profil) ou miroir (face) si non précisé
    const mir = a => front ? 180 - a : a;
    if (!p.hand2) { if (p.ua2 == null) p.ua2 = mir(r.ua); if (p.fa2 == null) p.fa2 = mir(r.fa); }
    if (!p.foot2) { if (p.th2 == null) p.th2 = mir(r.th); if (p.sn2 == null) p.sn2 = mir(r.sn); }
    limb('2', sh2, hp2);
    r.fo = p.fo ?? (front ? 90 : r.sn - 90);
    r.fo2 = p.fo2 ?? (front ? 90 : r.sn2 - 90);
    return r;
  }

  function joints(r) {
    const front = r.front > 0.5;
    const hip = [r.x, r.y];
    const sh = add(hip, dir(r.t, L.t * r.tL));
    const head = add(sh, dir(r.t, L.head));
    const perp = dir(r.t + 90);
    const off = (pt, k) => front ? add(pt, [perp[0] * k, perp[1] * k]) : pt;
    const J = { hip, sh, head };
    J.sh1 = off(sh, 10); J.sh2 = off(sh, -10); J.hp1 = off(hip, 6); J.hp2 = off(hip, -6);
    J.el = add(J.sh1, dir(r.ua, L.ua * r.uaL)); J.ha = add(J.el, dir(r.fa, L.fa * r.faL));
    J.el2 = add(J.sh2, dir(r.ua2, L.ua * r.uaL2)); J.ha2 = add(J.el2, dir(r.fa2, L.fa * r.faL2));
    J.kn = add(J.hp1, dir(r.th, L.th)); J.ft = add(J.kn, dir(r.sn, L.sn)); J.toe = add(J.ft, dir(r.fo, front ? 3 : L.fo));
    J.kn2 = add(J.hp2, dir(r.th2, L.th)); J.ft2 = add(J.kn2, dir(r.sn2, L.sn)); J.toe2 = add(J.ft2, dir(r.fo2, front ? 3 : L.fo));
    return J;
  }

  const lerp = (a, b, k) => {
    const o = {};
    for (const key in a) o[key] = typeof a[key] === 'number' ? a[key] + (b[key] - a[key]) * k : a[key];
    return o;
  };
  const ease = k => 0.5 - Math.cos(Math.PI * k) / 2;

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const f = n => n.toFixed(1);
  const pt = (J, ref) => Array.isArray(ref) ? ref : J[ref];

  function drawProp(g, pr, J) {
    const c = pr.c || 'var(--prop)';
    switch (pr.t) {
      case 'line': g.appendChild(el('line', { x1: pr.p[0], y1: pr.p[1], x2: pr.p[2], y2: pr.p[3], stroke: c, 'stroke-width': pr.w || 4, 'stroke-linecap': 'round' })); break;
      case 'rect': g.appendChild(el('rect', { x: pr.p[0], y: pr.p[1], width: pr.p[2], height: pr.p[3], rx: pr.r ?? 2, fill: pr.fill || c, transform: pr.rot ? `rotate(${pr.rot} ${pr.p[0]} ${pr.p[1]})` : '' })); break;
      case 'poly': g.appendChild(el('polyline', { points: pr.p.join(' '), fill: 'none', stroke: c, 'stroke-width': pr.w || 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })); break;
      case 'circ': { const p = pt(J, pr.at); g.appendChild(el('circle', { cx: f(p[0]), cy: f(p[1]), r: pr.r || 5, fill: pr.fill || 'none', stroke: c, 'stroke-width': pr.w || 3 })); break; }
      case 'cable': { const a = pt(J, pr.from), b = pt(J, pr.to); g.appendChild(el('line', { x1: f(a[0]), y1: f(a[1]), x2: f(b[0]), y2: f(b[1]), stroke: 'var(--cable)', 'stroke-width': 1.5, 'stroke-dasharray': '3 2' })); g.appendChild(el('circle', { cx: f(a[0]), cy: f(a[1]), r: 4, fill: 'var(--bg2)', stroke: c, 'stroke-width': 2 })); break; }
      case 'db': { const p = pt(J, pr.at); const a = pr.a ?? 0; const v = dir(a, 6); g.appendChild(el('line', { x1: f(p[0] - v[0]), y1: f(p[1] - v[1]), x2: f(p[0] + v[0]), y2: f(p[1] + v[1]), stroke: 'var(--weight)', 'stroke-width': 7, 'stroke-linecap': 'round' })); break; }
      case 'bar': { const p = pt(J, pr.at); const a = pr.a ?? 90; const v = dir(a, pr.len || 9); g.appendChild(el('line', { x1: f(p[0] - v[0]), y1: f(p[1] - v[1]), x2: f(p[0] + v[0]), y2: f(p[1] + v[1]), stroke: 'var(--weight)', 'stroke-width': 3.5, 'stroke-linecap': 'round' })); g.appendChild(el('circle', { cx: f(p[0]), cy: f(p[1]), r: pr.plate || 0, fill: 'var(--weight)' })); break; }
      case 'link': { const a = pt(J, pr.from), b = pt(J, pr.to); g.appendChild(el('line', { x1: f(a[0]), y1: f(a[1]), x2: f(b[0]), y2: f(b[1]), stroke: c, 'stroke-width': pr.w || 4, 'stroke-linecap': 'round' })); break; }
      case 'ball': { const p = pt(J, pr.at); g.appendChild(el('circle', { cx: f(p[0] + (pr.dx || 0)), cy: f(p[1] + (pr.dy || 0)), r: 7, fill: 'var(--weight)' })); break; }
      case 'pad': { const p = pt(J, pr.at); g.appendChild(el('circle', { cx: f(p[0] + (pr.dx || 0)), cy: f(p[1] + (pr.dy || 0)), r: pr.r || 5, fill: 'var(--prop)' })); break; }
      case 'plate': { const p = pt(J, pr.at); const v = dir(pr.a ?? 45, pr.len || 14); g.appendChild(el('line', { x1: f(p[0] - v[0]), y1: f(p[1] - v[1]), x2: f(p[0] + v[0]), y2: f(p[1] + v[1]), stroke: 'var(--prop)', 'stroke-width': 5, 'stroke-linecap': 'round' })); break; }
    }
  }

  function drawFigure(g, J, r) {
    const seg = (a, b, w, cls) => g.appendChild(el('line', { x1: f(a[0]), y1: f(a[1]), x2: f(b[0]), y2: f(b[1]), class: cls, 'stroke-width': w, 'stroke-linecap': 'round' }));
    const front = r.front > 0.5;
    // membres arrière (plus clairs)
    seg(J.hp2, J.kn2, 6, 'limb2'); seg(J.kn2, J.ft2, 5.5, 'limb2'); seg(J.ft2, J.toe2, 4, 'limb2');
    seg(J.sh2, J.el2, 5.5, 'limb2'); seg(J.el2, J.ha2, 5, 'limb2');
    // tronc
    if (front) { seg(J.sh1, J.sh2, 6, 'body'); seg(J.hp1, J.hp2, 6, 'body'); }
    seg(J.hip, J.sh, 8, 'body');
    g.appendChild(el('circle', { cx: f(J.head[0]), cy: f(J.head[1]), r: 7.5, class: 'head' }));
    // membres avant
    seg(J.hp1, J.kn, 6, 'limb'); seg(J.kn, J.ft, 5.5, 'limb'); seg(J.ft, J.toe, 4, 'limb');
    seg(J.sh1, J.el, 5.5, 'limb'); seg(J.el, J.ha, 5, 'limb');
  }

  // Crée un schéma animé dans "container" pour l'exercice "ex"
  function render(container, ex, opts = {}) {
    const frames = (typeof ex.frames === 'function' ? ex.frames() : ex.frames).map(resolve);
    const svg = el('svg', { viewBox: '0 -14 200 164', class: 'fig' });
    svg.appendChild(el('line', { x1: 0, y1: 141, x2: 200, y2: 141, class: 'ground', 'stroke-width': 2 }));
    const back = el('g', {}), body = el('g', {}), front = el('g', {});
    svg.append(back, body, front);
    container.innerHTML = '';
    container.appendChild(svg);
    const dur = ex.dur || (frames.length > 2 ? 650 : 1300);
    const loop = frames.length > 2 && ex.cycle; // cycle = boucle continue (vélo…)
    let start = null, raf = null, alive = true;
    function frameAt(time) {
      if (frames.length === 1) return frames[0];
      let seq = loop ? frames.concat([frames[0]]) : frames.concat(frames.slice(0, -1).reverse());
      const n = seq.length - 1;
      const total = dur * n + (loop ? 0 : 500);
      let tt = time % total;
      if (!loop) { // petite pause en fin de mouvement
        const half = dur * (frames.length - 1);
        if (tt > half && tt < half + 250) return frames[frames.length - 1];
        if (tt >= half + 250) tt -= 250;
        if (tt > dur * n) return frames[0];
      }
      const i = Math.min(n - 1, Math.floor(tt / dur));
      const k = (tt - i * dur) / dur;
      return lerp(seq[i], seq[i + 1], loop ? k : ease(k));
    }
    function draw(r) {
      const J = joints(r);
      back.innerHTML = ''; body.innerHTML = ''; front.innerHTML = '';
      (ex.props || []).forEach(pr => drawProp(pr.front ? front : back, pr, J));
      drawFigure(body, J, r);
    }
    function tick(ts) {
      if (!alive) return;
      if (!svg.isConnected) { alive = false; return; }
      if (start == null) start = ts;
      draw(frameAt(ts - start));
      raf = requestAnimationFrame(tick);
    }
    if (opts.static || frames.length === 1) draw(frames[frames.length > 1 ? frames.length - 1 : 0]);
    else raf = requestAnimationFrame(tick);
    return { stop() { alive = false; cancelAnimationFrame(raf); } };
  }

  window.Figure = { render, resolve, ik };
})();
