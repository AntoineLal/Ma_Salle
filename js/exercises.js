/* Matériel de la salle + bibliothèque d'exercices (avec schémas animés) */
const EQUIPMENT = [
  { id: 'cable', n: 'Poulies vis-à-vis (Cable Crossover Panatta)', i: '🔗' },
  { id: 'lat', n: 'Tirage vertical (Lat Pulldown Panatta)', i: '⬇️' },
  { id: 'row', n: 'Tirage horizontal assis (poulie basse + repose-pieds)', i: '↔️' },
  { id: 'chest', n: 'Presse pectoraux convergente (Fitform)', i: '🏋️' },
  { id: 'bench', n: 'Banc réglable (plat / incliné)', i: '🪑' },
  { id: 'db', n: 'Haltères', i: '💪' },
  { id: 'bar', n: 'Barre EZ / barre + disques', i: '➖' },
  { id: 'legpress', n: 'Presse à cuisses inclinée', i: '🦵' },
  { id: 'legext', n: 'Machine quadriceps / ischios (extension & curl)', i: '🦿' },
  { id: 'hyper', n: 'Banc lombaires (Hoist)', i: '🔙' },
  { id: 'mat', n: 'Tapis de sol', i: '🧘' },
  { id: 'ball', n: 'Médecine-ball', i: '⚫' },
  { id: 'step', n: 'Step', i: '⏏️' },
  { id: 'rower', n: 'Rameur (Concept2)', i: '🚣' },
  { id: 'bike', n: 'Vélo', i: '🚴' },
  { id: 'ellip', n: 'Elliptique / stepper (Precor)', i: '🏃' },
  { id: 'tramp', n: 'Mini-trampoline', i: '🤸' },
];

const GROUPS = {
  pecs: 'Pectoraux', dos: 'Dos', epaules: 'Épaules', biceps: 'Biceps', triceps: 'Triceps',
  quadri: 'Quadriceps', ischios: 'Ischios', fessiers: 'Fessiers', mollets: 'Mollets',
  abdos: 'Abdos / gainage', lombaires: 'Lombaires', cardio: 'Cardio', etirements: 'Étirements',
};

/* ---------- accessoires réutilisables ---------- */
const P_ = {
  benchFlat: [{ t: 'rect', p: [50, 101, 92, 7] }, { t: 'line', p: [60, 108, 60, 140] }, { t: 'line', p: [132, 108, 132, 140] }],
  benchLow: [{ t: 'rect', p: [28, 102, 44, 8] }, { t: 'line', p: [35, 110, 35, 140] }, { t: 'line', p: [65, 110, 65, 140] }],
  benchRow: [{ t: 'rect', p: [40, 110, 90, 6] }, { t: 'line', p: [50, 116, 50, 140] }, { t: 'line', p: [120, 116, 120, 140] }],
  benchIncline: [{ t: 'line', p: [118, 116, 80, 78], w: 7 }, { t: 'line', p: [104, 116, 140, 116], w: 7 }, { t: 'line', p: [118, 118, 118, 140] }],
  seat: (x, y, w = 26) => [{ t: 'rect', p: [x - w / 2, y, w, 6] }, { t: 'line', p: [x, y + 6, x, 140] }],
  tower: x => [{ t: 'line', p: [x, 4, x, 140], w: 5 }],
};
const cat = (...a) => a.flat();

/* Chaque image clé hérite de la précédente (une cible main/pied est
   remplacée si on redonne des angles, et inversement). */
function seq(...frames) {
  const out = [];
  let prev = {};
  for (const f of frames) {
    const o = Object.assign({}, prev);
    for (const s of ['', '2']) {
      if ('ua' + s in f || 'fa' + s in f) delete o['hand' + s];
      if ('hand' + s in f) { delete o['ua' + s]; delete o['fa' + s]; }
      if ('th' + s in f || 'sn' + s in f) delete o['foot' + s];
      if ('foot' + s in f) { delete o['th' + s]; delete o['sn' + s]; }
    }
    Object.assign(o, f);
    out.push(o); prev = o;
  }
  return out;
}

const LB = { x: 118, y: 95, t: 180, th: 30, sn: 100 }; // allongé sur banc
const ST = { x: 100, y: 80, t: -90, foot: [100, 140] }; // debout

