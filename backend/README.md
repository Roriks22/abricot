# Abricot.co — API back-end (Node.js / Express)

API REST de l'application **Abricot.co**, SaaS de gestion de projets et de tâches.
Elle fournit l'authentification, la gestion des projets, des tâches, des commentaires,
des rôles par projet, du tableau de bord personnel et de la génération IA.

> Stack : Node.js 20+, Express 5, Prisma 6 (SQLite), JWT, Swagger (OpenAPI 3).

---

## 🚀 Installation et démarrage

```bash
# 1. Variables d'environnement : copiez le fichier d'exemple puis changez JWT_SECRET
cp .env.example .env
# Ajoutez OPENAI_API_KEY au .env pour activer la génération de tâches par IA

# 2. Dépendances
npm install

# 3. Base de données : génération du client Prisma, migrations et jeu de données de test
npm run setup

# 4. Serveur de développement (rechargement automatique)
npm run dev
```

- API : http://localhost:8000
- Documentation interactive (Swagger UI) : http://localhost:8000/api-docs
- Spécification OpenAPI JSON : http://localhost:8000/api-docs.json
- Santé de l'API : http://localhost:8000/health

L'URL de l'API utilisée par Swagger suit la variable `PORT` du fichier `.env` (8000 par défaut).
Pour lancer la documentation, démarrez l'API avec `npm run dev`, puis ouvrez `/api-docs`.

| Script              | Rôle                                                               |
| ------------------- | ------------------------------------------------------------------ |
| `npm run dev`       | Démarre l'API avec rechargement automatique                        |
| `npm start`         | Démarre l'API                                                      |
| `npm run setup`     | Génère le client Prisma, applique les migrations et peuple la base |
| `npm run seed`      | Réinitialise les données de test (⚠️ vide la base)                 |
| `npm run db:studio` | Ouvre Prisma Studio pour explorer la base                          |
| `npm run lint`      | Analyse statique du code (ESLint)                                  |
| `npm test`          | Exécute les tests unitaires Node.js                                |

### Comptes de test

Tous les comptes ont le mot de passe **`P@ssword123`**.

| Utilisateur    | Email                | Rôle notable                                        |
| -------------- | -------------------- | --------------------------------------------------- |
| Alice Martin   | alice@example.com    | Propriétaire du projet « Application E-commerce »   |
| Bob Dupont     | bob@example.com      | Administrateur du projet « Application E-commerce » |
| Caroline Leroy | caroline@example.com | Contributrice du projet « Application E-commerce »  |
| Emma Rousseau  | emma@example.com     | Propriétaire du projet « Système de Gestion RH »    |

Les autres comptes (david, francois, gabrielle, henri, isabelle, jacques @example.com) sont membres d'autres projets.

### CORS

Seules les origines listées dans `CORS_ORIGINS` (fichier `.env`) peuvent appeler l'API depuis un navigateur.
Par défaut : `http://localhost:3000` (Next.js) et `http://localhost:5173` (Vite).

---

## 🗂️ Structure du projet

```
prisma/              Schéma de données et migrations
scripts/seed.js      Jeu de données de test
src/
  app.js             Configuration Express (sécurité, CORS, routes, erreurs)
  index.js           Démarrage du serveur
  config/swagger.js  Configuration OpenAPI (schémas communs)
  routes/            Déclaration des routes + documentation @openapi
  controllers/       Logique des endpoints
  middleware/        Authentification JWT, contrôle d'accès aux projets
  utils/             Validation, permissions, réponses, tri...
```

---

## 🔐 Droits d'accès

Tous les utilisateurs ont le même compte ; leurs droits dépendent de leur rôle **dans chaque projet**.

| Action                                       |   Propriétaire    |  Administrateur   |   Contributeur    | Non-membre |
| -------------------------------------------- | :---------------: | :---------------: | :---------------: | :--------: |
| Créer un projet (on en devient propriétaire) |        ✅         |        ✅         |        ✅         |     ✅     |
| Consulter le projet et ses tâches            |        ✅         |        ✅         |        ✅         |   ❌ 403   |
| Modifier le projet                           |        ✅         |        ✅         |      ❌ 403       |   ❌ 403   |
| Ajouter / retirer des contributeurs          |        ✅         |        ✅         |      ❌ 403       |   ❌ 403   |
| Supprimer le projet                          |        ✅         |      ❌ 403       |      ❌ 403       |   ❌ 403   |
| Créer / modifier / supprimer une tâche       |        ✅         |        ✅         |        ✅         |   ❌ 403   |
| Commenter une tâche                          |        ✅         |        ✅         |        ✅         |   ❌ 403   |
| Modifier un commentaire                      | auteur uniquement | auteur uniquement | auteur uniquement |     ❌     |
| Supprimer un commentaire                     |        ✅         |        ✅         | auteur uniquement |     ❌     |

Le propriétaire est exposé avec le rôle `ADMIN` dans le champ `userRole` des projets.

---

## 📡 Endpoints

Toutes les routes, sauf `/auth/register`, `/auth/login` et `/health`, nécessitent le header
`Authorization: Bearer <token>`.

