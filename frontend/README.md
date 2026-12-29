# Abricot frontend

The frontend is built with Next.js, React, TypeScript, and Sass.

## Development

```bash
npm install
# Configure the backend URL (copy .env.example to .env.local)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
The backend API URL is configured with `NEXT_PUBLIC_API_URL` (default: `http://localhost:8000`).

## Organisation du frontend

Le code est organisé par responsabilité : les routes Next.js restent dans `src/app`, tandis que les composants réutilisables, les appels API et les types sont séparés.

| Dossier | Responsabilité |
|---|---|
| `src/app/` | Pages et layouts Next.js. Les fichiers `api/**/route.ts` transmettent les requêtes au backend en utilisant le cookie d’authentification. |
| `src/app/projects/[projectId]/` | Fonctionnalités propres au détail d’un projet : page de composition, liste des tâches, calendrier, commentaires et fenêtre IA. |
| `src/components/` | Composants partagés entre plusieurs pages : navigation, authentification et formulaires projet/tâche. |
| `src/services/` | Appels HTTP du frontend et traitement des réponses API. Les composants passent par ces fonctions plutôt que d’appeler `fetch` directement. |
| `src/types/` | Types TypeScript partagés pour les utilisateurs, projets, tâches et réponses API. |
| `src/assets/` | Images et styles Sass communs, notamment les variables et le reset global. |

### Parcours principaux

- **Projet** : `app/projects/[projectId]/page.tsx` compose la page et coordonne les données; `ProjectTaskList.tsx`, `ProjectTaskCalendar.tsx` et `TaskComments.tsx` gèrent les vues spécialisées.
- **Création ou modification d’une tâche** : `components/Projects/TaskFormModal.tsx` → `services/task.ts` → route proxy `app/api/projects/[projectId]/tasks/route.ts` → API backend.
- **Génération IA** : `app/projects/[projectId]/AiTaskModal.tsx` → `services/task.ts` → route proxy `app/api/projects/[projectId]/tasks/generate/route.ts`. La clé OpenAI reste côté backend.
- **Création ou modification d’un projet** : `components/Projects/ProjectFormModal.tsx` → `services/project.ts` → routes proxy sous `app/api/projects/`.
- **Profil** : `app/profile/page.tsx` → `services/user.ts` → routes proxy sous `app/api/auth/`.

Les composants de page coordonnent les données et les actions. Les composants spécialisés rendent une partie de l’interface, les services centralisent les appels réseau et les types décrivent les échanges avec l’API.

## Production

```bash
npm run build
npm start
```

`npm run lint` vérifie le code avec ESLint; `npm run build` valide la compilation de production.

## Tests et accessibilité

```bash
npm test
npm run test:a11y
npm run lint
npm run build
```

Les tests Vitest vérifient les utilitaires de tri et les composants accessibles.
Les tests axe automatisent une partie des contrôles WCAG 2.1 sur les écrans d’authentification
et de liste des tâches. Ces contrôles ne remplacent pas une revue clavier, contraste, lecteur
d’écran et une vérification responsive complète.

## Architecture

Next.js 16 utilise le modèle App Router :

- `src/app/` contient les vues, les layouts et les routes proxy du serveur Next.js ;
- `src/components/` contient les composants réutilisables ;
- `src/services/` centralise les appels au back-end ;
- `src/types/` décrit les contrats TypeScript échangés avec l'API ;
- `src/assets/` contient les images et les feuilles Sass ;
- les cookies `HttpOnly` sont utilisés pour l'authentification afin que le token ne soit pas accessible à JavaScript.

## Justification des bibliothèques

| Dépendance | Rôle |
|---|---|
| Next.js | Framework React full-stack et routage App Router |
| React | Composants interactifs et gestion locale de l'état |
| TypeScript | Typage des composants, services et réponses API |
| Sass | Styles modulaires et responsive |
| Vitest / jsdom | Tests unitaires et de composants |
| Testing Library | Tests centrés sur l'utilisation réelle de l'interface |
| jest-axe | Détection automatisée de violations d'accessibilité |
| ESLint / typescript-eslint | Analyse statique et vérification des hooks React |

## Authentification et appels API

Les routes frontend sous `src/app/api/` lisent le cookie `auth_token`, transmettent le bearer
token au back-end Express et retournent la réponse API au navigateur. Le token n'est donc
jamais stocké dans `localStorage` ou `sessionStorage`.