const EXERCISES = [
  /* ---------------- PECTORAUX ---------------- */
  {
    id: 'presse_pec', n: 'Développé couché à la presse convergente', g: 'pecs', m: 'Pectoraux, triceps, épaules avant', eq: ['chest'], pat: 'push_h', lvl: 1, compound: true,
    cues: ['Allongé, omoplates serrées et plaquées sur le banc', 'Poignées au niveau du milieu de la poitrine', 'Pousse en expirant sans verrouiller les coudes', 'Redescends lentement (2-3 s)'],
    frames: seq(Object.assign({}, LB, { ua: 95, fa: -90 }), { ua: -90, fa: -90 }),
    props: cat(P_.benchFlat, [{ t: 'link', from: [150, 12], to: 'ha', w: 5 }, { t: 'pad', at: 'ha', r: 4, front: 1 }, { t: 'line', p: [150, 8, 150, 140], w: 5 }]),
  },
  {
    id: 'dc_halteres', n: 'Développé couché haltères', g: 'pecs', m: 'Pectoraux, triceps, épaules avant', eq: ['bench', 'db'], pat: 'push_h', lvl: 1, compound: true,
    cues: ['Pieds au sol, omoplates serrées', 'Coudes à ~45° du buste à la descente', 'Haltères qui se rapprochent en haut', 'Contrôle la descente jusqu\'à l\'étirement des pecs'],
    frames: seq(Object.assign({}, LB, { ua: 95, fa: -90 }), { ua: -90, fa: -90 }),
    props: cat(P_.benchFlat, [{ t: 'db', at: 'ha', a: 0, front: 1 }]),
  },
  {
    id: 'di_halteres', n: 'Développé incliné haltères', g: 'pecs', m: 'Haut des pectoraux, épaules avant', eq: ['bench', 'db'], pat: 'push_h', lvl: 1, compound: true,
    cues: ['Dossier à 30-45°', 'Descends les haltères vers le haut de la poitrine', 'Pousse vers le haut, légèrement vers l\'arrière', 'Garde les fessiers sur le banc'],
    frames: seq({ x: 120, y: 110, t: -135, ua: 100, fa: -60, th: 0, sn: 90 }, { ua: -60, fa: -60 }),
    props: cat(P_.benchIncline, [{ t: 'db', at: 'ha', a: 30, front: 1 }]),
  },
  {
    id: 'ecarte_poulie', n: 'Écarté aux poulies vis-à-vis', g: 'pecs', m: 'Pectoraux', eq: ['cable'], pat: 'push_iso', lvl: 1,
    cues: ['Poulies en position haute, un pas en avant', 'Bras légèrement fléchis, fixes', 'Ramène les mains devant le bas de la poitrine', 'Serre les pecs 1 s puis reviens lentement'],
    frames: seq({ front: 1, x: 100, y: 80, t: -88, ua: -30, fa: -20, foot: [116, 140], foot2: [84, 140] }, { ua: 120, fa: 100 }),
    props: cat(P_.tower(192), P_.tower(8), [{ t: 'cable', from: [188, 14], to: 'ha' }, { t: 'cable', from: [12, 14], to: 'ha2' }]),
  },
  {
    id: 'ecarte_halteres', n: 'Écarté couché haltères', g: 'pecs', m: 'Pectoraux', eq: ['bench', 'db'], pat: 'push_iso', lvl: 2,
    cues: ['Bras tendus au-dessus de la poitrine, coudes un peu fléchis', 'Ouvre les bras sur les côtés en arc de cercle', 'Descends jusqu\'à sentir l\'étirement (pas plus bas que les épaules)', 'Remonte en "serrant un tronc d\'arbre"'],
    frames: seq(Object.assign({}, LB, { ua: 90, fa: 95, uaL: 0.45, faL: 0.5 }), { ua: -90, fa: -90, uaL: 1, faL: 1 }),
    props: cat(P_.benchFlat, [{ t: 'db', at: 'ha', a: 0, front: 1 }]),
  },
  {
    id: 'pompes', n: 'Pompes', g: 'pecs', m: 'Pectoraux, triceps, gainage', eq: ['mat'], pat: 'push_h', lvl: 1, compound: true,
    cues: ['Mains un peu plus larges que les épaules', 'Corps gainé : tête, fesses et talons alignés', 'Poitrine près du sol, coudes à 45°', 'Version facile : sur les genoux'],
    frames: seq({ x: 84, y: 112, t: -25, ua: 90, fa: 90, th: 155, sn: 155 }, { x: 89.5, y: 130.4, t: -7, hand: [122, 140], th: 173, sn: 173 }),
    props: [],
  },
  /* ---------------- DOS ---------------- */
  {
    id: 'tirage_vertical', n: 'Tirage vertical prise large', g: 'dos', m: 'Grand dorsal, biceps', eq: ['lat'], pat: 'pull_v', lvl: 1, compound: true,
    cues: ['Cuisses bloquées sous les boudins', 'Prise large, buste légèrement incliné en arrière', 'Tire la barre vers le haut de la poitrine', 'Pense à "mettre les coudes dans les poches"'],
    frames: seq({ x: 95, y: 110, t: -100, ua: -85, fa: -85, th: 0, sn: 90 }, { ua: 100, fa: -70 }),
    props: cat(P_.seat(92, 113, 34), [{ t: 'circ', at: [119, 100], r: 5, fill: 'var(--prop)' }, { t: 'cable', from: [93, 4], to: 'ha' }, { t: 'bar', at: 'ha', a: 0, len: 12, front: 1 }]),
  },
  {
    id: 'tirage_serre', n: 'Tirage vertical prise serrée (supination)', g: 'dos', m: 'Grand dorsal, biceps', eq: ['lat'], pat: 'pull_v', lvl: 1, compound: true,
    cues: ['Mains écartées largeur d\'épaules, paumes vers toi', 'Poitrine sortie, épaules basses', 'Tire jusqu\'au menton / haut de poitrine', 'Remonte lentement en étirant le dos'],
    frames: seq({ x: 95, y: 110, t: -100, ua: -85, fa: -85, th: 0, sn: 90 }, { ua: 105, fa: -75 }),
    props: cat(P_.seat(92, 113, 34), [{ t: 'circ', at: [119, 100], r: 5, fill: 'var(--prop)' }, { t: 'cable', from: [93, 4], to: 'ha' }, { t: 'bar', at: 'ha', a: 0, len: 6, front: 1 }]),
  },
  {
    id: 'rowing_assis', n: 'Tirage horizontal assis (poignée V)', g: 'dos', m: 'Milieu du dos, grand dorsal, biceps', eq: ['row'], pat: 'pull_h', lvl: 1, compound: true,
    cues: ['Pieds sur le repose-pieds, genoux légèrement fléchis', 'Dos droit, poitrine sortie', 'Tire la poignée vers le nombril en serrant les omoplates', 'Ne balance pas le buste'],
    frames: seq({ x: 70, y: 110, t: -72, ua: 20, fa: 20, foot: [128, 115] }, { t: -95, ua: 150, fa: 0 }),
    props: cat(P_.seat(70, 113, 34), [{ t: 'line', p: [134, 98, 134, 130], w: 5 }, { t: 'cable', from: [168, 112], to: 'ha' }, { t: 'bar', at: 'ha', a: 90, len: 4, front: 1 }]),
  },
  {
    id: 'rowing_haltere', n: 'Rowing unilatéral haltère', g: 'dos', m: 'Grand dorsal, milieu du dos, biceps', eq: ['bench', 'db'], pat: 'pull_h', lvl: 1, compound: true,
    cues: ['Un genou et une main sur le banc, dos plat', 'Tire l\'haltère vers la hanche', 'Coude près du corps', 'Descends en contrôlant, bras tendu'],
    frames: seq({ x: 70, y: 80, t: 10, ua: 90, fa: 90, th: 95, sn: 90, ua2: 120, fa2: 0, th2: 70, sn2: 180 }, { ua: 200, fa: 90 }),
    props: cat(P_.benchRow, [{ t: 'db', at: 'ha', a: 0, front: 1 }]),
  },
  {
    id: 'pullover_poulie', n: 'Pull-over poulie haute bras tendus', g: 'dos', m: 'Grand dorsal', eq: ['cable'], pat: 'pull_v', lvl: 2,
    cues: ['Poulie haute, barre droite ou corde', 'Buste penché, bras quasi tendus', 'Ramène la barre vers les cuisses en arc de cercle', 'Sens le dos travailler, pas les triceps'],
    frames: seq({ x: 90, y: 80, t: -60, ua: -40, fa: -40, th: 95, sn: 85 }, { ua: 95, fa: 95 }),
    props: cat(P_.tower(180), [{ t: 'cable', from: [176, 8], to: 'ha' }, { t: 'bar', at: 'ha', a: 90, len: 5, front: 1 }]),
  },
  {
    id: 'face_pull', n: 'Face pull à la corde', g: 'epaules', m: 'Arrière d\'épaules, haut du dos', eq: ['cable'], pat: 'rear_delt', lvl: 1,
    cues: ['Poulie à hauteur du visage, corde', 'Tire la corde vers le front en écartant les mains', 'Coudes hauts, finis "bras de double biceps"', 'Excellent pour la posture des épaules'],
    frames: seq(Object.assign({}, ST, { ua: -8, fa: -8 }), { ua: -178, uaL: 0.5, fa: -78 }),
    props: cat(P_.tower(184), [{ t: 'cable', from: [180, 30], to: 'ha' }]),
  },
  {
    id: 'lombaires', n: 'Extension lombaire au banc', g: 'lombaires', m: 'Lombaires, fessiers, ischios', eq: ['hyper'], pat: 'lower_back', lvl: 1,
    cues: ['Bassin calé sur le boudin, chevilles bloquées', 'Bras croisés sur la poitrine', 'Descends le buste dos droit', 'Remonte jusqu\'à l\'alignement jambes-buste, pas plus'],
    frames: seq({ x: 100, y: 70, t: 70, ua: 100, fa: -30, th: 135, sn: 135 }, { t: -45, ua: -15, fa: -145 }),
    props: [{ t: 'line', p: [96, 82, 52, 126], w: 5 }, { t: 'line', p: [96, 82, 96, 140], w: 4 }, { t: 'circ', at: [104, 77], r: 6, fill: 'var(--prop)' }, { t: 'pad', at: 'ft', dx: -2, dy: -4, r: 4 }, { t: 'line', p: [40, 140, 120, 140], w: 4 }],
  },
  /* ---------------- ÉPAULES ---------------- */
  {
    id: 'dev_militaire', n: 'Développé épaules haltères assis', g: 'epaules', m: 'Épaules, triceps', eq: ['bench', 'db'], pat: 'push_v', lvl: 1, compound: true,
    cues: ['Dossier vertical, dos collé', 'Haltères à hauteur des oreilles, coudes sous les poignets', 'Pousse au-dessus de la tête sans cambrer', 'Redescends jusqu\'aux oreilles'],
    frames: seq({ front: 1, x: 100, y: 110, t: -90, ua: 0, fa: -90, foot: [126, 140], foot2: [74, 140] }, { ua: -75, fa: -85 }),
    props: [{ t: 'rect', p: [91, 58, 18, 52] }, { t: 'rect', p: [78, 110, 44, 6] }, { t: 'line', p: [100, 116, 100, 140] }, { t: 'db', at: 'ha', a: 90, front: 1 }, { t: 'db', at: 'ha2', a: 90, front: 1 }],
  },
  {
    id: 'elev_lat', n: 'Élévations latérales haltères', g: 'epaules', m: 'Épaules (faisceau latéral)', eq: ['db'], pat: 'side_delt', lvl: 1,
    cues: ['Debout, léger fléchissement des coudes', 'Monte les bras sur les côtés jusqu\'à l\'horizontale', 'Petits doigts légèrement plus hauts que les pouces', 'Charge légère, mouvement lent'],
    frames: seq({ front: 1, x: 100, y: 80, t: -90, ua: 82, fa: 85, foot: [110, 140], foot2: [90, 140] }, { ua: -5, fa: -2 }),
    props: [{ t: 'db', at: 'ha', a: 90, front: 1 }, { t: 'db', at: 'ha2', a: 90, front: 1 }],
  },
  {
    id: 'elev_lat_poulie', n: 'Élévation latérale poulie basse', g: 'epaules', m: 'Épaules (faisceau latéral)', eq: ['cable'], pat: 'side_delt', lvl: 2,
    cues: ['Poulie basse, poignée dans la main opposée', 'Le câble passe devant toi', 'Monte le bras sur le côté jusqu\'à l\'horizontale', 'Tension constante : ne relâche pas en bas'],
    frames: seq({ front: 1, x: 100, y: 80, t: -90, ua: 100, fa: 108, ua2: 95, fa2: 95, foot: [110, 140], foot2: [90, 140] }, { ua: -5, fa: -2 }),
    props: cat(P_.tower(18), [{ t: 'cable', from: [24, 134], to: 'ha' }]),
  },
  {
    id: 'oiseau', n: 'Oiseau buste penché (haltères)', g: 'epaules', m: 'Arrière d\'épaules, haut du dos', eq: ['db'], pat: 'rear_delt', lvl: 1,
    cues: ['Buste penché presque à l\'horizontale, dos plat', 'Bras pendants, coudes légèrement fléchis', 'Écarte les bras sur les côtés', 'Serre les omoplates en haut'],
    frames: seq({ front: 1, tL: 0.45, x: 100, y: 80, t: -90, ua: 88, fa: 88, foot: [110, 140], foot2: [90, 140] }, { ua: -2, fa: 5 }),
    props: [{ t: 'db', at: 'ha', a: 90, front: 1 }, { t: 'db', at: 'ha2', a: 90, front: 1 }],
  },
  /* ---------------- BRAS ---------------- */
  {
    id: 'curl_halteres', n: 'Curl haltères', g: 'biceps', m: 'Biceps', eq: ['db'], pat: 'biceps', lvl: 1,
    cues: ['Coudes collés au corps', 'Monte en tournant la paume vers le haut', 'Pas d\'élan avec le dos', 'Descente lente, bras quasi tendu'],
    frames: seq(Object.assign({}, ST, { ua: 92, fa: 92 }), { ua: 86, fa: -65 }),
    props: [{ t: 'db', at: 'ha', a: 0, front: 1 }],
  },
  {
    id: 'curl_marteau', n: 'Curl marteau', g: 'biceps', m: 'Biceps, avant-bras', eq: ['db'], pat: 'biceps', lvl: 1,
    cues: ['Prise neutre (pouces vers le haut)', 'Coudes fixes le long du corps', 'Monte jusqu\'à l\'épaule', 'Alterne ou fais les deux bras'],
    frames: seq(Object.assign({}, ST, { ua: 92, fa: 92 }), { ua: 86, fa: -65 }),
    props: [{ t: 'db', at: 'ha', a: 90, front: 1 }],
  },
  {
    id: 'curl_poulie', n: 'Curl à la poulie basse', g: 'biceps', m: 'Biceps', eq: ['cable'], pat: 'biceps', lvl: 1,
    cues: ['Poulie basse, barre courte', 'Un petit pas en arrière, coudes fixes', 'Monte la barre vers la poitrine', 'Tension constante grâce au câble'],
    frames: seq(Object.assign({}, ST, { ua: 92, fa: 80 }), { ua: 86, fa: -65 }),
    props: cat(P_.tower(146), [{ t: 'cable', from: [142, 134], to: 'ha' }, { t: 'bar', at: 'ha', a: 90, len: 5, front: 1 }]),
  },
  {
    id: 'curl_ez', n: 'Curl barre EZ', g: 'biceps', m: 'Biceps', eq: ['bar'], pat: 'biceps', lvl: 1,
    cues: ['Prise sur les parties inclinées de la barre', 'Coudes fixes, dos droit', 'Monte sans balancer', 'Descente contrôlée'],
    frames: seq(Object.assign({}, ST, { ua: 92, fa: 92 }), { ua: 86, fa: -65 }),
    props: [{ t: 'bar', at: 'ha', a: 90, len: 4, plate: 7, front: 1 }],
  },
  {
    id: 'triceps_poulie', n: 'Extension triceps poulie haute', g: 'triceps', m: 'Triceps', eq: ['cable'], pat: 'triceps', lvl: 1,
    cues: ['Poulie haute, corde ou barre', 'Coudes collés au corps, ils ne bougent pas', 'Pousse vers le bas jusqu\'à bras tendus', 'Écarte la corde en bas si tu utilises la corde'],
    frames: seq({ x: 100, y: 80, t: -84, foot: [100, 140], ua: 95, fa: -25 }, { fa: 85 }),
    props: cat(P_.tower(132), [{ t: 'cable', from: [128, 6], to: 'ha' }, { t: 'bar', at: 'ha', a: 90, len: 4, front: 1 }]),
  },
  {
    id: 'triceps_nuque', n: 'Extension triceps haltère au-dessus de la tête', g: 'triceps', m: 'Triceps (longue portion)', eq: ['db'], pat: 'triceps', lvl: 1,
    cues: ['Haltère tenu à deux mains derrière la tête', 'Coudes pointés vers le plafond, serrés', 'Tends les bras au-dessus de la tête', 'Peut se faire assis sur le banc'],
    frames: seq(Object.assign({}, ST, { ua: -100, fa: 120 }), { fa: 265 }),
    props: [{ t: 'db', at: 'ha', a: 0, front: 1 }],
  },
  {
    id: 'barre_front', n: 'Barre au front (EZ)', g: 'triceps', m: 'Triceps', eq: ['bench', 'bar'], pat: 'triceps', lvl: 2,
    cues: ['Allongé, barre EZ bras tendus', 'Fléchis seulement les coudes', 'Descends la barre derrière le front', 'Coudes fixes et serrés'],
    frames: seq(Object.assign({}, LB, { ua: -100, fa: 170 }), { fa: 265 }),
    props: cat(P_.benchFlat, [{ t: 'bar', at: 'ha', a: 0, len: 3, plate: 6, front: 1 }]),
  },
  /* ---------------- JAMBES ---------------- */
  {
    id: 'leg_press', n: 'Presse à cuisses inclinée', g: 'quadri', m: 'Quadriceps, fessiers, ischios', eq: ['legpress'], pat: 'squat', lvl: 1, compound: true,
    cues: ['Dos et fessiers bien plaqués au dossier', 'Pieds largeur de hanches au milieu de la plateforme', 'Descends jusqu\'à ~90° aux genoux', 'Pousse avec les talons, ne verrouille pas les genoux'],
    frames: seq({ x: 70, y: 110, t: -135, ua: 70, fa: 20, foot: [95, 86] }, { foot: [113, 68] }),
    props: [{ t: 'line', p: [73, 115, 36, 78], w: 7 }, { t: 'line', p: [60, 138, 176, 22], w: 2 }, { t: 'plate', at: 'ft', a: 45, len: 15, front: 1 }, { t: 'line', p: [60, 116, 60, 140], w: 4 }],
  },
  {
    id: 'mollets_presse', n: 'Mollets à la presse', g: 'mollets', m: 'Mollets', eq: ['legpress'], pat: 'calves', lvl: 1,
    cues: ['Jambes presque tendues', 'Seul l\'avant du pied sur le bas de la plateforme', 'Pousse avec la pointe des pieds au maximum', 'Descends lentement pour bien étirer'],
    frames: seq({ x: 70, y: 110, t: -135, ua: 70, fa: 20, foot: [112, 68], fo: -160 }, { fo: -100 }),
    props: [{ t: 'line', p: [73, 115, 36, 78], w: 7 }, { t: 'line', p: [60, 138, 176, 22], w: 2 }, { t: 'plate', at: 'toe', a: 45, len: 15, front: 1 }],
  },
  {
    id: 'leg_ext', n: 'Leg extension (quadriceps)', g: 'quadri', m: 'Quadriceps', eq: ['legext'], pat: 'quad_iso', lvl: 1,
    cues: ['Genou aligné avec l\'axe de la machine', 'Rouleau au-dessus des chevilles', 'Tends les jambes et marque 1 s en haut', 'Redescends lentement'],
    frames: seq({ x: 90, y: 100, t: -95, ua: 95, fa: 10, th: 0, sn: 92 }, { sn: 3 }),
    props: [{ t: 'rect', p: [72, 103, 50, 7] }, { t: 'rect', p: [77, 52, 7, 50] }, { t: 'line', p: [95, 110, 95, 140] }, { t: 'pad', at: 'ft', dx: 2, dy: -6, r: 5, front: 1 }, { t: 'circ', at: [120, 100], r: 3 }],
  },
  {
    id: 'leg_curl', n: 'Leg curl (ischios)', g: 'ischios', m: 'Ischio-jambiers', eq: ['legext'], pat: 'ham_iso', lvl: 1,
    cues: ['Rouleau sous les mollets, cuisses bloquées', 'Ramène les talons sous le siège', 'Marque 1 s en position fléchie', 'Remonte en contrôlant'],
    frames: seq({ x: 90, y: 100, t: -95, ua: 95, fa: 10, th: 0, sn: 4 }, { sn: 112 }),
    props: [{ t: 'rect', p: [72, 103, 50, 7] }, { t: 'rect', p: [77, 52, 7, 50] }, { t: 'line', p: [95, 110, 95, 140] }, { t: 'pad', at: 'ft', dx: -2, dy: 6, r: 5, front: 1 }, { t: 'circ', at: [116, 91], r: 5, fill: 'var(--prop)' }],
  },
  {
    id: 'goblet', n: 'Squat gobelet (haltère)', g: 'quadri', m: 'Quadriceps, fessiers', eq: ['db'], pat: 'squat', lvl: 1, compound: true,
    cues: ['Haltère tenu contre la poitrine', 'Pieds largeur d\'épaules, pointes légèrement ouvertes', 'Descends en poussant les fesses en arrière, dos droit', 'Genoux dans l\'axe des pieds'],
    frames: seq({ x: 100, y: 80, t: -88, foot: [100, 140], hand: [114, 50] }, { x: 85, y: 108, t: -68, foot: [102, 140], hand: [112, 80] }),
    props: [{ t: 'db', at: 'ha', a: 90, front: 1 }],
  },
  {
    id: 'fentes', n: 'Fentes haltères', g: 'quadri', m: 'Quadriceps, fessiers', eq: ['db'], pat: 'lunge', lvl: 1, compound: true,
    cues: ['Grand pas, buste droit', 'Descends le genou arrière vers le sol', 'Genou avant au-dessus de la cheville', 'Pousse sur le talon avant pour remonter'],
    frames: seq({ x: 100, y: 86, foot: [118, 140], foot2: [72, 140] }, { x: 95, y: 108, foot: [122, 140], foot2: [60, 139] }),
    props: [{ t: 'db', at: 'ha', a: 0, front: 1 }],
  },
  {
    id: 'sdt_roumain', n: 'Soulevé de terre roumain haltères', g: 'ischios', m: 'Ischios, fessiers, lombaires', eq: ['db'], pat: 'hinge', lvl: 2, compound: true,
    cues: ['Genoux légèrement fléchis et fixes', 'Pousse les fesses loin en arrière', 'Haltères qui glissent le long des cuisses', 'Dos plat ! Remonte en serrant les fessiers'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, 140] }, { x: 86, y: 84, t: -22, foot: [100, 140] }),
    props: [{ t: 'db', at: 'ha', a: 0, front: 1 }],
  },
  {
    id: 'step_up', n: 'Montées sur step / banc', g: 'fessiers', m: 'Fessiers, quadriceps', eq: ['step'], pat: 'lunge', lvl: 1, compound: true,
    cues: ['Pose tout le pied sur le step', 'Monte en poussant sur la jambe du dessus', 'Ne t\'aide pas avec la jambe arrière', 'Avec haltères pour plus de difficulté'],
    frames: seq({ x: 82, y: 80, foot: [122, 120], foot2: [82, 140] }, { x: 124, y: 60, foot: [128, 120], foot2: [120, 120] }),
    props: [{ t: 'rect', p: [104, 121, 52, 19], r: 4 }],
  },
  {
    id: 'hip_thrust', n: 'Hip thrust sur banc', g: 'fessiers', m: 'Fessiers, ischios', eq: ['bench', 'db'], pat: 'glute_iso', lvl: 1, compound: true,
    cues: ['Haut du dos sur le banc, haltère/disque sur les hanches', 'Pieds à plat, tibias verticaux en haut', 'Monte le bassin en serrant fort les fessiers', 'Menton rentré, pas de cambrure'],
    frames: seq({ x: 92, y: 128, t: -136, ua: 44, fa: 44, foot: [130, 138] }, { x: 103, y: 98, t: 180, ua: 0, fa: 0 }),
    props: cat(P_.benchLow, [{ t: 'bar', at: 'ha', a: 90, len: 3, plate: 6, front: 1 }]),
  },
  {
    id: 'kickback_poulie', n: 'Kickback fessier poulie basse', g: 'fessiers', m: 'Fessiers', eq: ['cable'], pat: 'glute_iso', lvl: 1,
    cues: ['Sangle de cheville sur la poulie basse', 'Mains sur le montant, buste légèrement penché', 'Pousse la jambe en arrière, jambe presque tendue', 'Ne cambre pas le bas du dos'],
    frames: seq({ x: 100, y: 80, t: -78, ua: 3, fa: 3, th: 92, sn: 92, th2: 90, sn2: 90 }, { th: 140, sn: 125 }),
    props: cat(P_.tower(160), [{ t: 'cable', from: [156, 136], to: 'ft' }]),
  },
  /* ---------------- ABDOS / GAINAGE ---------------- */
  {
    id: 'gainage', n: 'Planche (gainage ventral)', g: 'abdos', m: 'Sangle abdominale', eq: ['mat'], pat: 'core', lvl: 1, type: 'time',
    cues: ['Avant-bras au sol, coudes sous les épaules', 'Corps aligné de la tête aux talons', 'Serre fessiers et abdos, respire calmement', 'Ne laisse pas tomber les hanches'],
    frames: seq({ x: 88.6, y: 125.1, t: -12.4, ua: 90, fa: 0, th: 167.6, sn: 167.6 }),
    props: [],
  },
  {
    id: 'gainage_lat', n: 'Planche latérale', g: 'abdos', m: 'Obliques, sangle abdominale', eq: ['mat'], pat: 'core', lvl: 1, type: 'time', sides: true,
    cues: ['Sur un avant-bras, coude sous l\'épaule', 'Pieds empilés (ou genoux au sol pour simplifier)', 'Bassin haut, corps aligné', 'Fais les deux côtés'],
    frames: seq({ x: 88.6, y: 125.1, t: -12.4, ua: 90, fa: 0, th: 167.6, sn: 167.6, ua2: -95, fa2: -95 }),
    props: [],
  },
  {
    id: 'crunch', n: 'Crunch au sol', g: 'abdos', m: 'Grand droit de l\'abdomen', eq: ['mat'], pat: 'core', lvl: 1,
    cues: ['Allongé, genoux fléchis, pieds au sol', 'Enroule le haut du dos en expirant', 'Bas du dos reste au sol', 'Ne tire pas sur la nuque'],
    frames: seq({ x: 100, y: 132, t: 180, ua: -10, fa: -10, foot: [134, 138] }, { t: 210, ua: -25, fa: -25 }),
    props: [],
  },
  {
    id: 'crunch_poulie', n: 'Crunch à genoux poulie haute', g: 'abdos', m: 'Grand droit de l\'abdomen', eq: ['cable'], pat: 'core', lvl: 2,
    cues: ['À genoux face à la poulie, corde derrière la tête', 'Les hanches ne bougent pas', 'Enroule le buste vers le sol en expirant', 'Coudes vers les genoux'],
    frames: seq({ x: 100, y: 108, t: -80, ua: -30, fa: 160, th: 90, sn: 180 }, { t: 25, ua: 45, fa: 200 }),
    props: cat(P_.tower(118), [{ t: 'cable', from: [114, 6], to: 'ha' }]),
  },
  {
    id: 'releve_jambes', n: 'Relevé de jambes allongé', g: 'abdos', m: 'Bas des abdos', eq: ['mat'], pat: 'core', lvl: 2,
    cues: ['Allongé, mains sous les fesses', 'Jambes tendues (ou fléchies pour simplifier)', 'Monte les jambes à la verticale', 'Redescends sans toucher le sol, dos plaqué'],
    frames: seq({ x: 90, y: 134, t: 180, ua: 0, fa: 0, th: -4, sn: -4 }, { th: -88, sn: -88 }),
    props: [],
  },
  {
    id: 'russian_twist', n: 'Russian twist (médecine-ball)', g: 'abdos', m: 'Obliques', eq: ['mat', 'ball'], pat: 'core', lvl: 2,
    cues: ['Assis, buste incliné en arrière, dos droit', 'Pieds au sol (ou décollés si avancé)', 'Tourne le buste pour poser le ballon d\'un côté puis de l\'autre', 'Le regard suit le ballon'],
    frames: seq({ front: 1, tL: 0.85, x: 100, y: 128, t: -75, hand: [140, 116], hand2: [132, 108], foot: [128, 138], foot2: [72, 138] }, { t: -105, hand: [68, 108], hand2: [60, 116] }),
    props: [{ t: 'ball', at: 'ha', dx: -3, front: 1 }],
  },
  {
    id: 'dead_bug', n: 'Dead bug', g: 'abdos', m: 'Sangle abdominale profonde', eq: ['mat'], pat: 'core', lvl: 1,
    cues: ['Sur le dos, bras vers le plafond, genoux à 90°', 'Bas du dos plaqué au sol', 'Tends un bras en arrière et la jambe opposée', 'Alterne lentement les côtés'],
    frames: seq({ x: 100, y: 132, t: 180, ua: -90, fa: -90, th: -90, sn: 0, ua2: -90, fa2: -90, th2: -90, sn2: 0 }, { ua: -170, fa: -175, th2: -12, sn2: -12 }),
    props: [],
  },
  {
    id: 'woodchop', n: 'Rotation buste à la poulie (woodchopper)', g: 'abdos', m: 'Obliques, gainage', eq: ['cable'], pat: 'core', lvl: 2, sides: true,
    cues: ['Poulie haute, de profil, poignée à deux mains', 'Bras tendus, tire en diagonale vers la hanche opposée', 'Pivote le buste et le pied arrière', 'Fais les deux côtés'],
    frames: seq({ front: 1, x: 100, y: 80, t: -98, ua: -140, fa: -140, ua2: -130, fa2: -135, foot: [116, 140], foot2: [84, 140] },
      { t: -90, ua: -50, fa: -50, uaL: 0.3, faL: 0.3, ua2: -60, fa2: -60, uaL2: 0.3, faL2: 0.3 },
      { t: -82, ua: 50, fa: 50, ua2: 62, fa2: 56, uaL: 1, faL: 1, uaL2: 1, faL2: 1 }),
    props: cat(P_.tower(10), [{ t: 'cable', from: [14, 8], to: 'ha' }]),
  },
  /* ---------------- CARDIO ---------------- */
  {
    id: 'rameur', n: 'Rameur', g: 'cardio', m: 'Cardio, dos, jambes', eq: ['rower'], pat: 'cardio', lvl: 1, type: 'cardio', dur: 900,
    cues: ['Ordre : jambes → buste → bras', 'Retour : bras → buste → jambes', 'Dos droit, ne tire pas avec les bras en premier', 'Résistance (damper) entre 3 et 6'],
    frames: seq({ x: 90, y: 120, t: -60, ua: 10, fa: 10, foot: [130, 120] }, { x: 72, y: 120, t: -110, ua: 120, fa: -10 }),
    props: [{ t: 'line', p: [40, 127, 140, 127], w: 4 }, { t: 'pad', at: 'hip', dy: 4, r: 5 }, { t: 'circ', at: [162, 108], r: 15 }, { t: 'cable', from: [150, 108], to: 'ha' }, { t: 'line', p: [137, 108, 137, 128], w: 4 }, { t: 'line', p: [45, 127, 45, 140] }, { t: 'line', p: [150, 122, 150, 140] }],
  },
  {
    id: 'velo', n: 'Vélo', g: 'cardio', m: 'Cardio, jambes', eq: ['bike'], pat: 'cardio', lvl: 1, type: 'cardio', cycle: true, dur: 160,
    cues: ['Selle à hauteur de hanche (jambe presque tendue en bas)', 'Cadence 80-95 tours/min', 'Dos droit, épaules relâchées', 'Monte la résistance pour les intervalles'],
    frames: () => Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4, c = [118, 118], r = 13;
      return { x: 92, y: 80, t: -68, hand: [140, 54], foot: [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], foot2: [c[0] - r * Math.cos(a), c[1] - r * Math.sin(a)] };
    }),
    props: [{ t: 'rect', p: [80, 81, 22, 5] }, { t: 'poly', p: ['92,86', '118,118', '144,56'] }, { t: 'line', p: [138, 56, 150, 54], w: 4 }, { t: 'circ', at: [118, 118], r: 13, w: 1.5 }, { t: 'line', p: [70, 140, 160, 140], w: 5 }, { t: 'line', p: [118, 118, 118, 140], w: 4 }],
  },
  {
    id: 'elliptique', n: 'Elliptique / stepper', g: 'cardio', m: 'Cardio, jambes, bras', eq: ['ellip'], pat: 'cardio', lvl: 1, type: 'cardio', cycle: true, dur: 200,
    cues: ['Buste droit, regard devant', 'Pousse et tire avec les bras', 'Talons à plat sur les pédales', 'Varie la résistance / l\'inclinaison'],
    frames: () => Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4;
      return { x: 100, y: 72, t: -88, hand: [128 + 9 * Math.cos(a), 62], hand2: [128 - 9 * Math.cos(a), 62], foot: [108 + 18 * Math.cos(a), 128 + 5 * Math.sin(a)], foot2: [108 - 18 * Math.cos(a), 128 - 5 * Math.sin(a)] };
    }),
    props: [{ t: 'link', from: [150, 134], to: 'ha', w: 3 }, { t: 'line', p: [60, 140, 160, 140], w: 5 }, { t: 'line', p: [150, 140, 150, 50], w: 4 }],
  },
  {
    id: 'trampoline', n: 'Mini-trampoline', g: 'cardio', m: 'Cardio, mollets, gainage', eq: ['tramp'], pat: 'hiit', lvl: 1, type: 'time', dur: 380,
    cues: ['Rebonds légers sur l\'avant du pied', 'Gainage actif, bras qui accompagnent', 'Variantes : jumping jacks, montées de genoux', 'Idéal en échauffement ou en intervalles'],
    frames: seq({ x: 100, y: 75, t: -90, foot: [100, 127], ua: 70, fa: 50 }, { y: 62, foot: [100, 121], ua: -70, fa: -80 }),
    props: [{ t: 'line', p: [68, 128, 132, 128], w: 4 }, { t: 'line', p: [74, 128, 70, 140], w: 3 }, { t: 'line', p: [126, 128, 130, 140], w: 3 }],
  },
  {
    id: 'mountain', n: 'Mountain climbers', g: 'cardio', m: 'Cardio, abdos, épaules', eq: ['mat'], pat: 'hiit', lvl: 1, type: 'time', dur: 320,
    cues: ['Position de pompe, mains sous les épaules', 'Ramène un genou vers la poitrine puis l\'autre, vite', 'Hanches basses et stables', 'Respire en rythme'],
    frames: seq({ x: 84, y: 112, t: -25, ua: 90, fa: 90, foot: [30, 138], foot2: [100, 132] }, { foot: [100, 132], foot2: [30, 138] }),
    props: [],
  },
  {
    id: 'burpees', n: 'Burpees', g: 'cardio', m: 'Corps entier, cardio', eq: ['mat'], pat: 'hiit', lvl: 2, type: 'time', cycle: true, dur: 420,
    cues: ['Squat, mains au sol', 'Saute les pieds en arrière (planche)', 'Ramène les pieds, puis saute bras en l\'air', 'Version facile : sans saut et en marchant les pieds'],
    frames: seq(Object.assign({}, ST, { ua: 90, fa: 90 }), { x: 92, y: 112, t: -45, foot: [102, 140], hand: [126, 140] },
      { x: 84, y: 112, t: -25, ua: 90, fa: 90, foot: [30, 138] }, { x: 92, y: 112, t: -45, foot: [102, 140], hand: [126, 140] },
      { x: 100, y: 66, t: -90, foot: [100, 126], ua: -100, fa: -95 }),
    props: [],
  },
  {
    id: 'slam', n: 'Medicine-ball slam', g: 'cardio', m: 'Corps entier, cardio', eq: ['ball'], pat: 'hiit', lvl: 1, type: 'time', dur: 500,
    cues: ['Ballon au-dessus de la tête, bras tendus', 'Lance-le violemment au sol devant toi', 'Fléchis les jambes en lançant', 'Ramasse dos droit (squat)'],
    frames: seq(Object.assign({}, ST, { ua: -95, fa: -95 }), { x: 95, y: 100, t: -50, foot: [102, 140], hand: [136, 128] }),
    props: [{ t: 'ball', at: 'ha', dy: -5, front: 1 }],
  },
];