|     | Méthode            | Route                                             | Description                                                              |
| --- | ------------------ | ------------------------------------------------- | ------------------------------------------------------------------------ |
| ✅  | POST               | `/auth/register`                                  | Inscription                                                              |
| ✅  | POST               | `/auth/login`                                     | Connexion                                                                |
| ✅  | GET / PUT          | `/auth/profile`                                   | Lire / modifier son profil                                               |
| ✅  | PUT                | `/auth/password`                                  | Modifier son mot de passe                                                |
| ✅  | GET                | `/users/search?query=`                            | Rechercher des utilisateurs (autocomplete)                               |
| ✅  | GET / POST         | `/projects`                                       | Lister ses projets / créer un projet                                     |
| ✅  | GET / PUT / DELETE | `/projects/:id`                                   | Détail / modification / suppression d'un projet                          |
| ✅  | POST               | `/projects/:id/contributors`                      | Ajouter un contributeur                                                  |
| ✅  | DELETE             | `/projects/:id/contributors/:userId`              | Retirer un contributeur                                                  |
| ✅  | GET                | `/dashboard/assigned-tasks`                       | Tâches assignées (les plus urgentes d'abord)                             |
| ✅  | GET                | `/dashboard/projects-with-tasks`                  | Projets où l'on a des tâches assignées                                   |
| ✅  | GET                | `/dashboard/stats`                                | Statistiques personnelles                                                |
| ✅  | GET                | `/projects/:id/tasks`                             | Tâches d'un projet                                                        |
| ✅  | GET                | `/projects/:id/tasks/:taskId`                     | Détail d'une tâche                                                        |
| ✅  | POST               | `/projects/:id/tasks/generate`                    | Générer des propositions de tâches avec OpenAI                           |
| ✅  | POST               | `/projects/:id/tasks`                             | Créer une tâche avec ses assignations                                     |
| ✅  | PUT / DELETE       | `/projects/:id/tasks/:taskId`                     | Modifier / supprimer une tâche                                            |
| ✅  | GET / POST         | `/projects/:id/tasks/:taskId/comments`            | Lister / ajouter des commentaires                                         |
| ✅  | GET / PUT / DELETE | `/projects/:id/tasks/:taskId/comments/:commentId` | Lire / modifier / supprimer un commentaire                                |

La génération de tâches nécessite une variable `OPENAI_API_KEY` configurée uniquement sur le serveur backend.
Le prompt et le contexte du projet sont transmis à OpenAI pour produire les propositions.

### Format des réponses

```jsonc
// Succès
{ "success": true, "message": "Projet créé avec succès", "data": { "project": { ... } } }

// Erreur
{ "success": false, "message": "Accès refusé au projet", "error": "FORBIDDEN" }

// Erreur de validation (400)
{ "success": false, "message": "Données invalides", "error": "VALIDATION_ERROR",
  "data": { "errors": [{ "field": "title", "message": "Le titre de la tâche est requis" }] } }
```

| Code HTTP | Codes `error` utilisés                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------- |
| 400       | `VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_QUERY`, `INVALID_ASSIGNEES`                                      |
| 401       | `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `INVALID_CURRENT_PASSWORD`                                             |
| 403       | `FORBIDDEN`                                                                                                   |
| 404       | `NOT_FOUND`, `PROJECT_NOT_FOUND`, `TASK_NOT_FOUND`, `COMMENT_NOT_FOUND`, `USER_NOT_FOUND`, `MEMBER_NOT_FOUND` |
| 409       | `EMAIL_ALREADY_EXISTS`, `USER_ALREADY_MEMBER`                                                                 |
| 500       | `INTERNAL_SERVER_ERROR`                                                                                       |

---

## 🧭 Revue de la pull request `feature/tasks-read`

La PR `feature/tasks-read` présente les routes de lecture des tâches. Elle doit être relue
avant fusion avec `main`. Les points de revue sont notamment :

- le contrôle d'accès au projet ;
- la vérification de l'appartenance de la tâche au projet ;
- les codes HTTP et les réponses d'erreur ;
- le tri par priorité puis par échéance ;
- les performances des relations Prisma ;
- la documentation OpenAPI.

La revue doit être tracée sous forme de commentaires GitHub ou de revue de PR et distinguer
les problèmes bloquants, les améliorations et les simples questions.

## Architecture et choix techniques

Le back-end suit une séparation par responsabilités :

- `routes/` déclare les endpoints et leurs schémas Swagger ;
- `controllers/` contient la logique métier ;
- `middleware/` vérifie le JWT et les droits d'accès au projet ;
- `utils/` centralise validation, permissions, tri et format des réponses ;
- `lib/prisma.js` expose le client Prisma partagé ;
- `prisma/schema.prisma` définit les utilisateurs, projets, membres, tâches, assignations et commentaires.

L'accès aux données utilise Prisma avec SQLite en développement. Les créations dépendantes
de tâches et d'assignations sont réalisées dans une transaction Prisma. Les secrets sont
chargés depuis `.env` et ne sont jamais retournés à l'API.

## Justification des dépendances

| Dépendance | Rôle |
|---|---|
| Express | Framework HTTP REST minimal pour Node.js |
| Prisma | ORM, migrations et relations avec SQLite |
| bcryptjs | Hachage des mots de passe |
| jsonwebtoken | Authentification par JWT |
| cors / helmet / morgan | CORS, sécurité HTTP et journalisation |
| dotenv | Chargement des variables d'environnement |
| swagger-jsdoc / swagger-ui-express | Documentation OpenAPI interactive |
| nodemon / ESLint / globals | Développement, rechargement et qualité du code |

## Tests

```bash
npm test
npm run lint
npm run setup
```

Les tests couvrent les validations, les règles de tri et les fonctions métier disponibles
dans `test/`.

---

## 🤝 Contribution

- Une branche par fonctionnalité ou correction (`feature/...`, `fix/...`), fusionnée dans `main` via une pull request relue.
- Messages de commit explicites, au format [Conventional Commits](https://www.conventionalcommits.org/fr/) (`feat:`, `fix:`, `docs:`...).
- Ne versionnez jamais le fichier `.env` ni la base de données locale.
