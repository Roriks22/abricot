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

Les vérifications disponibles portent actuellement sur le build Next.js et les tests.
Lighthouse n'a pas encore été lancé dans ce dépôt. Avant dépôt, lancer l'application puis
Lighthouse sur les pages `/`, `/dashboard`, `/projects` et `/projects/<id>` en modes bureau
et mobile. Conserver les résultats avec ce rapport.

## Points à confirmer manuellement

- contraste des couleurs orange/blanc ;
- contraste des badges de statut ;
- accessibilité des menus utilisant `<details>/<summary>` ;
- focus des modales ;
- lisibilité des listes longues ;
- temps de chargement des écrans avec l'API locale ;
- absence d'appels réseau redondants lors des changements d'état.
