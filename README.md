# SportRéserve

Réservation de six équipements municipaux du 14 au 20 décembre 2026.

## Installation et lancement

1. Télécharger le projet et ouvrir son dossier dans VS Code.
2. Installer l’extension Live Server de Ritwick Dey.
3. Faire un clic droit sur index.html et choisir « Open with Live Server ».

Le site utilise un serveur local pour charger les fichiers JSON.

## Choix techniques et sources

- HTML structure la page. La classe .carte sert aux six équipements. L’identifiant filtre-type est unique.
- CSS adapte le nombre de colonnes à la largeur de la fenêtre avec [@media sur MDN](https://developer.mozilla.org/fr/docs/Web/CSS/Reference/At-rules/@media).
- JavaScript natif suffit pour cette petite application. Il permet de modifier le contenu sans installer de framework.
- [Fetch sur MDN](https://developer.mozilla.org/fr/docs/Web/API/Fetch_API/Using_Fetch) explique comment demander les fichiers JSON. await attend la réponse.
- [localStorage sur MDN](https://developer.mozilla.org/fr/docs/Web/API/Window/localStorage) conserve les identifiants réservés après actualisation. Les coordonnées restent hors du stockage. Les réservations sont propres au navigateur et à l’adresse du site.

## Difficultés rencontrées

Le Five du Parc B ferme à 18 h. Le planning affiche « Fermé » si le fichier ne contient aucune entrée pour cette heure.
Pour éviter les trous dans une réservation, la fonction selectionner trie les heures et compare chaque début à la fin précédente.
Sur mobile, le tableau défile horizontalement et la colonne des heures reste visible.

## Exemple à tester

Choisir le gymnase Jean-Jaurès le 14 décembre à 8 h, 9 h et 10 h.
Les trois heures coûtent 84 € pour un particulier ou 36 € pour une association.
Une quatrième heure doit être refusée, tout comme un groupe de 31 personnes.
Confirmer avec des données fictives, puis recharger la page pour vérifier que les heures restent réservées.
