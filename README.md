# Refmarqueur 👁️‍🗨️

Your bookmarks, as pictures. A browser extension that turns the bookmarks you already have into a gallery you can search, tag and sort. For Chrome (and Helium, Arc, Brave, Edge…) and Firefox, in English and French.

**[Try it in your browser](https://refmarqueur.residenceprincipale.net)** · [Version française plus bas](#refmarqueur-en-français)

![The gallery](docs/gallery.png)

## Install

### With a prompt

Paste this into Claude Code, Codex, Cursor or any agent that can use your computer:

```text
Install the Refmarqueur browser extension for me: https://github.com/tlztonio/refmarqueur

1. If you can't tell which browser I use, ask me.
2. Download the latest release:
   Chrome, Brave, Edge, Arc, Helium: https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip
   Firefox 140 or later: https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi
3. For Chrome and its cousins, unzip it into a folder that will stay there: ~/Extensions/refmarqueur. If it already exists, replace the files inside: it's an update.
4. Then walk me through the clicks you can't do yourself: chrome://extensions, Developer mode, Load unpacked, pick the folder (or ↻ for an update). For Firefox, follow the README.
5. Don't change any other browser setting and don't touch my bookmarks.
```

### Chrome, Helium, Brave, Edge, Arc

1. Download [`refmarqueur-chrome.zip`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip) and unzip it into a folder you will keep.
2. Open `chrome://extensions` and turn on Developer mode.
3. Click “Load unpacked” and pick that folder.

To update, replace the files in the folder and click ↻ on the extension.

### Firefox (140 or later)

The file isn't signed by Mozilla, so regular Firefox only keeps it until it closes:

1. Download [`refmarqueur-firefox.xpi`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi) (right click, “Save link as”).
2. Open `about:debugging#/runtime/this-firefox`, click “Load Temporary Add-on” and pick the file.

To keep it, either:

- use Firefox Developer Edition or Nightly: set `xpinstall.signatures.required` to `false` in `about:config`, then open the `.xpi`;
- or have the `.xpi` signed with your own account on [addons.mozilla.org](https://addons.mozilla.org/developers/) (“On your own” distribution).

### First launch

Your bookmarks are already there, without images. In Folders → Settings, “Find the missing images” fetches them. The language follows your browser; you can change it in Settings too.

## What it does

- **Gallery or list** of all your bookmarks, with each site's share image or a capture.
- **Tags that add up**: web + studio + weird shows what has all three.
- **Add in one click**: the extension icon saves the open page with its title, folder, tags and image.
- **Area recordings**: draw a frame on the page, record an interaction, and it plays when you hover the card.
- **Backup**: links, tags, images and videos in one file, which you can open in another browser.

## Where things are stored

Links, titles and folders are your browser's native bookmarks, in Chrome and in Firefox. Whatever you change in the gallery changes there, and the other way round. Tags, images and videos have no place in native bookmarks, so the extension keeps them on your computer. If you uninstall it, the bookmarks stay; tags, images and videos go, unless you exported them.

There is no server and no account. The extension only visits the sites you save, to fetch their image.

## Shortcuts

| Key | |
|---|---|
| `Alt Shift B` | add the open site |
| `Alt Shift G` | open the gallery |
| `/` | search |
| `F` or `D` | folders |
| `L` | list or grid |
| `S` | select |
| `?` | help |

## Firefox differences

- Recordings are made of successive captures: up to 30 frames per second, fewer on a heavy page or a large screen. They come out as `.webm`.
- Firefox doesn't share site icons: the site's initial is shown until its icon has been fetched.

## In the code

No dependencies and no compile step: `extension/` loads as is in Chrome.

- `extension/`: shared code and the Chrome manifest
- `firefox/`: what is specific to Firefox (manifest, video recorder)
- `site/`: the website, with the real gallery running on made-up bookmarks
- `extension/theme.css`: colours, font and sizes
- `extension/seed/seed.json`: the tags offered at the start

Strings are written in place, in both languages: `T('français', 'English')`.

```
node build.mjs            # builds both versions into dist/
node tests/firefox.mjs    # tests the Firefox version in a throwaway profile
node site/build.mjs       # builds the website into dist/site
```

`FIREFOX=/path/to/firefox` points the test somewhere other than the macOS location.

---

# Refmarqueur, en français

Tes favoris, en images. Une extension qui transforme les favoris que tu as déjà en galerie, à fouiller, taguer et ranger. Pour Chrome (et Helium, Arc, Brave, Edge…) et Firefox, en français et en anglais.

**[Essaie-la dans ton navigateur](https://refmarqueur.residenceprincipale.net)**

![La galerie](docs/galerie.png)

## Installer

### Avec un prompt

Colle ça dans Claude Code, Codex, Cursor ou un autre agent qui a accès à ton ordinateur :

```text
Installe-moi l'extension de navigateur Refmarqueur : https://github.com/tlztonio/refmarqueur

1. Si tu ne sais pas quel navigateur j'utilise, demande-moi.
2. Télécharge la dernière version :
   Chrome, Brave, Edge, Arc, Helium : https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip
   Firefox 140 ou plus récent : https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi
3. Pour Chrome et ses cousins, décompresse-la dans un dossier qui restera là : ~/Extensions/refmarqueur. S'il existe déjà, remplace les fichiers dedans : c'est une mise à jour.
4. Guide-moi ensuite pour les clics que tu ne peux pas faire : chrome://extensions, mode développeur, « Charger l'extension non empaquetée », choisir le dossier (ou ↻ pour une mise à jour). Pour Firefox, suis le README.
5. Ne change aucun autre réglage du navigateur et ne touche pas à mes favoris.
```

### Chrome, Helium, Brave, Edge ou Arc

1. Télécharge [`refmarqueur-chrome.zip`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip) et décompresse-le dans un dossier que tu gardes.
2. Ouvre `chrome://extensions` et active le mode développeur.
3. Clique sur « Charger l'extension non empaquetée » et choisis ce dossier.

Pour mettre à jour, remplace les fichiers du dossier et clique sur ↻ sur l'extension.

### Firefox (140 ou plus récent)

Le fichier n'est pas signé par Mozilla, donc le Firefox classique ne le garde que jusqu'à sa fermeture :

1. Télécharge [`refmarqueur-firefox.xpi`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi) (clic droit, « Enregistrer la cible du lien »).
2. Ouvre `about:debugging#/runtime/this-firefox`, clique sur « Charger un module complémentaire temporaire » et choisis le fichier.

Pour le garder, au choix :

- Firefox Developer Edition ou Nightly : dans `about:config`, passe `xpinstall.signatures.required` à `false`, puis ouvre le `.xpi` ;
- ou fais signer le `.xpi` avec ton compte sur [addons.mozilla.org](https://addons.mozilla.org/developers/) (distribution « On your own »).

### Au premier lancement

Tes favoris sont déjà là, sans image. Dans Dossiers → Réglages, « Chercher les images manquantes » les récupère. La langue suit celle du navigateur, et se change aussi dans les Réglages.

## Ce que ça fait

- **Galerie ou liste** de tous tes favoris, avec l'image de partage ou une capture de chaque site.
- **Des tags qui s'ajoutent** : web + studio + weird montre ce qui a les trois.
- **Ajout en un clic** : l'icône de l'extension enregistre la page ouverte, avec son titre, son dossier, ses tags et son image.
- **Vidéo d'une zone** : dessine un cadre sur la page, filme une interaction, elle se joue au survol de la carte.
- **Sauvegarde** : liens, tags, images et vidéos dans un seul fichier, que tu peux ouvrir dans un autre navigateur.

## Où c'est stocké

Les liens, les titres et les dossiers sont les favoris natifs du navigateur, dans Chrome comme dans Firefox. Ce que tu changes dans la galerie change là-bas, et inversement. Les tags, images et vidéos n'ont pas de place dans les favoris natifs : l'extension les garde sur ton ordinateur. Si tu la désinstalles, les favoris restent ; les tags, images et vidéos partent, sauf si tu les as exportés.

Il n'y a ni serveur ni compte. L'extension va seulement chercher l'image des sites que tu enregistres, sur ces sites.

## Raccourcis

| Touche | |
|---|---|
| `Alt Maj B` | ajouter le site ouvert |
| `Alt Maj G` | ouvrir la galerie |
| `/` | chercher |
| `D` ou `F` | dossiers |
| `L` | liste ou grille |
| `S` | sélectionner |
| `?` | aide |

## Ce qui change dans Firefox

- La vidéo est faite de captures successives : jusqu'à 30 images par seconde, moins sur une page lourde ou un grand écran. Elle sort en `.webm`.
- Firefox ne donne pas les icônes des sites : l'initiale du site s'affiche tant que l'icône n'a pas été récupérée.
