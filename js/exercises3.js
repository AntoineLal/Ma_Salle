/* Exercices supplémentaires — partie 2 : AVEC POIDS (haltères, barre, poulies, machines, ballon) */
const DBH = (at = 'ha', a = 0) => ({ t: 'db', at, a, front: 1 });
const BARH = (at = 'ha') => ({ t: 'bar', at, a: 90, len: 3, plate: 7, front: 1 });
const SEATED_BENCH = [{ t: 'rect', p: [72, 114, 40, 6] }, { t: 'line', p: [78, 120, 78, GR] }, { t: 'line', p: [106, 120, 106, GR] }];
const LUNGE_R = { x: 100, y: 112, foot: [130, GR], foot2: [64, 138], kb: -1, kb2: 1 };
const LUNGE_L = { x: 100, y: 112, foot: [64, 138], foot2: [130, GR], kb: 1, kb2: -1 };

EXERCISES.push(
  /* -------- JAMBES / FESSIERS -------- */
  {
    id: 'bulgare_db', n: 'Squat bulgare aux haltères', g: 'quadri', m: 'Quadriceps, fessiers', eq: ['bench', 'db'], pat: 'lunge', lvl: 2, compound: true,
    cues: ['Pied arrière sur le banc, haltères le long du corps', 'Pied avant assez loin pour que le genou reste au-dessus de la cheville', 'Descends à la verticale', 'Pousse sur le talon avant, fais les deux côtés'],
    frames: seq({ x: 100, y: 84, t: -88, foot: [124, GR], foot2: [48, 108], kb2: 1 }, { y: 112, t: -80 }),
    props: [{ t: 'rect', p: [28, 108, 38, 6] }, { t: 'line', p: [34, 114, 34, GR] }, { t: 'line', p: [60, 114, 60, GR] }, DBH('ha', 90)],
  },
  {
    id: 'fentes_marchees_db', n: 'Fentes marchées aux haltères', g: 'quadri', m: 'Quadriceps, fessiers', eq: ['db'], pat: 'lunge', lvl: 2, compound: true, dur: 700,
    cues: ['Haltères le long du corps, buste droit', 'Avance en grande fente, genou arrière près du sol', 'Rejoins le pied avant et enchaîne de l\'autre côté', 'Prévois un couloir d\'environ 8 pas'],
    frames: seq(LUNGE_R, { x: 100, y: 80, foot: [100, GR], foot2: [100, GR], kb: -1, kb2: -1 }, LUNGE_L),
    props: [DBH('ha', 90)],
  },
  {
    id: 'squat_sumo_db', n: 'Squat sumo à l\'haltère', g: 'fessiers', m: 'Fessiers, adducteurs, quadriceps', eq: ['db'], pat: 'squat', lvl: 1, compound: true,
    cues: ['Pieds écartés, pointes ouvertes à 45°', 'Haltère tenu à deux mains, bras tendus', 'Descends droit entre les jambes, dos long', 'Pousse le sol et serre les fessiers'],
    frames: seq({ front: 1, x: 100, y: 87, t: -90, foot: [130, GR], foot2: [70, GR], hand: [97, 104], hand2: [103, 104] }, { y: 108, kb: -1, kb2: 1, hand: [97, 118], hand2: [103, 118] }),
    props: [DBH('ha', 0)],
  },
  {
    id: 'sdt_barre', n: 'Soulevé de terre roumain à la barre', g: 'ischios', m: 'Ischios, fessiers, lombaires', eq: ['bar'], pat: 'hinge', lvl: 2, compound: true,
    cues: ['Barre contre les cuisses, genoux légèrement fléchis', 'Pousse les fesses loin en arrière, barre qui glisse sur les jambes', 'Dos plat, descends sous les genoux', 'Remonte en serrant les fessiers'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR] }, { x: 86, y: 84, t: -22 }),
    props: [BARH()],
  },
  {
    id: 'sdt_uni_db', n: 'Soulevé de terre unijambiste (haltère)', g: 'ischios', m: 'Ischios, fessiers, équilibre', eq: ['db'], pat: 'hinge', lvl: 2, sides: true,
    cues: ['Haltère dans la main opposée à la jambe d\'appui', 'Penche le buste en envoyant l\'autre jambe en arrière', 'Dos plat, bassin face au sol', 'Remonte en serrant le fessier'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [100, GR] }, { x: 100, y: 82, t: -5, th2: 185, sn2: 185 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'pont_db', n: 'Pont fessier lesté (haltère)', g: 'fessiers', m: 'Fessiers, ischios', eq: ['mat', 'db'], pat: 'glute_iso', lvl: 1,
    cues: ['Allongé, haltère posé sur les hanches (tenu à deux mains)', 'Pousse sur les talons et monte le bassin', 'Serre les fessiers 2 s en haut', 'Redescends sans poser complètement'],
    frames: seq(lie({ foot: [134, 138], ua: 5, fa: 5 }), { x: 104, y: 114, t: 156 }),
    props: [{ t: 'bar', at: 'hip', a: 90, len: 4, plate: 6, front: 1 }],
  },
  {
    id: 'mollets_db', n: 'Mollets debout aux haltères', g: 'mollets', m: 'Mollets', eq: ['db'], pat: 'calves', lvl: 1,
    cues: ['Un haltère dans chaque main, bras tendus', 'Monte haut sur la pointe des pieds', 'Marque 1 s en haut', 'Descends lentement (sur une marche pour plus d\'amplitude)'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [100, GR] }, { y: 72, foot: [100, 132], foot2: [100, 132], fo: 72, fo2: 72 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'mollets_uni_db', n: 'Mollets unijambistes lestés', g: 'mollets', m: 'Mollets', eq: ['db'], pat: 'calves', lvl: 2, sides: true,
    cues: ['Haltère dans une main, l\'autre main sur un mur', 'Un pied relevé derrière', 'Monte haut, descends lentement', 'Fais les deux côtés'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [78, 112], ua: 60, fa: 5, ua2: 90, fa2: 90 }, { y: 72, foot: [100, 132], fo: 72 }),
    props: [WALL(150, 30), DBH('ha2', 90)],
  },
  {
    id: 'leg_press_haut', n: 'Presse à cuisses pieds hauts (fessiers)', g: 'fessiers', m: 'Fessiers, ischios', eq: ['legpress'], pat: 'glute_iso', lvl: 1, compound: true,
    cues: ['Pieds hauts sur la plateforme, écartés largeur de hanches', 'Descends profond, genoux alignés avec les pieds', 'Pousse avec les talons', 'Bassin plaqué au dossier'],
    frames: seq({ x: 70, y: 110, t: -135, ua: 70, fa: 20, foot: [104, 78] }, { foot: [121, 60] }),
    props: [{ t: 'line', p: [73, 115, 36, 78], w: 7 }, { t: 'line', p: [60, 138, 176, 22], w: 2 }, { t: 'plate', at: 'ft', a: 45, len: 15, front: 1 }, { t: 'line', p: [60, 116, 60, GR], w: 4 }],
  },
  {
    id: 'leg_press_uni', n: 'Presse à cuisses unilatérale', g: 'quadri', m: 'Quadriceps, fessiers (une jambe)', eq: ['legpress'], pat: 'quad_iso', lvl: 2, compound: true, sides: true,
    cues: ['Un seul pied au centre de la plateforme', 'Descends à 90° sans décoller le bassin', 'Pousse sans verrouiller le genou', 'Charge légère, fais les deux côtés'],
    frames: seq({ x: 70, y: 110, t: -135, ua: 70, fa: 20, foot: [95, 86], foot2: [70, 92] }, { foot: [113, 68] }),
    props: [{ t: 'line', p: [73, 115, 36, 78], w: 7 }, { t: 'line', p: [60, 138, 176, 22], w: 2 }, { t: 'plate', at: 'ft', a: 45, len: 15, front: 1 }, { t: 'line', p: [60, 116, 60, GR], w: 4 }],
  },
  {
    id: 'thruster', n: 'Thruster aux haltères (squat + développé)', g: 'quadri', m: 'Corps entier : cuisses, épaules, gainage', eq: ['db'], pat: 'squat', lvl: 2, compound: true,
    cues: ['Haltères sur les épaules, coudes devant', 'Descends en squat, dos droit', 'Remonte en explosant et enchaîne en poussant au-dessus de la tête', 'Redescends les haltères aux épaules pour la répétition suivante'],
    frames: seq({ x: 85, y: 108, t: -68, foot: [102, GR], hand: [116, 64] }, { x: 100, y: 80, t: -90, foot: [100, GR], ua: -90, fa: -90 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'swing_db', n: 'Swing à l\'haltère', g: 'fessiers', m: 'Fessiers, ischios, dos, cardio', eq: ['db'], pat: 'hinge', lvl: 2, compound: true, dur: 800,
    cues: ['Haltère tenu à deux mains par une extrémité', 'Charnière de hanche : balance-le entre les jambes', 'Les hanches poussent vers l\'avant, les bras ne font que suivre', 'Termine debout, fessiers serrés, bras à l\'horizontale'],
    frames: seq({ x: 86, y: 84, t: -25, foot: [100, GR], hand: [106, 112] }, { x: 100, y: 80, t: -90, foot: [100, GR], ua: 0, fa: 0 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'good_morning_barre', n: 'Good morning à la barre', g: 'lombaires', m: 'Lombaires, ischios, fessiers', eq: ['bar'], pat: 'lower_back', lvl: 2,
    cues: ['Barre légère posée sur le haut du dos, pas sur la nuque', 'Pousse les fesses en arrière, buste qui s\'incline dos plat', 'Descends jusqu\'à sentir l\'étirement des ischios', 'Remonte en serrant les fessiers'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], ua: -120, fa: -50 }, { x: 84, y: 84, t: -28 }),
    props: [BARH('sh')],
  },
  /* -------- DOS -------- */
  {
    id: 'rowing_ez', n: 'Rowing buste penché à la barre', g: 'dos', m: 'Dos épais, grand dorsal, biceps', eq: ['bar'], pat: 'pull_h', lvl: 2, compound: true,
    cues: ['Buste penché à ~45°, dos plat, genoux souples', 'Tire la barre vers le nombril', 'Serre les omoplates en haut', 'Redescends bras tendus en contrôlant'],
    frames: seq({ x: 90, y: 82, t: -30, foot: [100, GR], hand: [128, 107], eb: -1 }, { hand: [114, 84] }),
    props: [BARH()],
  },
  {
    id: 'tirage_une_main', n: 'Tirage poulie basse à une main', g: 'dos', m: 'Dos, grand dorsal, biceps', eq: ['cable'], pat: 'pull_h', lvl: 1, compound: true, sides: true,
    cues: ['Poulie à hauteur de taille, un pied en avant', 'Tire la poignée vers la hanche, coude près du corps', 'Serre l\'omoplate, ne tourne pas le buste', 'Reviens lentement bras tendu'],
    frames: seq({ x: 100, y: 80, t: -84, foot: [114, GR], foot2: [86, GR], hand: [136, 62] }, { hand: [104, 64] }),
    props: cat(P_.tower(176), [{ t: 'cable', from: [172, 60], to: 'ha' }]),
  },
  {
    id: 'shrugs_db', n: 'Haussements d\'épaules (shrugs)', g: 'dos', m: 'Trapèzes', eq: ['db'], pat: 'rear_delt', lvl: 1,
    cues: ['Haltères le long du corps, bras tendus', 'Monte les épaules vers les oreilles', 'Marque 1 s en haut sans rouler les épaules', 'Redescends lentement'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], ua: 90, fa: 90 }, { tL: 1.14 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'pullover_db', n: 'Pull-over à l\'haltère', g: 'dos', m: 'Grand dorsal, pectoraux, serratus', eq: ['bench', 'db'], pat: 'pull_v', lvl: 2,
    cues: ['Allongé en travers du banc, haltère tenu à deux mains', 'Bras presque tendus, descends l\'haltère derrière la tête', 'Remonte en arc de cercle jusqu\'au-dessus de la poitrine', 'Garde les hanches basses, côtes serrées'],
    frames: seq({ x: 118, y: 95, t: 180, th: 30, sn: 100, ua: 160, fa: 160 }, { ua: 270, fa: 270 }),
    props: cat(P_.benchFlat, [DBH('ha', 0)]),
  },
  /* -------- PECTORAUX -------- */
  {
    id: 'floor_press', n: 'Développé couché au sol (haltères)', g: 'pecs', m: 'Pectoraux, triceps', eq: ['mat', 'db'], pat: 'push_h', lvl: 1, compound: true,
    cues: ['Allongé au sol, genoux fléchis, haltères au-dessus de la poitrine', 'Descends jusqu\'à ce que les coudes touchent le sol', 'Marque une pause, puis pousse', 'Idéal quand le banc est pris'],
    frames: seq(lie({ foot: [134, 138], ua: 12, fa: -90 }), { ua: -90, fa: -90 }),
    props: [DBH('ha', 0)],
  },
  {
    id: 'dc_serre_db', n: 'Développé haltères prise neutre serrée', g: 'triceps', m: 'Triceps, pectoraux', eq: ['bench', 'db'], pat: 'triceps', lvl: 1, compound: true,
    cues: ['Allongé sur le banc, haltères collés l\'un à l\'autre, paumes face à face', 'Coudes le long du corps', 'Pousse en gardant les haltères serrés', 'Descends lentement jusqu\'à la poitrine'],
    frames: seq(Object.assign({}, LB, { ua: 95, fa: -90 }), { ua: -90, fa: -90 }),
    props: cat(P_.benchFlat, [DBH('ha', 90)]),
  },
  /* -------- ÉPAULES -------- */
  {
    id: 'arnold', n: 'Développé Arnold', g: 'epaules', m: 'Épaules (3 faisceaux)', eq: ['bench', 'db'], pat: 'push_v', lvl: 2, compound: true,
    cues: ['Assis dos droit, haltères devant le menton, paumes vers toi', 'Monte en tournant les paumes vers l\'avant', 'Termine bras tendus au-dessus de la tête', 'Redescends en inversant la rotation'],
    frames: seq({ front: 1, x: 100, y: 110, t: -90, ua: 70, fa: -115, foot: [126, GR], foot2: [74, GR], kb: -1, kb2: 1 }, { ua: -72, fa: -85 }),
    props: [{ t: 'rect', p: [91, 58, 18, 52] }, { t: 'rect', p: [78, 110, 44, 6] }, { t: 'line', p: [100, 116, 100, GR] }, DBH('ha', 90), DBH('ha2', 90)],
  },
  {
    id: 'dev_uni', n: 'Développé épaules unilatéral debout', g: 'epaules', m: 'Épaules, gainage', eq: ['db'], pat: 'push_v', lvl: 1, compound: true, sides: true,
    cues: ['Debout, haltère à hauteur d\'épaule, abdos serrés', 'Pousse au-dessus de la tête sans pencher le buste', 'Redescends lentement à l\'épaule', 'Change de bras'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], ua: 60, fa: -100, ua2: 90, fa2: 90 }, { ua: -90, fa: -90 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'push_press', n: 'Push press aux haltères', g: 'epaules', m: 'Épaules, triceps, jambes (explosif)', eq: ['db'], pat: 'push_v', lvl: 2, compound: true, dur: 600,
    cues: ['Haltères aux épaules, pieds largeur de hanches', 'Fléchis légèrement les genoux', 'Explose avec les jambes et pousse les haltères en l\'air', 'Redescends contrôlé aux épaules'],
    frames: seq({ x: 100, y: 90, t: -90, foot: [100, GR], ua: 55, fa: -105 }, { y: 80, ua: -90, fa: -90 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'elev_front', n: 'Élévations frontales haltères', g: 'epaules', m: 'Épaules (faisceau avant)', eq: ['db'], pat: 'side_delt', lvl: 1,
    cues: ['Haltères devant les cuisses, bras presque tendus', 'Monte un bras (ou les deux) jusqu\'à l\'horizontale', 'Ne balance pas le buste', 'Redescends lentement'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], ua: 88, fa: 88 }, { ua: 0, fa: 0 }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'elev_front_poulie', n: 'Élévation frontale poulie basse', g: 'epaules', m: 'Épaules (faisceau avant)', eq: ['cable'], pat: 'side_delt', lvl: 1,
    cues: ['Dos à la poulie basse, poignée entre les jambes ou sur le côté', 'Lève le bras devant toi jusqu\'à l\'horizontale', 'Tension continue grâce au câble', 'Contrôle la descente'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], ua: 100, fa: 100 }, { ua: 2, fa: 2 }),
    props: cat(P_.tower(18), [{ t: 'cable', from: [22, 134], to: 'ha' }]),
  },
  {
    id: 'rowing_menton', n: 'Rowing menton (barre EZ)', g: 'epaules', m: 'Épaules latérales, trapèzes', eq: ['bar'], pat: 'side_delt', lvl: 2,
    cues: ['Barre devant les cuisses, mains un peu plus larges que les épaules', 'Monte la barre le long du corps jusqu\'à la poitrine', 'Les coudes montent plus haut que les mains', 'Redescends lentement'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], hand: [112, 80], eb: -1 }, { hand: [112, 50] }),
    props: [BARH()],
  },
  /* -------- BRAS -------- */
  {
    id: 'curl_concentre', n: 'Curl concentré (assis)', g: 'biceps', m: 'Biceps (pic)', eq: ['bench', 'db'], pat: 'biceps', lvl: 1, sides: true,
    cues: ['Assis, coude contre l\'intérieur de la cuisse', 'Monte l\'haltère vers l\'épaule en tournant la paume', 'Contracte fort en haut', 'Descends bras presque tendu'],
    frames: seq({ x: 95, y: 112, t: -65, th: -5, sn: 95, ua: 78, fa: 80 }, { fa: -70 }),
    props: cat(SEATED_BENCH, [DBH('ha', 90)]),
  },
  {
    id: 'curl_incline', n: 'Curl incliné aux haltères', g: 'biceps', m: 'Biceps (longue portion, étirement)', eq: ['bench', 'db'], pat: 'biceps', lvl: 2,
    cues: ['Banc incliné à 45°, bras pendants derrière le corps', 'Monte les haltères sans avancer les coudes', 'Étirement maximal en bas', 'Charge modérée'],
    frames: seq({ x: 120, y: 110, t: -135, th: 0, sn: 90, ua: 94, fa: 94 }, { fa: -35 }),
    props: cat(P_.benchIncline, [DBH('ha', 90)]),
  },
  {
    id: 'curl_inverse_ez', n: 'Curl inversé (barre EZ)', g: 'biceps', m: 'Avant-bras, brachial, biceps', eq: ['bar'], pat: 'biceps', lvl: 2,
    cues: ['Prise pronation (paumes vers le bas)', 'Coudes collés, dos droit', 'Monte la barre sans casser les poignets', 'Charge plus légère qu\'un curl normal'],
    frames: seq(Object.assign({}, ST, { ua: 92, fa: 92 }), { ua: 86, fa: -65 }),
    props: [BARH()],
  },
  {
    id: 'curl_haute_poulie', n: 'Curl poulies hautes (double biceps)', g: 'biceps', m: 'Biceps (pic)', eq: ['cable'], pat: 'biceps', lvl: 1,
    cues: ['Poulies hautes, au centre entre les deux colonnes', 'Bras écartés à hauteur d\'épaules', 'Ramène les mains vers les oreilles en "double biceps"', 'Coudes immobiles'],
    frames: seq({ front: 1, x: 100, y: 80, t: -90, foot: [106, GR], foot2: [94, GR], ua: -14, fa: -14 }, { fa: -125 }),
    props: cat(P_.tower(192), P_.tower(8), [{ t: 'cable', from: [188, 14], to: 'ha' }, { t: 'cable', from: [12, 14], to: 'ha2' }]),
  },
  {
    id: 'kickback_triceps', n: 'Kickback triceps à l\'haltère', g: 'triceps', m: 'Triceps', eq: ['bench', 'db'], pat: 'triceps', lvl: 1, sides: true,
    cues: ['Un genou et une main sur le banc, dos plat', 'Coude collé au corps, haut du bras parallèle au sol', 'Tends l\'avant-bras vers l\'arrière', 'Charge légère, contrôle'],
    frames: seq({ x: 70, y: 80, t: 10, ua: 185, fa: 90, th: 95, sn: 90, ua2: 120, fa2: 0, th2: 70, sn2: 180 }, { fa: 178 }),
    props: cat(P_.benchRow, [DBH('ha', 90)]),
  },
  {
    id: 'triceps_nuque_poulie', n: 'Extension triceps nuque (poulie)', g: 'triceps', m: 'Triceps (longue portion)', eq: ['cable'], pat: 'triceps', lvl: 1,
    cues: ['Dos à la poulie basse, corde tenue derrière la tête', 'Coudes pointés vers le plafond, serrés', 'Tends les bras au-dessus de la tête', 'Ne cambre pas'],
    frames: seq(Object.assign({}, ST, { ua: -100, fa: 120 }), { fa: 265 }),
    props: cat(P_.tower(20), [{ t: 'cable', from: [24, 132], to: 'ha' }]),
  },
  /* -------- ABDOS / DIVERS -------- */
  {
    id: 'crunch_lestes', n: 'Crunch lesté (haltère sur la poitrine)', g: 'abdos', m: 'Abdominaux', eq: ['mat', 'db'], pat: 'core', lvl: 2,
    cues: ['Allongé, genoux fléchis, haltère tenu contre la poitrine', 'Enroule le haut du dos vers les genoux', 'Expire en montant', 'Redescends sans relâcher'],
    frames: seq(lie({ foot: [134, 138], ua: 60, fa: -120 }), { t: 212 }),
    props: [DBH('sh', 90)],
  },
  {
    id: 'farmer_walk', n: 'Marche du fermier (haltères)', g: 'abdos', m: 'Gainage, trapèzes, avant-bras, grip', eq: ['db'], pat: 'core', lvl: 1, type: 'time', dur: 500,
    cues: ['Un haltère lourd dans chaque main, bras tendus', 'Épaules basses, poitrine ouverte', 'Marche d\'un pas régulier sans te pencher', 'Parcours un couloir ou marche sur place'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [112, GR], foot2: [88, GR], ua: 90, fa: 90 }, { foot: [88, GR], foot2: [112, GR] }),
    props: [DBH('ha', 90)],
  },
  {
    id: 'pull_through', n: 'Pull-through à la poulie basse', g: 'fessiers', m: 'Fessiers, ischios, lombaires', eq: ['cable'], pat: 'hinge', lvl: 2,
    cues: ['Dos à la poulie, corde tenue entre les jambes', 'Charnière de hanche : fesses en arrière, dos plat', 'Pousse les hanches vers l\'avant en serrant les fessiers', 'Les bras restent tendus'],
    frames: seq({ x: 86, y: 84, t: -28, foot: [100, GR], hand: [100, 104] }, { x: 100, y: 80, t: -90, hand: [106, 84] }),
    props: cat(P_.tower(14), [{ t: 'cable', from: [18, 134], to: 'ha' }]),
  },
);
