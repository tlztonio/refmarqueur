# Refmarqueur 👁️‍🗨️

Refmarqueur shows your browser's bookmarks as images and videos, with tags to find your refs fast.

[`>DEMO`](https://refmarqueur.residenceprincipale.net) &nbsp; [`refmarqueur-chrome.zip`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip) &nbsp; [`refmarqueur-firefox.xpi`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi) &nbsp; [`français`](#refmarqueur-en-français)

![The gallery](docs/gallery.png)

**Why?** I keep all my refs in my bookmarks, but I never see what they look like before I click. And sorting them is a pain.

---

## What it does

- Gallery or list of all your bookmarks, with each site's share image or a capture
- Tags that combine: medium, type and style
- Works with your native bookmarks, and everything stays on your machine
- Video of one area of the page, to keep an interaction; it plays when you hover the card
- Export of everything (links, tags, images, videos) in a single file, if you need it

---

## Install with an AI

For Claude Code, Codex or Cursor:

```text
Install this extension for me: https://github.com/tlztonio/refmarqueur
Follow the README, put it in ~/Extensions/refmarqueur
and walk me through the clicks you can't do yourself.
Don't touch my bookmarks or my other settings.
```

## Install by hand

<details open>
<summary><b>Chrome, Helium, Arc, Brave, Edge</b></summary>

1. Download [`refmarqueur-chrome.zip`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip) and unzip it into a folder you will keep.
2. Open this page and turn on Developer mode:
   ```text
   chrome://extensions
   ```
3. Click “Load unpacked” and pick the folder.

To update, replace the files in the folder and click <kbd>↻</kbd>.

</details>

<details>
<summary><b>Firefox (140 or later)</b></summary>

1. Download [`refmarqueur-firefox.xpi`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi) (right click, “Save link as”).
2. Open this page, click “Load Temporary Add-on” and pick the file:
   ```text
   about:debugging#/runtime/this-firefox
   ```

The file isn't signed by Mozilla, so Firefox removes it when you close it. To keep it, two options:

- use Firefox Developer Edition or Nightly, set `xpinstall.signatures.required` to `false` in `about:config`, then open the `.xpi`;
- have it signed with your own account on [addons.mozilla.org](https://addons.mozilla.org/developers/) (“On your own” distribution).

</details>

---

## Use

Your bookmarks are already in the gallery when you open it. To fetch their images, go to `Folders → Settings → Find the missing images`.

| Shortcut | |
|:--|:--|
| <kbd>Alt</kbd> <kbd>Shift</kbd> <kbd>B</kbd> | adds the open site |
| <kbd>Alt</kbd> <kbd>Shift</kbd> <kbd>G</kbd> | opens the gallery |
| <kbd>?</kbd> | shows the other shortcuts |

> [!WARNING]
> If you uninstall the extension, your bookmarks stay, but the tags, images and videos are deleted. They don't follow you to another computer either. In both cases, export them from Settings.

## The code

```text
extension/   loads as is in Chrome, no dependencies
build.mjs    builds the Chrome and Firefox versions
```

---

# Refmarqueur, en français

Refmarqueur affiche les favoris de ton navigateur en images et vidéos, avec des tags pour retrouver tes refs rapidement.

[`>DEMO`](https://refmarqueur.residenceprincipale.net) &nbsp; [`refmarqueur-chrome.zip`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip) &nbsp; [`refmarqueur-firefox.xpi`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi)

![La galerie](docs/galerie.png)

**Pourquoi?** je garde toutes mes refs en favoris, mais je vois jamais à quoi ça ressemble avant de cliquer dessus. Et c'est chiant à trier.

---

## Ce que ça fait

- Galerie ou liste de tous tes favoris, avec l'image de partage ou une capture de chaque site
- Tags qui se combinent : médium, type et style
- Fonctionne avec tes favoris natifs, et tout reste sur ta machine
- Vidéo d'une zone de la page, pour garder une interaction ; elle se joue au survol de la carte
- Export de tout (liens, tags, images, vidéos) dans un seul fichier, si besoin

---

## Installer avec une IA

Pour Claude Code, Codex ou Cursor :

```text
Installe-moi cette extension : https://github.com/tlztonio/refmarqueur
Suis le README, mets-la dans ~/Extensions/refmarqueur
et guide-moi pour les clics que tu ne peux pas faire.
Ne touche ni à mes favoris ni à mes autres réglages.
```

## Installer à la main

<details open>
<summary><b>Chrome, Helium, Arc, Brave, Edge</b></summary>

1. Télécharge [`refmarqueur-chrome.zip`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-chrome.zip) et décompresse-le dans un dossier que tu gardes.
2. Ouvre cette page et active le mode développeur :
   ```text
   chrome://extensions
   ```
3. Clique sur « Charger l'extension non empaquetée » et choisis le dossier.

Pour mettre à jour, remplace les fichiers du dossier et clique sur <kbd>↻</kbd>.

</details>

<details>
<summary><b>Firefox (140 ou plus récent)</b></summary>

1. Télécharge [`refmarqueur-firefox.xpi`](https://github.com/tlztonio/refmarqueur/releases/latest/download/refmarqueur-firefox.xpi) (clic droit, « Enregistrer la cible du lien »).
2. Ouvre cette page, clique sur « Charger un module complémentaire temporaire » et choisis le fichier :
   ```text
   about:debugging#/runtime/this-firefox
   ```

Le fichier n'est pas signé par Mozilla, donc Firefox l'enlève quand tu le fermes. Pour le garder, deux solutions :

- prendre Firefox Developer Edition ou Nightly, passer `xpinstall.signatures.required` à `false` dans `about:config`, puis ouvrir le `.xpi` ;
- le faire signer avec ton compte sur [addons.mozilla.org](https://addons.mozilla.org/developers/) (distribution « On your own »).

</details>

---

## Utiliser

Tes favoris sont déjà dans la galerie à l'ouverture. Pour récupérer leurs images, va dans `Dossiers → Réglages → Chercher les images manquantes`.

| Raccourci | |
|:--|:--|
| <kbd>Alt</kbd> <kbd>Maj</kbd> <kbd>B</kbd> | ajoute le site ouvert |
| <kbd>Alt</kbd> <kbd>Maj</kbd> <kbd>G</kbd> | ouvre la galerie |
| <kbd>?</kbd> | affiche les autres raccourcis |

> [!WARNING]
> Si tu désinstalles l'extension, tes favoris restent, mais les tags, images et vidéos sont effacés. Ils ne te suivent pas non plus sur un autre ordinateur. Dans les deux cas, exporte-les depuis les Réglages.

## Le code

```text
extension/   se charge tel quel dans Chrome, pas de dépendances
build.mjs    fabrique les versions Chrome et Firefox
```
