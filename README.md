# Vite un mot ! — jeu de mots vocal en famille

Application web installable (PWA) pour téléphone et tablette.

## Contenu du dossier
- `index.html` : le jeu complet (modes « Thème + lettre », « Échelle de mots » et « Rapidité » avec 5 mini-jeux de réflexes ; 24 thèmes rangés dans un dé 3D ; mode enfants).
- `manifest.webmanifest`, `sw.js`, `icon-*.png`, `icon.svg` : installation sur l'écran d'accueil + hors-ligne.
- `multi/` : base du jeu « chacun son téléphone » (pas encore branché) : `schema.sql` (Supabase), `net.js` (couche réseau).

## Déployer (Vercel)
1. Mettre ces fichiers dans un dépôt GitHub (ou `vercel deploy` dans le dossier).
2. HTTPS obligatoire pour le micro : Vercel le fournit.
3. Sur le téléphone : ouvrir le site dans Chrome (Android) ou Safari (iPhone) → « Ajouter à l'écran d'accueil ».

## Notes
- Reconnaissance vocale : API Web Speech du navigateur (français). Chrome Android recommandé ; Safari iOS OK mais plus capricieux.
- Écran toujours allumé pendant la partie (Wake Lock), relancé si l'appli revient au premier plan.
- Nom de l'appli : constante `APP_NAME` (ui.js) + `manifest.webmanifest` + `<title>`.

## Étape suivante : multi-téléphones
1. Créer un projet Supabase, exécuter `multi/schema.sql`.
2. Brancher `RealtimeNet` (Broadcast + Presence) à la place de l'appel local : l'hôte diffuse `turn`, chaque téléphone écoute sa voix et envoie `answer`.
3. Écran « Créer / rejoindre un salon » avec code à 4 lettres + 2 chiffres.
