# Ma Salle – Coach

Site 100 % statique (HTML/CSS/JS, aucun serveur, aucune base de données) pour :

- **générer un programme** selon l'objectif, le niveau, les jours dispo, la durée et le matériel de la salle ;
- **planning de la semaine** (jours de séance / repos, séances faites cochées) ;
- **mode séance** : schéma animé de chaque exercice, saisie charge × répétitions, repos automatique avec compte à rebours, minuteur pour le gainage et le cardio, finisher HIIT ;
- **bibliothèque** de ~50 exercices avec schémas animés et consignes ;
- **chrono** : minuteur (repos), intervalles (Tabata, 30/30…), chronomètre avec tours ;
- bips + vibrations + écran qui reste allumé ;
- fonctionne **hors-ligne** une fois ouvert une première fois (pratique au sous-sol) et s'installe comme une appli.

Les données (programme, historique, charges) restent dans le téléphone (localStorage). Bouton Exporter/Importer dans Profil pour les sauvegarder.

## Tester en local

```powershell
python -m http.server 8765
```
puis ouvrir http://localhost:8765

## Héberger gratuitement : GitHub Pages

1. Créer un dépôt **public** sur https://github.com/new (ex. `ma-salle`), sans README.
2. Dans ce dossier :
   ```powershell
   git init
   git add .
   git commit -m "Site coach salle"
   git branch -M main
   git remote add origin https://github.com/<ton-pseudo>/ma-salle.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Source : Deploy from a branch → main / (root) → Save**.
4. Après ~1 min, le site est sur `https://<ton-pseudo>.github.io/ma-salle/`.

Alternative sans Git : https://app.netlify.com/drop (glisser-déposer le dossier, compte gratuit).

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
