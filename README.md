# Revisit 🚗

> Révise ton Code de la route simplement et efficacement

**Revisit** est un outil minimaliste et gratuit pour réviser les questions du Code de la route (ETG). Inspiré par Tinder et Duolingo, il combine swipe intuitif et révision espacée (SRS) pour une apprentissage optimal.

## ✨ Fonctionnalités

- **🎮 Deck swipeable** : swipe gauche/droite pour indiquer ta maîtrise
- **🧠 SRS intelligent** : révision espacée adaptative
- **📝 Mode Examen** : 40 questions en conditions réelles
- **📊 Stats détaillées** : progression par thème, streak, badges
- **🌓 Mode sombre** : thème automatique ou manuel
- **📱 PWA** : fonctionne hors-ligne
- **♿ Accessible** : contraste WCAG AA, clavier complet
- **🎯 Gratuit** : zéro pub, zéro tracking

## 🚀 Déploiement GitHub Pages

### Prérequis

- Node.js 18+
- npm ou pnpm

### Installation

```bash
npm install
```

### Développement local

```bash
npm run dev
```

Ouvre [http://localhost:5173/revisit/](http://localhost:5173/revisit/)

### Build de production

```bash
npm run build
```

### Déploiement sur GitHub Pages

1. **Configure le dépôt** :
   - Assure-toi que le nom du dépôt est correct dans `vite.config.ts` (`base: '/revisit/'`)
   - Si ton dépôt s'appelle différemment, change cette valeur

2. **Build pour GitHub Pages** :
   ```bash
   npm run build:docs
   ```

3. **Commit et push** :
   ```bash
   git add docs/
   git commit -m "Deploy to GitHub Pages"
   git push
   ```

4. **Active GitHub Pages** :
   - Va dans `Settings` > `Pages`
   - Source : `Deploy from a branch`
   - Branch : `main` / folder : `docs`
   - Sauvegarde

5. **Visite ton site** :
   - `https://<username>.github.io/revisit/`

### Mise à jour du contenu

Les questions sont dans `/data/questions.json`. Pour les mettre à jour :

1. Édite `questions.json` en respectant le schéma `questions.schema.json`
2. Rebuild : `npm run build:docs`
3. Commit et push

## 📁 Structure

```
revisit/
├── data/
│   ├── questions.json          # Base de questions
│   └── questions.schema.json   # Schéma JSON
├── docs/                        # Build pour GitHub Pages
├── public/
│   └── favicon.svg
├── src/
│   ├── components/              # Composants UI
│   ├── hooks/                   # React hooks
│   ├── pages/                   # Pages principales
│   ├── services/                # Logique métier
│   ├── types/                   # Types TypeScript
│   ├── utils/                   # Utilitaires
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.ts
└── README.md
```

## 🛠️ Technologies

- **Vite** : Build tool ultra-rapide
- **React 18** : UI library
- **TypeScript** : Type safety
- **Tailwind CSS** : Styling utilitaire
- **React Router** : Routing (HashRouter pour GH Pages)
- **Vite PWA** : Progressive Web App

## 📝 Licence

MIT © 2024

Données : [Sécurité Routière](https://www.securite-routiere.gouv.fr/) · Licence CC BY-NC-SA 4.0

## 🤝 Contribution

Les PRs sont bienvenues ! Pour des changements majeurs :

1. Fork le projet
2. Crée une branche (`git checkout -b feature/amélioration`)
3. Commit (`git commit -m 'Add feature'`)
4. Push (`git push origin feature/amélioration`)
5. Ouvre une Pull Request

---

Fait avec ❤️ pour les futurs conducteurs
