# Planivelle branding audit (Stage B)

Official name: **Planivelle**. Tagline: **A little joy in every plan.**

## User-facing text changed
- Page title and meta description (`index.html`). The description includes the tagline.
- Desktop sidebar and mobile header: logo and the name "Planivelle".
- About page: title, intro, tagline, follow line, note, and the bug-report and feature-request email subjects (`js/locales/en.js`, `js/app.js`).
- Companion selector intro (`js/locales/en.js`).
- Backup file name: `planivelle-backup-YYYY-MM-DD.json`.
- Backup `app` field in newly exported files: `Planivelle`.
- Import messages for invalid files and for backups from a newer version (`js/app.js`).

## Intentionally retained identifiers
These are storage keys. Renaming them would make existing data unreadable.

| Identifier | Where | Why it is kept |
|---|---|---|
| `cozypals.v2` | `js/app.js` | Task database |
| `cozypals.v1` | `js/app.js` | Legacy data for the one-time migration |
| `cozypals.v2.unreadable-backup` | `js/app.js` | Copy of unreadable saved data |
| `cozypals.v2.before-import` | `js/app.js` | Snapshot taken before a backup import |
| `cozypals.theme` | `index.html`, `js/app.js` | Theme choice |
| `cozypals.companion` | `js/characters.js` | Companion choice |
| `cozypals.lang` | `js/i18n.js` | Language choice |

## Compatibility
- Old CozyPals backups import unchanged. Both the schema-2 format with `app: "CozyPals"` and the version-1 format are accepted, because the import does not check the `app` field.
- The GitHub Pages URL, the repository, and the deployment structure are unchanged.
- Browser storage is isolated by origin, so data does not move to a new URL or custom domain without an export and import.
- Companion choices are stored separately and are not part of backup files.

## Logo
- Source: `assets/brand/planivelle-logo.png`. This is the original file, unchanged (SHA-256 begins `01cbafd9`).
- Web copy: `assets/brand/planivelle-logo-512.png`. It's a Lanczos downscale of the original to 512 px, with transparency kept. It's used in the sidebar, the mobile header, and the About page.
- Favicon and app icons: not yet applied. They await your approval.
