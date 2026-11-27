/* Exercices supplémentaires — partie 1 : POIDS DU CORPS (aucun matériel, ou juste le tapis / le step / le banc) */
const GR = 140;                                    // sol
const PL = { x: 84, y: 112, t: -25, hand: [122, GR], foot: [30, 138] };   // planche, bras tendus
const FPL = { x: 88.6, y: 125.1, t: -12.4, ua: 90, fa: 0, th: 167.6, sn: 167.6 }; // planche sur les avant-bras
const QD = { x: 80, y: 110, t: -22, hand: [119, GR], th: 90, sn: 180 };   // à quatre pattes
const STAND = { x: 100, y: 80, t: -90, foot: [100, GR] };
const SQ = { x: 85, y: 108, t: -68, foot: [102, GR] };                    // squat bas
const lie = (o = {}) => Object.assign({ x: 100, y: 132, t: 180 }, o);     // allongé sur le dos, tête à gauche
const WALL = (x, y1 = 14) => ({ t: 'line', p: [x, y1, x, GR], w: 4 });

EXERCISES.push(
  /* ===================== POMPES & HAUT DU CORPS ===================== */
  {
    id: 'pompes_genoux', n: 'Pompes sur les genoux', g: 'pecs', m: 'Pectoraux, triceps (version facile)', eq: ['mat'], pat: 'push_h', lvl: 1, compound: true,
    cues: ['Genoux au sol sur le tapis, corps aligné genoux-tête', 'Mains sous les épaules, abdos serrés', 'Descends la poitrine près du sol', 'Pousse sans cambrer le bas du dos'],
    frames: seq({ x: 82.5, y: 108.4, t: -20, hand: [122, GR], th: 118, sn: 180 }, { x: 92, y: 126, t: -7, th: 160, sn: 178 }),
    props: [],
  },
  {
    id: 'pompes_diamant', n: 'Pompes diamant (mains rapprochées)', g: 'triceps', m: 'Triceps, pectoraux internes', eq: ['mat'], pat: 'triceps', lvl: 2, compound: true,
    cues: ['Mains sous la poitrine, pouces et index qui se touchent', 'Coudes le long du corps', 'Descends lentement jusqu\'à frôler les mains', 'Trop dur : passe sur les genoux'],
    frames: seq({ x: 84, y: 112, t: -25, hand: [122, GR], foot: [30, 138] }, { x: 89.5, y: 130.4, t: -7 }),
    props: [],
  },
  {
    id: 'pompes_larges', n: 'Pompes mains écartées', g: 'pecs', m: 'Pectoraux, épaules avant', eq: ['mat'], pat: 'push_h', lvl: 1, compound: true,
    cues: ['Mains bien plus larges que les épaules', 'Coudes à 45-60°, pas à 90°', 'Descends jusqu\'à ce que la poitrine frôle le sol', 'Corps gainé, fessiers serrés'],
    frames: seq({ x: 84, y: 112, t: -25, hand: [122, GR], foot: [30, 138] }, { x: 89.5, y: 130.4, t: -7 }),
    props: [],
  },
  {
    id: 'pompes_mur', n: 'Pompes contre le mur', g: 'pecs', m: 'Pectoraux, épaules (très facile)', eq: [], pat: 'push_h', lvl: 1,
    cues: ['À un grand pas du mur, mains à hauteur d\'épaules', 'Corps droit comme une planche', 'Approche la poitrine du mur, coudes à 45°', 'Plus tu éloignes les pieds, plus c\'est dur'],
    frames: seq({ x: 114.5, y: 83, t: -72, foot: [96, GR], hand: [166, 46] }, { x: 130.4, y: 90.8, t: -55 }),
    props: [WALL(170, 8)],
  },
  {
    id: 'pike_pushup', n: 'Pompes en pike (épaules)', g: 'epaules', m: 'Épaules, triceps', eq: ['mat'], pat: 'push_v', lvl: 2, compound: true,
    cues: ['Corps en V inversé, hanches hautes, jambes presque tendues', 'Mains un peu plus larges que les épaules', 'Descends le sommet de la tête vers le sol', 'Repousse en gardant les hanches hautes'],
    frames: seq({ x: 88, y: 84, t: 25, foot: [70, GR], hand: [130, GR] }, { x: 90, y: 88, t: 34 }),
    props: [],
  },
  {
    id: 'dips_banc', n: 'Dips sur banc (triceps)', g: 'triceps', m: 'Triceps, épaules avant', eq: ['bench'], pat: 'triceps', lvl: 1, compound: true,
    cues: ['Mains sur le bord du banc, doigts vers l\'avant', 'Fesses devant le banc, jambes pliées (facile) ou tendues (dur)', 'Descends les coudes à 90° en les gardant serrés', 'Pousse avec les triceps, épaules basses'],
    frames: seq({ x: 62, y: 106, t: -113, hand: [44, 109], foot: [110, GR], eb: -1 }, { x: 64, y: 128, t: -100 }),
    props: [{ t: 'rect', p: [8, 109, 48, 6] }, { t: 'line', p: [14, 115, 14, GR] }, { t: 'line', p: [50, 115, 50, GR] }],
  },
  {
    id: 'planche_taps', n: 'Planche : touches d\'épaule', g: 'abdos', m: 'Gainage anti-rotation, épaules', eq: ['mat'], pat: 'core', lvl: 2, type: 'time', dur: 600,
    cues: ['En position de pompe, pieds un peu écartés', 'Touche l\'épaule opposée d\'une main', 'Les hanches ne bougent pas du tout', 'Alterne en restant stable'],
    frames: seq(PL, { hand2: [134, 100] }, { hand2: [122, GR] }, { hand: [134, 100] }),
    props: [],
  },
  {
    id: 'planche_dyn', n: 'Planche montante (avant-bras ⇄ mains)', g: 'abdos', m: 'Gainage, triceps, épaules', eq: ['mat'], pat: 'core', lvl: 2,
    cues: ['Départ sur les avant-bras', 'Monte une main puis l\'autre pour arriver bras tendus', 'Redescends en alternant le bras de départ', 'Bassin immobile, ne balance pas'],
    frames: seq(FPL, { x: 84, y: 112, t: -25, hand: [122, GR], foot: [30, 138], th: undefined, sn: undefined }),
    props: [],
  },
  {
    id: 'spiderman', n: 'Planche Spiderman (genou-coude)', g: 'abdos', m: 'Obliques, abdos, hanches', eq: ['mat'], pat: 'core', lvl: 2, type: 'time', dur: 700,
    cues: ['Position de pompe, corps gainé', 'Amène un genou vers le coude du même côté', 'Reviens et alterne', 'Garde les épaules au-dessus des mains'],
    frames: seq(PL, { foot2: [104, 122] }, { foot2: [30, 138] }, { foot: [104, 122] }),
    props: [],
  },
  {
    id: 'bear_plank', n: 'Planche de l\'ours (genoux décollés)', g: 'abdos', m: 'Gainage profond, épaules', eq: ['mat'], pat: 'core', lvl: 1, type: 'time',
    cues: ['À quatre pattes, mains sous les épaules, genoux sous les hanches', 'Décolle les genoux de 2-3 cm', 'Dos plat, regard au sol', 'Respire calmement'],
    frames: seq({ x: 80, y: 102, t: -22, hand: [119, GR], th: 90, sn: 180 }),
    props: [],
  },
  {
    id: 'planche_inversee', n: 'Planche inversée (face au plafond)', g: 'lombaires', m: 'Fessiers, lombaires, ischios, épaules', eq: ['mat'], pat: 'lower_back', lvl: 1, type: 'time',
    cues: ['Assis, mains derrière toi doigts vers les pieds', 'Pousse les hanches vers le haut', 'Corps en ligne droite des talons aux épaules', 'Regarde devant ou légèrement en arrière'],
    frames: seq({ x: 108, y: 94, t: 180, hand: [66, GR], foot: [146, 138], eb: -1 }),
    props: [],
  },
  {
    id: 'bird_dog', n: 'Bird dog (opposé bras-jambe)', g: 'lombaires', m: 'Lombaires, fessiers, gainage', eq: ['mat'], pat: 'lower_back', lvl: 1, dur: 900,
    cues: ['À quatre pattes, dos plat', 'Tends un bras devant et la jambe opposée derrière', 'Reste bien horizontal 2 s, bassin stable', 'Reviens et alterne, sans cambrer'],
    frames: seq(QD, { ua: -5, fa: -5, th2: 183, sn2: 183 }, QD, { ua2: -5, fa2: -5, th: 183, sn: 183 }),
    props: [],
  },
  {
    id: 'donkey_kick', n: 'Donkey kick (coup de pied d\'âne)', g: 'fessiers', m: 'Grand fessier', eq: ['mat'], pat: 'glute_iso', lvl: 1,
    cues: ['À quatre pattes, genou plié à 90°', 'Pousse la plante du pied vers le plafond', 'Serre le fessier en haut 1 s', 'Ne cambre pas le bas du dos, fais les 2 côtés'],
    frames: seq(QD, { th2: 175, sn2: -95 }),
    props: [],
  },
  {
    id: 'kick_jambe_tendue', n: 'Extension de jambe à quatre pattes', g: 'fessiers', m: 'Fessiers, ischios', eq: ['mat'], pat: 'glute_iso', lvl: 1,
    cues: ['À quatre pattes, abdos serrés', 'Tends la jambe en arrière à la hauteur des hanches', 'Monte-la sans cambrer', 'Fais les deux côtés'],
    frames: seq(QD, { th2: 150, sn2: 160 }, { th2: 188, sn2: 190 }),
    props: [],
  },
  {
    id: 'superman', n: 'Superman (relevé de dos)', g: 'lombaires', m: 'Lombaires, fessiers, haut du dos', eq: ['mat'], pat: 'lower_back', lvl: 1,
    cues: ['À plat ventre, bras tendus devant', 'Soulève en même temps bras, buste et jambes', 'Marque 2 s en haut, nuque neutre', 'Redescends sans relâcher complètement'],
    frames: seq({ x: 100, y: 134, t: 0, ua: 0, fa: 0, th: 180, sn: 180 }, { t: -20, ua: -20, fa: -20, th: 198, sn: 198 }),
    props: [],
  },
  {
    id: 'nageur', n: 'Nageur (à plat ventre)', g: 'lombaires', m: 'Lombaires, fessiers, arrière d\'épaules', eq: ['mat'], pat: 'rear_delt', lvl: 1, dur: 450,
    cues: ['À plat ventre, bras tendus devant', 'Lève le bras droit et la jambe gauche', 'Alterne rapidement comme si tu nageais', 'Garde le regard vers le sol'],
    frames: seq({ x: 100, y: 134, t: -6, ua: -18, fa: -18, th: 180, sn: 180, ua2: 0, fa2: 0, th2: 198, sn2: 198 }, { ua: 0, fa: 0, th: 198, sn: 198, ua2: -18, fa2: -18, th2: 180, sn2: 180 }),
    props: [],
  },
  {
    id: 'y_raise', n: 'Relevés de bras en Y (couché)', g: 'epaules', m: 'Arrière d\'épaules, trapèzes', eq: ['mat'], pat: 'rear_delt', lvl: 1,
    cues: ['À plat ventre, front vers le sol, bras en Y', 'Lève les bras sans décoller le buste', 'Pouces vers le plafond', 'Contrôle la descente'],
    frames: seq({ x: 100, y: 134, t: 0, ua: 8, fa: 8, th: 180, sn: 180 }, { ua: -22, fa: -22 }),
    props: [],
  },
  {
    id: 'reverse_crunch', n: 'Crunch inversé', g: 'abdos', m: 'Bas des abdos', eq: ['mat'], pat: 'core', lvl: 1,
    cues: ['Allongé, genoux fléchis au-dessus des hanches', 'Enroule le bassin en ramenant les genoux vers la poitrine', 'Décolle les fesses du sol, sans élan', 'Redescends lentement'],
    frames: seq(lie({ ua: 0, fa: 0, th: -80, sn: 10 }), { y: 126, th: -112, sn: -5 }),
    props: [],
  },
  {
    id: 'sit_up', n: 'Relevé de buste (sit-up)', g: 'abdos', m: 'Abdominaux, fléchisseurs de hanche', eq: ['mat'], pat: 'core', lvl: 1,
    cues: ['Genoux fléchis, pieds à plat (cale-les sous un meuble si besoin)', 'Mains croisées sur la poitrine', 'Monte jusqu\'à la verticale en expirant', 'Redescends lentement, dos arrondi'],
    frames: seq(lie({ foot: [134, 138], ua: 0, fa: 0 }), { t: 282 }),
    props: [],
  },
  {
    id: 'v_up', n: 'V-up (couteau suisse)', g: 'abdos', m: 'Abdos complets', eq: ['mat'], pat: 'core', lvl: 3,
    cues: ['Allongé bras et jambes tendus', 'Monte en même temps buste et jambes en V', 'Touche les pieds avec les mains', 'Redescends sans poser les jambes'],
    frames: seq(lie({ ua: 180, fa: 180, th: 8, sn: 8 }), { t: 230, ua: -30, fa: -35, th: -50, sn: -50 }),
    props: [],
  },
  {
    id: 'bicycle', n: 'Crunch vélo', g: 'abdos', m: 'Obliques, abdos', eq: ['mat'], pat: 'core', lvl: 1, dur: 500,
    cues: ['Mains derrière la tête, coudes ouverts', 'Pédale en amenant un genou vers le coude opposé', 'Tourne les épaules, pas seulement les coudes', 'Garde l\'autre jambe tendue'],
    frames: seq(lie({ t: 212, ua: -125, fa: 30, foot: [118, 110], foot2: [158, 124] }), { foot: [158, 124], foot2: [118, 110] }),
    props: [],
  },
  {
    id: 'flutter', n: 'Battements de jambes (flutter kicks)', g: 'abdos', m: 'Bas des abdos, hanches', eq: ['mat'], pat: 'core', lvl: 1, type: 'time', dur: 280,
    cues: ['Allongé, mains sous les fesses', 'Jambes tendues à 20-30 cm du sol', 'Bats les jambes en alternance, petits mouvements', 'Bas du dos plaqué au sol'],
    frames: seq(lie({ t: 190, ua: 2, fa: 2, foot: [152, 116], foot2: [154, 128] }), { foot: [154, 128], foot2: [152, 116] }),
    props: [],
  },
  {
    id: 'ciseaux', n: 'Ciseaux (jambes tendues)', g: 'abdos', m: 'Bas des abdos', eq: ['mat'], pat: 'core', lvl: 2, type: 'time', dur: 500,
    cues: ['Allongé, jambes tendues, mains sous les fesses', 'Croise les jambes en grands ciseaux', 'Jambes basses = plus dur', 'Respire sans bloquer'],
    frames: seq(lie({ t: 190, ua: 2, fa: 2, foot: [142, 96], foot2: [158, 130] }), { foot: [158, 130], foot2: [142, 96] }),
    props: [],
  },
  {
    id: 'toe_touch', n: 'Crunch jambes verticales (toucher les pieds)', g: 'abdos', m: 'Haut des abdos', eq: ['mat'], pat: 'core', lvl: 1,
    cues: ['Allongé, jambes tendues vers le plafond', 'Monte les épaules pour toucher les pieds', 'Expire en montant, nuque relâchée', 'Redescends lentement'],
    frames: seq(lie({ th: -90, sn: -90, hand: [98, 80] }), { t: 212 }),
    props: [],
  },
  {
    id: 'hollow', n: 'Hollow hold (la banane)', g: 'abdos', m: 'Sangle abdominale entière', eq: ['mat'], pat: 'core', lvl: 2, type: 'time',
    cues: ['Allongé, bas du dos collé au sol', 'Bras tendus derrière la tête, jambes tendues', 'Décolle épaules et jambes, corps en banane', 'Plus les jambes sont basses, plus c\'est dur'],
    frames: seq(lie({ t: 198, ua: 192, fa: 192, th: -12, sn: -12 })),
    props: [],
  },
  {
    id: 'boat', n: 'Gainage du bateau (V-sit)', g: 'abdos', m: 'Abdos, fléchisseurs de hanche', eq: ['mat'], pat: 'core', lvl: 2, type: 'time',
    cues: ['Assis, penche le buste en arrière', 'Jambes tendues (ou fléchies pour simplifier)', 'Bras tendus parallèles au sol', 'Dos long, poitrine ouverte'],
    frames: seq({ x: 100, y: 130, t: 235, ua: -8, fa: -8, th: -40, sn: -40 }),
    props: [],
  },
  {
    id: 'russian_pdc', n: 'Russian twist sans poids', g: 'abdos', m: 'Obliques', eq: ['mat'], pat: 'core', lvl: 1, dur: 700,
    cues: ['Assis, buste incliné en arrière, pieds au sol', 'Mains jointes devant la poitrine', 'Tourne le buste d\'un côté puis de l\'autre', 'Pieds décollés pour corser'],
    frames: seq({ front: 1, tL: 0.85, x: 100, y: 128, t: -75, hand: [136, 112], hand2: [128, 106], foot: [128, 138], foot2: [72, 138] }, { t: -105, hand: [66, 108], hand2: [58, 114] }),
    props: [],
  },
  {
    id: 'inchworm', n: 'Chenille (inchworm)', g: 'abdos', m: 'Gainage, ischios, épaules', eq: ['mat'], pat: 'core', lvl: 1,
    cues: ['Debout, penche-toi et pose les mains au sol (genoux souples)', 'Marche avec les mains jusqu\'à la planche', 'Marque 1 s puis rapproche les pieds des mains', 'Remonte en déroulant le dos'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR] }, { x: 92, y: 84, t: 70, foot: [90, GR], hand: [118, GR] }, PL),
    props: [],
  },
  /* ===================== JAMBES / FESSIERS ===================== */
  {
    id: 'squat_pdc', n: 'Squat au poids du corps', g: 'quadri', m: 'Quadriceps, fessiers', eq: [], pat: 'squat', lvl: 1, compound: true,
    cues: ['Pieds largeur d\'épaules, pointes légèrement ouvertes', 'Descends en reculant les fesses, dos droit', 'Cuisses au moins parallèles au sol', 'Pousse sur tout le pied pour remonter'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], hand: [140, 40] }, { x: 85, y: 108, t: -68, foot: [102, GR], hand: [142, 70] }),
    props: [],
  },
  {
    id: 'squat_saute', n: 'Squats sautés', g: 'quadri', m: 'Quadriceps, fessiers, explosivité', eq: [], pat: 'hiit', lvl: 2, type: 'time', dur: 450,
    cues: ['Descends en squat, bras en arrière', 'Explose vers le haut en balançant les bras', 'Réceptionne sur la pointe puis amortis en squat', 'Version facile : monte sur la pointe des pieds sans sauter'],
    frames: seq({ x: 85, y: 108, t: -68, foot: [102, GR], ua: 120, fa: 120 }, { x: 100, y: 58, t: -90, foot: [100, 120], ua: -100, fa: -100 }),
    props: [],
  },
  {
    id: 'squat_sumo', n: 'Squat sumo (large)', g: 'fessiers', m: 'Fessiers, adducteurs, quadriceps', eq: [], pat: 'squat', lvl: 1, compound: true,
    cues: ['Pieds très écartés, pointes à 45° vers l\'extérieur', 'Descends droit entre les jambes', 'Genoux dans l\'axe des pieds', 'Serre les fessiers en remontant'],
    frames: seq({ front: 1, x: 100, y: 87, t: -90, foot: [130, GR], foot2: [70, GR], hand: [96, 70], hand2: [104, 70] }, { y: 108, kb: -1, kb2: 1 }),
    props: [],
  },
  {
    id: 'chaise_murale', n: 'Chaise murale', g: 'quadri', m: 'Quadriceps, fessiers (isométrique)', eq: [], pat: 'quad_iso', lvl: 1, type: 'time',
    cues: ['Dos plaqué contre le mur', 'Cuisses parallèles au sol, genoux à 90° au-dessus des chevilles', 'Mains sur les cuisses ou croisées', 'Tiens sans te laisser glisser'],
    frames: seq({ x: 72, y: 110, t: -90, th: 0, sn: 90, ua: 80, fa: 10 }),
    props: [WALL(62, 20)],
  },
  {
    id: 'bulgare_pdc', n: 'Squat bulgare (pied sur le step)', g: 'quadri', m: 'Quadriceps, fessiers, équilibre', eq: ['step'], pat: 'lunge', lvl: 2, compound: true,
    cues: ['Pied arrière posé sur le step, orteils au sol', 'Pied avant assez loin devant', 'Descends à la verticale, buste droit', 'Pousse sur le talon avant, fais les 2 côtés'],
    frames: seq({ x: 100, y: 84, t: -88, foot: [124, GR], foot2: [48, 122], kb2: 1 }, { y: 112, t: -80 }),
    props: [{ t: 'rect', p: [30, 122, 30, 18], r: 3 }],
  },
  {
    id: 'fente_avant', n: 'Fentes avant', g: 'quadri', m: 'Quadriceps, fessiers', eq: [], pat: 'lunge', lvl: 1, compound: true,
    cues: ['Grand pas en avant, buste droit', 'Genou arrière qui frôle le sol', 'Genou avant au-dessus de la cheville', 'Repousse sur le talon avant pour revenir'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [100, GR] }, { x: 100, y: 112, foot: [130, GR], foot2: [64, 138], kb2: 1 }),
    props: [],
  },
  {
    id: 'fente_arriere', n: 'Fentes arrière', g: 'fessiers', m: 'Fessiers, quadriceps (doux pour les genoux)', eq: [], pat: 'lunge', lvl: 1, compound: true,
    cues: ['Recule une jambe en gardant le poids sur la jambe avant', 'Descends à la verticale', 'Buste droit, abdos serrés', 'Reviens en poussant sur la jambe avant'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [100, GR] }, { x: 104, y: 112, foot: [132, GR], foot2: [68, 138], kb2: 1 }),
    props: [],
  },
  {
    id: 'fente_laterale', n: 'Fentes latérales', g: 'fessiers', m: 'Fessiers, adducteurs, quadriceps', eq: [], pat: 'lunge', lvl: 1, compound: true,
    cues: ['Grand pas sur le côté, jambe d\'appui qui se plie', 'Fesses en arrière, l\'autre jambe reste tendue', 'Pieds bien parallèles', 'Pousse pour revenir au centre, alterne'],
    frames: seq({ front: 1, x: 100, y: 80, t: -90, foot: [112, GR], foot2: [88, GR] }, { x: 108, y: 104, foot: [150, GR], foot2: [50, GR], kb: -1, kb2: -1 }),
    props: [],
  },
  {
    id: 'fente_sautee', n: 'Fentes sautées', g: 'quadri', m: 'Cuisses, fessiers, cardio', eq: [], pat: 'hiit', lvl: 3, type: 'time', dur: 450,
    cues: ['Position de fente, buste droit', 'Saute et change de jambe en l\'air', 'Réceptionne en douceur, genou arrière près du sol', 'Version facile : fentes alternées sans saut'],
    frames: seq({ x: 100, y: 112, t: -90, foot: [130, GR], foot2: [64, 138], kb2: 1 }, { y: 70, foot: [128, 124], foot2: [72, 120] }),
    props: [],
  },
  {
    id: 'pont_fessier', n: 'Pont fessier', g: 'fessiers', m: 'Fessiers, ischios', eq: ['mat'], pat: 'glute_iso', lvl: 1,
    cues: ['Allongé, genoux fléchis, pieds près des fesses', 'Pousse sur les talons, monte le bassin', 'Serre les fessiers 2 s en haut', 'Épaules-bassin-genoux alignés'],
    frames: seq(lie({ foot: [134, 138], ua: 5, fa: 5 }), { x: 104, y: 114, t: 156 }),
    props: [],
  },
  {
    id: 'pont_uni', n: 'Pont fessier sur une jambe', g: 'fessiers', m: 'Fessiers, ischios, équilibre', eq: ['mat'], pat: 'glute_iso', lvl: 2, sides: true,
    cues: ['Comme le pont, une jambe tendue vers le plafond', 'Monte le bassin sans qu\'il pivote', 'Serre le fessier de la jambe d\'appui', 'Fais les deux côtés'],
    frames: seq(lie({ foot: [134, 138], foot2: [134, 138], ua: 5, fa: 5 }), { x: 104, y: 114, t: 156, foot2: [158, 88] }),
    props: [],
  },
  {
    id: 'kickback_debout', n: 'Extension de hanche debout', g: 'fessiers', m: 'Fessiers', eq: [], pat: 'glute_iso', lvl: 1, sides: true,
    cues: ['Debout, mains sur un mur ou une chaise', 'Envoie la jambe tendue en arrière', 'Serre le fessier sans cambrer', 'Reviens sans poser le pied, fais les 2 côtés'],
    frames: seq({ x: 100, y: 80, t: -88, foot: [100, GR], foot2: [100, GR], ua: 70, fa: 10 }, { t: -80, foot2: [54, 104] }),
    props: [WALL(150, 30)],
  },
  {
    id: 'mollets_pdc', n: 'Montées sur la pointe des pieds', g: 'mollets', m: 'Mollets', eq: [], pat: 'calves', lvl: 1,
    cues: ['Debout, pieds largeur de hanches (sur une marche pour plus d\'amplitude)', 'Monte le plus haut possible sur la pointe des pieds', 'Marque 1 s en haut', 'Redescends lentement, talons sous le niveau de la marche'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [100, GR] }, { y: 72, foot: [100, 132], foot2: [100, 132], fo: 72, fo2: 72 }),
    props: [],
  },
  {
    id: 'mollets_uni', n: 'Mollets sur une jambe', g: 'mollets', m: 'Mollets', eq: [], pat: 'calves', lvl: 2, sides: true,
    cues: ['Une main sur un mur pour l\'équilibre', 'L\'autre pied relevé derrière', 'Monte haut sur la pointe, descends lentement', 'Fais les deux côtés'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [78, 112], ua: 60, fa: 5 }, { y: 72, foot: [100, 132], fo: 72 }),
    props: [WALL(150, 30)],
  },
  {
    id: 'good_morning_pdc', n: 'Good morning (charnière de hanche)', g: 'lombaires', m: 'Lombaires, ischios, fessiers', eq: [], pat: 'hinge', lvl: 1,
    cues: ['Pieds largeur de hanches, genoux souples', 'Mains derrière la tête ou croisées sur la poitrine', 'Pousse les fesses en arrière, buste qui s\'incline dos plat', 'Remonte en serrant les fessiers'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR] }, { x: 84, y: 84, t: -28 }),
    props: [],
  },
  {
    id: 'sdt_uni_pdc', n: 'Soulevé de terre unijambiste (sans poids)', g: 'ischios', m: 'Ischios, fessiers, équilibre', eq: [], pat: 'hinge', lvl: 2, sides: true,
    cues: ['Appui sur une jambe légèrement fléchie', 'Penche le buste en envoyant l\'autre jambe derrière, comme une balance', 'Dos plat, hanches face au sol', 'Remonte en serrant le fessier'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], foot2: [100, GR] }, { x: 100, y: 82, t: -5, th2: 185, sn2: 185 }),
    props: [],
  },
  /* ===================== CARDIO / HIIT SANS MATÉRIEL ===================== */
  {
    id: 'jumping_jacks', n: 'Jumping jacks (sauts en étoile)', g: 'cardio', m: 'Cardio, corps entier', eq: [], pat: 'hiit', lvl: 1, type: 'time', dur: 320,
    cues: ['Pieds joints, bras le long du corps', 'Saute en écartant jambes et bras au-dessus de la tête', 'Reviens en sautant', 'Reste léger sur la pointe des pieds'],
    frames: seq({ front: 1, x: 100, y: 80, t: -90, foot: [106, GR], foot2: [94, GR], ua: 85, fa: 90 }, { y: 85, foot: [132, GR], foot2: [68, GR], ua: -62, fa: -62 }),
    props: [],
  },
  {
    id: 'high_knees', n: 'Montées de genoux', g: 'cardio', m: 'Cardio, cuisses, abdos', eq: [], pat: 'hiit', lvl: 1, type: 'time', dur: 240,
    cues: ['Cours sur place en montant les genoux à hauteur de hanches', 'Bras qui balancent en opposition', 'Reste sur l\'avant du pied', 'Buste droit, abdos serrés'],
    frames: seq({ x: 100, y: 78, t: -90, foot: [100, GR], foot2: [114, 96], ua: 60, fa: -40, ua2: 110, fa2: 150 }, { foot: [114, 96], foot2: [100, GR], ua: 110, fa: 150, ua2: 60, fa2: -40 }),
    props: [],
  },
  {
    id: 'butt_kicks', n: 'Talons-fesses', g: 'cardio', m: 'Cardio, ischios', eq: [], pat: 'hiit', lvl: 1, type: 'time', dur: 260,
    cues: ['Cours sur place en ramenant les talons vers les fesses', 'Genoux qui pointent vers le sol', 'Bras qui balancent', 'Garde un rythme rapide et régulier'],
    frames: seq({ x: 100, y: 80, t: -88, th: 90, sn: 90, th2: 95, sn2: 210, ua: 60, fa: -40, ua2: 110, fa2: 150 }, { th: 95, sn: 210, th2: 90, sn2: 90, ua: 110, fa: 150, ua2: 60, fa2: -40 }),
    props: [],
  },
  {
    id: 'skater', n: 'Patineur (sauts latéraux)', g: 'cardio', m: 'Cardio, fessiers, équilibre', eq: [], pat: 'hiit', lvl: 2, type: 'time', dur: 420,
    cues: ['Saute latéralement d\'une jambe sur l\'autre', 'La jambe libre passe derrière en croisant', 'Penche légèrement le buste, bras qui balancent', 'Réceptionne en douceur, genou souple'],
    frames: seq({ front: 1, x: 118, y: 88, t: -82, foot: [124, GR], foot2: [78, 126], kb: 1, kb2: -1, ua: 60, fa: 100 }, { x: 82, y: 88, t: -98, foot: [122, 126], foot2: [76, GR], ua: 120, fa: 80 }),
    props: [],
  },
  {
    id: 'tuck_jump', n: 'Sauts groupés (genoux poitrine)', g: 'cardio', m: 'Explosivité, abdos, cuisses', eq: [], pat: 'hiit', lvl: 3, type: 'time', dur: 480,
    cues: ['Debout, léger fléchissement', 'Saute en ramenant les genoux vers la poitrine', 'Réceptionne en douceur sur les deux pieds', 'Fais une courte pause entre les sauts pour la technique'],
    frames: seq({ x: 92, y: 100, t: -75, foot: [100, GR], ua: 110, fa: 110 }, { x: 100, y: 68, t: -90, th: -20, sn: 110, ua: -20, fa: -20 }),
    props: [],
  },
  {
    id: 'shadow_boxing', n: 'Boxe dans le vide', g: 'cardio', m: 'Cardio, épaules, gainage', eq: [], pat: 'cardio', lvl: 1, type: 'cardio', dur: 300,
    cues: ['Garde de boxe : poings devant le visage, genoux souples', 'Enchaîne directs gauche / droite en tournant la hanche', 'Ajoute esquives et déplacements', 'Reste léger sur les appuis'],
    frames: seq({ x: 100, y: 82, t: -86, foot: [118, GR], foot2: [82, GR], ua: 0, fa: 0, ua2: 70, fa2: -120 }, { ua: 70, fa: -120, ua2: 0, fa2: 0 }),
    props: [],
  },
  {
    id: 'jog_place', n: 'Course sur place', g: 'cardio', m: 'Cardio léger (échauffement)', eq: [], pat: 'cardio', lvl: 1, type: 'cardio', dur: 300,
    cues: ['Trottine sur place, genoux peu relevés', 'Bras relâchés, respiration régulière', 'Idéal pour monter en température', 'Garde un rythme où tu peux parler'],
    frames: seq({ x: 100, y: 80, t: -88, foot: [100, GR], foot2: [108, 120], ua: 60, fa: -30, ua2: 110, fa2: 140 }, { foot: [108, 120], foot2: [100, GR], ua: 110, fa: 140, ua2: 60, fa2: -30 }),
    props: [],
  },
  {
    id: 'echauff_circuit', n: 'Échauffement dynamique (circuit)', g: 'cardio', m: 'Articulations, cardio doux', eq: [], pat: 'cardio', lvl: 1, type: 'cardio', dur: 320,
    cues: ['30 s chacun, sans pause : jumping jacks légers', 'Rotations de bras, puis de hanches', 'Talons-fesses, montées de genoux', 'Squats lents, 10 fentes, 10 chenilles'],
    frames: seq({ front: 1, x: 100, y: 80, t: -90, foot: [106, GR], foot2: [94, GR], ua: 85, fa: 90 }, { y: 85, foot: [132, GR], foot2: [68, GR], ua: -62, fa: -62 }),
    props: [],
  },
  {
    id: 'ange_mur', n: 'Ange du mur (posture / épaules)', g: 'epaules', m: 'Mobilité d\'épaules, haut du dos', eq: [], pat: 'rear_delt', lvl: 1,
    cues: ['Dos, bassin et tête contre le mur', 'Bras en "W", coudes et dos des mains au mur', 'Monte les bras en "Y" sans décoller le dos', 'Redescends lentement'],
    frames: seq({ front: 1, x: 100, y: 80, t: -90, foot: [106, GR], foot2: [94, GR], ua: 25, fa: -80 }, { ua: -62, fa: -62 }),
    props: [WALL(150, 20), WALL(50, 20)],
  },
  {
    id: 'curl_serviette', n: 'Curl biceps à la serviette', g: 'biceps', m: 'Biceps (résistance à vide)', eq: [], pat: 'biceps', lvl: 1,
    cues: ['Serviette sous un pied, tenue à deux mains', 'Tire la serviette vers toi en résistant avec la jambe', 'Contracte fort les biceps en haut', 'Change de pied à la moitié des séries'],
    frames: seq({ x: 100, y: 80, t: -88, foot: [100, GR], ua: 92, fa: 88 }, { ua: 88, fa: -50 }),
    props: [{ t: 'link', from: 'ha', to: 'ft', w: 2, c: 'var(--cable)' }],
  },
);

