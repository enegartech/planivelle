# Planivelle Phase 1

Settings, nine color families, and themed artwork. The app is still a static site. Open `planivelle` and run `python -m http.server 8000`.

## What changed

- Settings is in the desktop sidebar, directly above About, and replaces the mobile Light/Dark tab.
- Appearance is Light, Dark, or System. System follows the device and updates when the device theme changes.
- Nine theme colors: black, white, blue, green, red, pink, orange, yellow, and purple. Pink remains the default so existing visitors keep the familiar look.
- Companion, logo, and icon colors follow the theme until their match switch is turned off. Each can then use its own color.
- The paw-notebook logo and the navigation icons swap with the resolved color. The original logo file remains the fallback.
- Companion poses keep their existing roles. A color version is used only when that animal has it. Otherwise the original pose is shown, with a short note in Settings.
- Language stays English. The other ten languages are listed in the translation engine for later, and are not offered as if they were already translated.
- Instagram on the About page is https://www.instagram.com/planivelle/
- Storage keys `cozypals.v2`, `cozypals.companion`, `cozypals.lang`, and `cozypals.theme` are unchanged in name. New choices live in `cozypals.appearance`. Saving appearance does not rewrite tasks.

## Files

- `index.html` — shell, early theme boot, Settings in both navigations
- `css/styles.css` — existing layout plus the nine palettes and Settings controls
- `js/appearance.js` — mode, color, and the three sync switches
- `js/assets.js` — generated registry of which colors exist
- `js/app.js` — Settings page, logo and icon painting, companion color
- `js/characters.js` — companion id, still stored as `cozypals.companion`
- `js/i18n.js`, `js/locales/en.js` — Settings copy and future language metadata
- `assets/animals/<id>/<color>/pose-1.webp` … `pose-6.webp` — extracted poses
- `assets/animals/<id>/pose-N.webp` — original poses, kept as the fallback
- `assets/brand/logo-<color>.webp` — notebook emblem in nine colors
- `assets/icons/<color>/<role>.webp` — icons cut from the sticker sheets
- `docs/asset-manifest.json` — sources, gaps, and ambiguous sheets

## Tests in this session

Checked in Cursor’s browser against `http://127.0.0.1:8000` (Chromium). Not tested in Safari or on a phone.

- Settings opens from the desktop sidebar and from the mobile tab bar.
- Blue theme with a pink companion, white logo, and purple icons applied together and survived reload.
- Turning companion sync back on returned the companion to the current theme color.
- Changing the theme color left the independent companion, logo, and icon colors in place.
- Bunny has no red artwork. Choosing red showed the original bunny and the missing-art note, with no broken image.
- A task created on Home was still there after reload and after a broken `cozypals.appearance` value. The app recovered and did not erase `cozypals.v2`.
- Planner still has day and week navigation and search.
- No overflow at 320, 360, 390, 430, 768, 1024, and 1440. At 768 and below the bottom bar is used. At 1024 and 1440 the sidebar is used.
- Light yellow and dark black were inspected. Dark backgrounds stay dark. Text on those backgrounds stays light or dark with the surface, not with a single washed color.
- Logo and icon files that were opened (pink, white, black) match the expected emblem, tulip, and calendar.

## Missing artwork

These colors have no sheet, so the app uses the original pose:

- Bunny: red
- Panda: white
- Fox: black
- Dragon: blue

Sheets that were not used because another sheet already supplied that color, or because the color was not clear:

- Bunny `Six Pastel Bunny Sticker Poses.png` (second pink sheet)
- Panda duplicate `Kawaii Baby Panda Sticker Sheet` filename
- Fox `Six Kawaii Fox Pup Sticker Poses.png` (no color in the name; the orange sheet was used for orange)
- Dragon `Six Adorable Lavender-Spined Baby Dragons.png` (second purple sheet)

There is no separate wordmark in use. The mark is the paw notebook. Small controls such as previous, next, and edit keep simple glyphs. Settings uses a gear, because the sticker sheets have no settings icon.
