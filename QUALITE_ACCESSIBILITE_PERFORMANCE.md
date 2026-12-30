# Rapport qualité, accessibilité et performances

## Vérifications réalisées

### Tests automatisés

- Frontend : 5 tests Vitest réussis, dont deux contrôles axe.
- Backend : 4 tests Node réussis.
- ESLint frontend et backend : réussi.
- Build Next.js : réussi.

### Accessibilité automatisée

Les écrans suivants sont vérifiés avec axe :

- page d'authentification ;
- liste des tâches d'un projet.

Le HTML utilise des titres, des labels de formulaires, des états de focus visibles,
des attributs `aria-*` lorsque les composants le nécessitent, des liens accessibles
et des retours d'erreur avec `role="alert"`.

Ces contrôles ne couvrent pas à eux seuls le niveau WCAG 2.1 AA. Ils doivent être complétés
par les contrôles manuels suivants avant dépôt :

- navigation complète au clavier ;
- ordre de focus et retour du focus après fermeture d'une modale ;
- contraste des textes, boutons et états désactivés ;
- zoom à 200 % ;
- rendu sur mobile, tablette et ordinateur ;
- lecture avec un lecteur d'écran.

### Responsivité

Les mises en page utilisent des largeurs fluides, des grilles adaptatives, des media queries
et des contrôles en retrait sous 640 px ou 700 px. Une vérification visuelle sur les principaux
viewports reste à effectuer avec Lighthouse, Wave ou les outils navigateur.

### Performance

Lighthouse doit être exécuté sur le serveur de production Next.js, et non sur `next dev` :
le serveur de développement ajoute notamment son WebSocket, ses ressources de diagnostic et
des réponses non mises en cache, ce qui fausse les mesures de JavaScript, de cache et de
chargement. Arrêter d'abord le serveur de développement (`Ctrl+C`) pour libérer le port avant
de construire et lancer la production :

```bash
cd frontend
npm run build
npm start
```

Vérifier le port annoncé par `npm start` et auditer exactement cette URL : si le port par défaut
est encore occupé, Next.js peut en choisir un autre, laissant l'ancien serveur de développement
accessible sur `localhost:3000`. Utiliser aussi un profil Chrome sans extensions (ou vérifier
qu'elles sont désactivées en navigation privée), car elles peuvent ajouter du JavaScript, des
tâches longues et des décalages de mise en page.

Lancer Lighthouse sur `/`, `/dashboard`, `/projects` et `/projects/<id>` en modes bureau et
mobile, en conservant les mêmes conditions entre les comparaisons. Le rapport du 30 décembre
2026 fourni pendant le diagnostic ne constitue pas une mesure de référence de la production :
il signale les bundles Next de développement et les extensions Chrome, dont 462 ms de tâches
principales et plus de 1,7 Mo de JavaScript inutilisé. Réévaluer les alertes JavaScript, police,
cache, décalages de mise en page et tâches principales sans ces facteurs avant d'en déduire une
modification du code.

## Points confirmer

- contraste des couleurs orange/blanc ;
- contraste des badges de statut ;
- accessibilité des menus utilisant `<details>/<summary>` ;
- focus des modales ;
- lisibilité des listes longues ;
- temps de chargement des écrans avec l'API locale ;
- absence d'appels réseau redondants lors des changements d'état.
