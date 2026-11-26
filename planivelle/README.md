# Planivelle

A little joy in every plan. Planivelle is a cute, cozy planner for tasks, with a companion you choose. Everything runs in the browser, with no account and no server.

## Contents

- `index.html`: the app shell
- `css/styles.css`: all styles
- `js/i18n.js`: translation engine (language detection, lookups, text direction)
- `js/locales/en.js`: English translations (the source catalog for other languages)
- `js/characters.js`: the twelve character packs and the companion setting
- `js/app.js`: the app logic (Home, Planner, About, companion selector, storage and backup)
- `assets/animals/<animal>/pose-1.webp` to `pose-6.webp`: 72 transparent character poses

## Run it locally

Open a terminal in this folder (the one that contains `index.html`) and run:

    python3 -m http.server 8000

Then open http://localhost:8000 in your browser. Stop the server with Ctrl+C.

You can also double-click `index.html`, but running through a local server is recommended so that your data stays in one place.

## Deploy to GitHub Pages

1. Create a new repository on GitHub, or use an existing one.
2. Upload the contents of this folder to the repository root, so that `index.html` sits at the top level. Do not upload the containing folder itself.
3. In the repository, open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. After a minute or two, the site is available at `https://<your-username>.github.io/<repository-name>/`.

All paths in the project are relative, so the app works from a subfolder address.

## Settings

Appearance, the main color, the companion, and the logo and icon colors are chosen in Settings. They are stored in this browser under `cozypals.appearance`. The older `cozypals.theme` key is still updated with light, dark, or system. Tasks stay in `cozypals.v2` and are not changed when you change appearance.

## Your data

Tasks, preferences, and the chosen companion are saved in your browser's local storage for the address you use. Each address keeps its own data, so `localhost:8000` and your GitHub Pages address do not share tasks. Use **Export** on the Home page to back up your data, and **Import** to restore it.

## Character poses

Each animal's pose roles are listed in `js/characters.js` (`CHARACTER_POSES`). The reasoning, confidence levels, and notes for all 72 poses are in `docs/pose-manifest.md`. To change which pose an animal uses for a role, edit that table. Poses can serve more than one role.

## Character poses

Each animal's pose roles are listed in `js/characters.js` (`CHARACTER_POSES`). The reasoning, confidence levels, and notes for all 72 poses are in `docs/pose-manifest.md`. To change which pose an animal uses for a role, edit that table. Poses can serve more than one role.
