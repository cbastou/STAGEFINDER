# StageFinder

Catalogue de stages en HTML, CSS et JavaScript. Chaque fiche met l'entreprise en avant et garde le secteur, la ville, l'adresse, le téléphone, l'e-mail, le site web, la durée, la rémunération et la date limite.

## Ouvrir le site

Ouvre `index.html` dans un navigateur. Aucun serveur ni installation n'est nécessaire.

Le site utilise uniquement le thème **Darkroom**, une affiche typographique noire et blanche : fond noir, panneaux blancs, texte noir sur les panneaux et blanc sur le fond, transitions douces. Il n'y a plus de thème clair ni de bouton de thème.

Les textes sont composés en **Inter**. Les titres, dont « Mes options de stage » et « Trouvez l'offre, créez la fiche. », utilisent **Helvetica** (avec Arial en secours). Les deux titres ont la même construction : première ligne pleine, seconde ligne en contour.

La police Inter (SIL Open Font License 1.1) est intégrée au CSS en base64 pour fonctionner sans serveur et sans accès réseau. La police Avara reste dans `fonts/` avec sa licence, mais le site ne l'utilise plus.

## Fonctions

- Ajouter une fiche avec le bouton **Ajouter un stage**.
- Modifier ou supprimer une fiche depuis sa carte.
- Rechercher par mot-clé, filtrer par secteur, par ville et par suivi, trier les fiches.
- **Compteurs** en haut du catalogue : nombre de stages, de secteurs et de villes, puis demandes envoyées, relancées et en attente. Ils suivent le statut de chaque fiche en temps réel.
- **Proposition de mail** : chaque carte propose un mail de candidature prêt à copier, adapté au stage et à l'entreprise. Deux versions sont disponibles : première candidature et relance. Vous pouvez préciser les dates du stage cherché : elles apparaissent dans le texte et restent enregistrées pour les prochains mails. Glissez aussi vos fichiers (CV, portfolio, lettre de motivation) dans la zone prévue : le mail les mentionne. L'objet et le texte se modifient librement : vos modifications sont gardées, et le bouton **Régénérer le texte** repart du modèle. Le bouton **Ouvrir dans ma messagerie** prépare un mail complet.

  Un lien de messagerie ne peut pas transporter de fichiers. Ils restent sur votre ordinateur : joignez-les dans le mail avant l'envoi, la liste vous évite de les oublier.
- **Suivi de la candidature** : six boutons sur chaque carte indiquent l'état de la demande : pas envoyé, envoyé, relancé, en attente, réponse positive ou réponse négative. Le filtre **Suivi** permet de retrouver les fiches à relancer.
- **Recherche d'offres** : l'onglet en haut du site interroge Jooble, puis crée une fiche à partir d'une offre. Voir la section ci-dessous.
- Exporter le catalogue en fichier JSON et le réimporter plus tard.
- Les fiches sont sauvegardées automatiquement dans le navigateur (`localStorage`).

Huit fiches d'exemple sont fournies au premier lancement. Elles sont fictives et démarrent toutes sur **Pas envoyé** : modifie-les ou supprime-les.

## Recherche d'offres avec Jooble

L'onglet **Recherche d'offres** envoie une requête POST à l'API Jooble avec les mots-clés et le lieu saisis. Les offres s'affichent avec l'entreprise, l'intitulé, le lieu, le salaire et un extrait. Le bouton **Créer la fiche** ouvre le formulaire déjà rempli : vérifiez les informations, puis enregistrez. Le lien de l'annonce est gardé dans la fiche.

1. Demandez une clé gratuite sur [fr.jooble.org/api/about](https://fr.jooble.org/api/about). Chaque pays a sa propre clé.
2. Ouvrez l'onglet **Recherche d'offres**, collez la clé et lancez une recherche.
3. La clé et les derniers mots-clés restent dans ce navigateur (`localStorage`). Ils ne sont pas envoyés ailleurs qu'à Jooble.

La formule gratuite de Jooble limite le nombre de requêtes par jour. Le quota indiqué par Jooble s'applique.

### Si le navigateur est bloqué

Jooble protège son API (Cloudflare, CORS). Un appel direct depuis une page web peut échouer, même avec une clé valide. Dans ce cas, utilisez le relais fourni :

```bash
node jooble-proxy.js
```

Ouvrez ensuite **Recherche d'offres → Le navigateur est bloqué ?** et indiquez `http://localhost:8787`. Le relais transmet la requête à Jooble et ajoute les en-têtes CORS. Il tourne seulement sur votre ordinateur : le site doit être ouvert en local, pas sur GitHub Pages.

Le relais ne garde ni la clé ni les résultats. Arrêtez-le avec `Ctrl+C`.

## Publier sur GitHub Pages

1. Crée un dépôt sur GitHub.
2. Envoie `index.html`, les dossiers `css`, `js` et `fonts`, ce fichier `README.md` et, si vous voulez le relais, `jooble-proxy.js`.
3. Dans le dépôt, ouvre **Settings → Pages**.
4. Dans **Build and deployment**, choisis **Deploy from a branch**, puis la branche `main` et le dossier `/ (root)`.
5. Enregistre. Le site sera disponible à l'adresse `https://UTILISATEUR.github.io/NOM-DU-DEPOT/`.

Les chemins sont relatifs : le site fonctionne aussi dans un sous-dossier.

## Données

Les fiches restent dans le navigateur qui les a créées. Pour passer d'un ordinateur à un autre, utilise **Exporter** puis **Importer**. Le fichier exporté ne contient pas de données sensibles autres que celles saisies dans les fiches.

Le prénom, la formation, les coordonnées et les dates de stage saisis pour les mails restent aussi dans ce navigateur. Ils ne sont jamais envoyés à un serveur. Les fichiers glissés dans la fenêtre de mail ne sont ni copiés ni envoyés : seuls leurs noms servent au texte.
