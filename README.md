# Bookmarks

Tes favoris en galerie : des images, des tags, une recherche. Extension pour Chrome (et Helium, Arc, Brave, Edge…) et Firefox.

*A visual gallery for your browser bookmarks, with tags, search and video captures. The interface is in French.*

![La galerie](docs/galerie.png)

## Ce que ça fait

- **Galerie ou liste** de tous tes favoris, avec l'image de partage ou une capture de chaque site.
- **Tags qui se combinent** : web + studio + weird montre ce qui a les trois.
- **Ajout en un clic** : l'icône de l'extension enregistre la page ouverte, avec son titre, son dossier, ses tags et son image.
- **Vidéo d'une zone** : dessine un cadre sur la page, filme une interaction, elle se joue au survol de la carte.
- **Dossiers** : ce sont ceux de ton navigateur. Tu glisses une carte dans un dossier, le favori est déplacé.
- **Sauvegarde** : liens, tags, images et vidéos dans un seul fichier, que tu peux relire dans un autre navigateur.

Tout reste sur ton ordinateur. L'extension n'a pas de serveur ; elle va seulement chercher l'image des sites que tu enregistres, sur ces sites.

## Installer

Télécharge la dernière version dans les [Releases](../../releases/latest).

### Chrome, Helium, Brave, Edge, Arc

1. Décompresse `bookmarks-chrome-….zip` dans un dossier que tu gardes.
2. Ouvre `chrome://extensions` et active le mode développeur.
3. « Charger l'extension non empaquetée », puis choisis ce dossier.

### Firefox (140 ou plus récent)

Le fichier n'est pas signé par Mozilla, donc le Firefox classique ne l'accepte que jusqu'à sa fermeture :

1. Ouvre `about:debugging#/runtime/this-firefox`.
2. « Charger un module complémentaire temporaire », puis choisis `bookmarks-firefox-….xpi`.

Pour le garder, deux possibilités :

- Firefox Developer Edition ou Nightly : dans `about:config`, passe `xpinstall.signatures.required` à `false`, puis ouvre le `.xpi`.
- Firefox classique : fais signer le `.xpi` avec ton compte sur [addons.mozilla.org](https://addons.mozilla.org/developers/) (distribution « On your own »).

### Au premier lancement

Tes favoris sont déjà là, sans image. Dans Dossiers → Réglages, « Chercher les images manquantes » les récupère.

## Raccourcis

| Touche | |
|---|---|
| `Alt Maj B` | ajouter le site ouvert |
| `Alt Maj G` | ouvrir la galerie |
| `/` | chercher |
| `D` | dossiers |
| `L` | liste ou grille |
| `S` | sélectionner |
| `?` | aide |

## Ce qui change dans Firefox

- La vidéo est faite de captures successives : jusqu'à 30 images par seconde, moins sur une page lourde ou un grand écran. Elle sort en `.webm`.
- Firefox ne donne pas les icônes des sites : l'initiale du site s'affiche tant que l'icône n'a pas été récupérée.

## Dans le code

Pas de dépendance, pas d'étape de compilation : `extension/` se charge tel quel dans Chrome.

- `extension/` : le code commun et le manifeste Chrome
- `firefox/` : ce qui est propre à Firefox (manifeste, enregistreur vidéo)
- `extension/theme.css` : couleurs, police et tailles
- `extension/seed/seed.json` : les tags proposés au départ

```
node build.mjs            # prépare les deux versions dans dist/
node tests/firefox.mjs    # teste la version Firefox dans un profil jetable
```

`FIREFOX=/chemin/vers/firefox` indique au test un autre emplacement que celui de macOS.
