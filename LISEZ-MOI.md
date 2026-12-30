# Le Baobab — site front-end

## Ouvrir le site
Décompressez le dossier puis ouvrez `index.html` (connexion Internet requise pour Bootstrap, les icônes et les polices).
Les autres pages du site, y compris l'administration, se trouvent dans `pages/`.

## À remplacer avant la mise en ligne
| Quoi | Où |
|---|---|
| WhatsApp, téléphone, e-mail, adresse, horaires, réseaux, frais de livraison | `assets/js/config.js` |
| Produits et prix (exemples) | `assets/js/data/produits.js` |
| Actualités (exemples) | `assets/js/data/actualites.js` |
| Logo | `assets/images/logo-baobab.svg` |
| Illustrations provisoires | `assets/images/` |
| Histoire, avis clients | `pages/about.html`, `index.html` |
| Mentions légales | `pages/mentions-legales.html` |
| Nom de domaine | `sitemap.xml`, `robots.txt` |

## Administration (démonstration)
`pages/admin/login.html` — identifiant `admin`, mot de passe `demo`.

- Elle n'est **pas sécurisée** et ne voit que les données du navigateur utilisé.
- Les commandes réelles arrivent par WhatsApp, pas dans le tableau de bord.
- Pour publier des changements de produits ou de paramètres : « Exporter », puis remplacez le fichier dans le site.
- Si vous avez modifié des produits ou paramètres dans l'administration, ce navigateur affiche cette version locale.

Pour une mise en ligne publique, retirez le dossier `pages/admin/` (et le lien « Administration » dans `assets/js/layout.js`)
tant qu'un backend PHP/MySQL n'est pas en place.