/* ===================== ÉTIREMENTS / RETOUR AU CALME ===================== */
EXERCISES.push(
  {
    id: 'et_quadri', n: 'Étirement quadriceps (debout)', g: 'etirements', m: 'Quadriceps, hanche', eq: [], pat: 'stretch', lvl: 1, type: 'time', sides: true, stretch: true,
    cues: ['Debout, attrape ton pied derrière toi', 'Talon vers la fesse, genoux proches', 'Bassin légèrement basculé, buste droit', '30 s de chaque côté'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], th2: 92, sn2: 238, hand2: [84, 86] }),
    props: [WALL(150, 30)],
  },
  {
    id: 'et_ischios', n: 'Étirement ischios (assis, jambes tendues)', g: 'etirements', m: 'Ischios, bas du dos', eq: ['mat'], pat: 'stretch', lvl: 1, type: 'time', stretch: true,
    cues: ['Assis, jambes tendues devant', 'Penche le buste depuis les hanches, dos long', 'Va chercher les pieds sans forcer', 'Respire profondément, 30 s'],
    frames: seq({ x: 80, y: 132, t: -88, th: 0, sn: 0, ua: 60, fa: 60 }, { t: -40, hand: [140, 128] }),
    props: [],
  },
  {
    id: 'et_papillon', n: 'Étirement papillon (adducteurs)', g: 'etirements', m: 'Adducteurs, hanches', eq: ['mat'], pat: 'stretch', lvl: 1, type: 'time', stretch: true,
    cues: ['Assis, plantes de pieds collées', 'Genoux écartés vers le sol', 'Dos droit, penche-toi doucement', '30-45 s'],
    frames: seq({ front: 1, x: 100, y: 128, t: -90, foot: [103, 136], foot2: [97, 136], kb: 1, kb2: -1, ua: 90, fa: 100 }),
    props: [],
  },
  {
    id: 'et_enfant', n: 'Posture de l\'enfant', g: 'etirements', m: 'Dos, épaules, hanches', eq: ['mat'], pat: 'stretch', lvl: 1, type: 'time', stretch: true,
    cues: ['À genoux, fesses sur les talons', 'Allonge les bras loin devant', 'Front au sol, relâche la nuque', 'Respire dans le dos, 30-45 s'],
    frames: seq({ x: 60, y: 126, t: -5, th: 25, sn: 180, ua: 0, fa: 2 }),
    props: [],
  },
  {
    id: 'et_pecs', n: 'Étirement pectoraux au mur', g: 'etirements', m: 'Pectoraux, épaules avant', eq: [], pat: 'stretch', lvl: 1, type: 'time', sides: true, stretch: true,
    cues: ['Avant-bras ou main contre un mur, bras à hauteur d\'épaule', 'Tourne doucement le buste à l\'opposé', 'Épaule basse, sans douleur', '30 s de chaque côté'],
    frames: seq({ x: 100, y: 80, t: -80, foot: [100, GR], hand: [60, 48] }),
    props: [WALL(58, 14)],
  },
  {
    id: 'et_triceps', n: 'Étirement triceps (bras derrière la tête)', g: 'etirements', m: 'Triceps, épaules', eq: [], pat: 'stretch', lvl: 1, type: 'time', sides: true, stretch: true,
    cues: ['Coude en l\'air, main dans le dos derrière la tête', 'L\'autre main pousse doucement le coude', 'Buste droit, nuque relâchée', '30 s de chaque côté'],
    frames: seq({ x: 100, y: 80, t: -90, foot: [100, GR], ua: -80, fa: 140, hand2: [104, 16] }),
    props: [],
  },
  {
    id: 'et_fessiers', n: 'Étirement fessiers (le 4)', g: 'etirements', m: 'Fessiers, piriforme', eq: ['mat'], pat: 'stretch', lvl: 1, type: 'time', sides: true, stretch: true,
    cues: ['Allongé, une cheville posée sur le genou opposé', 'Tire la cuisse du bas vers toi', 'Garde la tête et les épaules au sol', '30 s de chaque côté'],
    frames: seq(lie({ foot: [120, 138], th2: -40, sn2: 128, ua: 0, fa: 0 })),
    props: [],
  },
  {
    id: 'et_hanches', n: 'Étirement fléchisseurs de hanche (fente basse)', g: 'etirements', m: 'Psoas, quadriceps, hanche', eq: ['mat'], pat: 'stretch', lvl: 1, type: 'time', sides: true, stretch: true,
    cues: ['Un genou au sol, l\'autre pied devant', 'Serre le fessier de la jambe arrière', 'Avance le bassin, buste droit', '30 s de chaque côté'],
    frames: seq({ x: 100, y: 116, t: -90, foot: [130, GR], th2: 132, sn2: 180, ua: -60, fa: -80 }),
    props: [],
  },
);
