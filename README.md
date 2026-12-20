# Friendsfinder

Appli web installable pour retrouver ses amis en festival (Tomorrowland Belgique, De Schorre à Boom, 16-18 et 23-25 juillet 2027).

- Session par lien d'invitation, pseudo + pastille de couleur, sans compte
- Carte OpenStreetMap avec la position des amis (zone du festival préchargée hors ligne)
- 3 rendez-vous maximum, en dalles vert / jaune / rouge avec compte à rebours
- Statuts rapides, bouton "Où êtes-vous ?", alerte "Besoin d'aide"
- Tournée : liste de boissons temporaire fermée par "Commandé, j'arrive avec la commande"

## Mise en place

1. Coller la configuration Firebase dans `src/config.js`.
2. Coller le contenu de `firestore.rules` dans la console Firebase (Firestore > Règles).
3. Pousser sur `main` : GitHub Actions construit et publie sur GitHub Pages.

## Développement et tests

```
npm install
node tests/mock-server.mjs 8787 &
npx vite --port 5173 &
python3 tests/e2e.py
```

Le test simule deux téléphones sur le site du festival et vérifie tout le parcours.
