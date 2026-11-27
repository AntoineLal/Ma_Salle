# Ma Salle – Coach

Site 100 % statique (HTML/CSS/JS, aucun serveur, aucune base de données) pour :

- **générer un programme** selon l'objectif, le niveau, les jours dispo, la durée et le matériel (salle complète ou « sans matériel » à la maison), avec variété d'un programme à l'autre et étirements en fin de séance ;
- **planning de la semaine** (jours de séance / repos, séances faites cochées) ;
- **mode séance** : schéma animé de chaque exercice, saisie charge × répétitions, repos automatique avec compte à rebours, minuteur pour le gainage et le cardio, finisher HIIT ;
- **bibliothèque de 145 exercices** avec schémas animés et consignes : 63 au poids du corps (sans rien), 74 avec poids / poulies / machines, 8 étirements ;
- **chrono** : minuteur (repos), intervalles (Tabata, 30/30…), chronomètre avec tours ;
- aucun son (ta musique n'est jamais coupée) ; écran qui reste allumé pendant les minuteurs ;
- **alerte en fin de minuteur (iPhone)** : un site ne peut ni faire vibrer ni sonner téléphone verrouillé sans couper la musique, donc option dans Profil qui programme une notification via [ntfy.sh](https://ntfy.sh) (gratuit, sans compte, appli ntfy à installer) ; elle est annulée si tu passes le repos ;
- fonctionne **hors-ligne** une fois ouvert une première fois (pratique au sous-sol) et s'installe comme une appli.

Les données (programme, historique, charges) restent dans le téléphone (localStorage). Bouton Exporter/Importer dans Profil pour les sauvegarder.

## Ouvrir le site (gratuit, sans compte ni carte)

👉 https://raw.githack.com/AntoineLal/Ma_Salle/main/index.html

(raw.githack sert directement les fichiers de ce dépôt GitHub. Au premier accès, une page d'avertissement s'affiche : appuyer sur « Open the page ». Chaque `git push` est en ligne en quelques minutes.)

Optionnel, adresse plus propre : GitHub Pages → https://antoinelal.github.io/Ma_Salle/ (à activer une fois, voir plus bas).

## Tester en local

```powershell
python -m http.server 8765
```
puis ouvrir http://localhost:8765

## Héberger gratuitement : GitHub Pages

Le code est déjà sur https://github.com/AntoineLal/Ma_Salle.

1. Sur GitHub : **Settings → Pages → Source : Deploy from a branch → main / (root) → Save**.
2. Après ~1 min, le site est sur https://antoinelal.github.io/Ma_Salle/


## Installer sur le téléphone

Ouvre l'adresse dans Chrome (Android) ou Safari (iPhone) → menu **« Ajouter à l'écran d'accueil »**.

## Mettre à jour

Modifier les fichiers puis `git add . ; git commit -m "maj" ; git push`. Le téléphone récupère la nouvelle version au prochain lancement avec réseau.
Si tu changes beaucoup de fichiers, incrémente `CACHE` dans `sw.js` (`coach-salle-v2`…).

## Structure

- `index.html`, `style.css` – page et style mobile
- `js/exercises.js` – matériel + exercices (poses des schémas animés)
- `js/figure.js` – moteur des schémas (bonhomme articulé animé en SVG)
- `js/app.js` – générateur, planning, mode séance, profil
- `js/timer.js` – minuteur, intervalles, chronomètre, sons
- `sw.js`, `manifest.json`, icônes – mode hors-ligne / installation
