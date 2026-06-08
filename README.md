# CDN Secure Downloader

Téléchargez et analysez vos bibliothèques JavaScript/CSS depuis des CDN avec vérification d'intégrité SRI et analyse de sécurité.

## Description

`CDN Secure Downloader` est une application front-end basée sur Vue 3 qui permet de :

- télécharger des bibliothèques depuis un CDN
- vérifier l'intégrité SRI des fichiers téléchargés
- analyser la sécurité des fichiers JavaScript/CSS
- rechercher des versions sûres via l'API OSV
- auditer des configurations JSON de dépendances

## Fonctionnalités principales

- **Téléchargement unique** d'une bibliothèque CDN avec vérification de SRI
- **Téléchargement groupé** à partir d'un fichier JSON de configuration
- **Analyse de vulnérabilités OSV** pour une version spécifique ou un ensemble de packages
- **Recherche de versions sûres** par package et liste JSON
- **Rapport PDF** et export ZIP des fichiers téléchargés
- **Analyse statique** des imports, exports, modules et patterns dangereux

## Structure du projet

- `index.html` — point d'entrée de l'application
- `vue/app.js` — initialisation de l'application Vue et du routeur
- `vue/router/home-router.js` — définition des routes
- `vue/view/HomeView.js` — page d'accueil
- `vue/view/DownloaderView.js` — interface de téléchargement et analyse
- `vue/view/SearchSafeVersionView.js` — recherche de versions sûres via OSV
- `vue/view/AuditView.js` — audit de vulnérabilités à partir de fichiers JSON
- `vue/app/DownloadLibrairiesApp.js` — logique de téléchargement, SRI et OSV
- `vue/app/SearchSafeVersionApp.js` — logique de recherche de versions et d'analyse OSV
- `vue/components/DropZone.js` — composant drag & drop pour l'import de fichiers JSON

## Utilisation

1. Ouvrir le projet via un serveur local.
   - Par exemple, lancez `start_serve.cmd` si disponible.
   - Sinon utilisez un serveur simple comme `python -m http.server` depuis le dossier `src`.

2. Ouvrez `http://localhost:xxxx` dans le navigateur.

3. Naviguez dans l'application :
   - **Accueil** pour accéder aux fonctionnalités principales
   - **Définir les bibliothèques** pour préparer un fichier JSON
   - **Téléchargeur** pour télécharger et analyser des fichiers CDN
   - **OSV Search** pour trouver des versions sûres et analyser des dépendances
   - **Audit** pour auditer une configuration JSON via l'API OSV

## Format JSON attendu

Le fichier JSON de configuration doit contenir une liste de bibliothèques sous la clé `libraries` :

```json
{
  "version": "1.0",
  "createdAt": "2026-06-05T19:38:09.773Z",
  "libraries": [
    {
      "name": "Bootstrap",
      "version": "5.3.8",
      "cdnUrl": "https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.8/js/bootstrap.bundle.min.js",
      "integrity": "sha512-...",
      "type": "js"
    },
    {
      "name": "Vue",
      "version": "3.5.22",
      "cdnUrl": "https://cdnjs.cloudflare.com/ajax/libs/vue/3.5.22/vue.global.min.js",
      "integrity": "sha512-...",
      "type": "js"
    }
  ]
}
```

## Points importants

- L'application fonctionne mieux via un serveur local plutôt qu'en ouvrant `index.html` directement, surtout pour les requêtes fetch vers des APIs externes.
- La recherche de vulnérabilités OSV dépend du service externe `https://api.osv.dev`.
- Les analyses de fichiers utilisent le navigateur et les APIs Web standard comme `fetch`, `FileReader`, `crypto.subtle`, `jsPDF` et `JSZip`.

## Technologies utilisées

- Vue 3
- Vue Router
- Bootstrap 5
- jsPDF
- JSZip
- CodeMirror
- PrismJS

## Licence

MIT
