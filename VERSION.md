# Gestion des versions - Revisit

## Configuration de version

Le fichier `src/config/version.ts` centralise toutes les informations de version de l'application.

### Structure

```typescript
export const VERSION = {
  number: '1.0',           // Numéro de version principal
  status: 'beta',          // Status: 'stable' | 'beta' | 'alpha'
  build: 1,                // Numéro de build
  full: 'v1.0 Beta 1'      // Version complète formatée
}
```

### Statuts disponibles

- **stable** : Version stable en production (badge vert)
- **beta** : Version bêta en test (badge orange/jaune)
- **alpha** : Version alpha en développement (badge rouge)

### Comment changer de version

Pour mettre à jour la version, modifiez simplement les valeurs dans `src/config/version.ts` :

```typescript
// Exemple pour passer en version stable
export const VERSION = {
  number: '1.0',
  status: 'stable',
  build: 1,
  full: 'v1.0'
}

// Exemple pour une nouvelle beta
export const VERSION = {
  number: '1.1',
  status: 'beta',
  build: 1,
  full: 'v1.1 Beta 1'
}
```

### Affichage

La version s'affiche automatiquement :
- Dans la **navbar** à côté du logo (badge coloré)
- Dans le **footer** en bas de page

Les couleurs du badge s'adaptent automatiquement selon le statut.
