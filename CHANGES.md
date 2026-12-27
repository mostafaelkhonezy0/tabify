# Tabify changes to Bonjourr

Tabify is a modified version of [Bonjourr](https://github.com/victrme/Bonjourr)
by Victor Azevedo and Tahoe Beetschen, released under the GNU General Public
License version 3. The original license text is in `LICENSE.md` and is not
modified. This file records what Tabify changed, as GPL-3.0 section 5(a) asks.

## Changes

### 2026-12-26

- `src/manifests/chrome.json`, `edge.json`, `firefox.json`, `manifest.webmanifest`:
  renamed the extension to Tabify, new version 1.0.0, Tabify icons, new
  description, new Firefox add-on id, `favicon` permission added on Chromium.
- `_locales/*/messages.json`: extension name and description renamed to Tabify;
  Arabic and English descriptions rewritten.
- `src/index.html`: page language Arabic, direction right to left, title Tabify,
  new prayer block inside the clock.
- `src/styles/tabify.css`: new file, the whole Tabify skin (Thmanyah Sans font
  faces, palette, no-shadow rule, layout, folder tabs, prayer line).
- `src/styles/style.css`: imports the new `tabify.css` last.
- `src/assets/fonts/`: added Thmanyah Sans (five weights, WOFF2). The font is
  not part of Bonjourr and is not GPL; see the note below.
- `src/scripts/defaults.ts`: Arabic first, dark identity, no text shadow, no
  backgrounds (flat colour), weather and greetings off, supporters off.
- `src/scripts/utils/translations.ts`: sets `dir` on the document from the
  language.
- `src/scripts/features/clock/date.ts`: Hijri date on the second line for
  Arabic.
- `src/scripts/features/prayer/`: new. Prayer times computed on the device
  (Egyptian General Authority of Survey angles), next prayer and countdown.
- `src/scripts/features/links/helpers.ts`: site icons come from Chrome's own
  favicon cache (`_favicon`) instead of the Bonjourr server, with a letter tile
  fallback. Removed the Bonjourr favicon proxy calls.
- `src/scripts/features/links/index.ts`: same favicon change on the error path.
- `src/scripts/tabify/seed.ts`: new. First-run folders and links.
- `src/scripts/index.ts`: wires the prayer widget and the first-run seed.
- `tasks/build.ts`: copies the font folder, copies the Tabify icons, keeps
  `.woff2` urls external in the CSS build.

## Font notice

Thmanyah Sans is bundled because the user asked for it. It is free for personal
and commercial use, but the Thmanyah license forbids redistributing the font
files or making them available for download. That matters if Tabify is
published on a store or distributed publicly. See `THMANYAH-FONT-NOTICE.md`.

### 2026-12-27 (same session, after the owner's decision)

- Reverted the Tabify palette, layout, folder-tab order, link-tile and switch
  styling. Bonjourr's own identity (colours, layout, components) is used as is.
  `src/styles/tabify.css` now carries only the font faces, the font family and
  the prayer line.
- `src/scripts/defaults.ts`: dark mode and the greeting/weather block back to
  upstream defaults.
- Arabic copy: three wrong strings corrected in `_locales/ar/translations.json`
  ("مساء الطيب" to "مساء الخير", "لا توجد تحديد" to "لا يوجد تحديد",
  "مظهر العلامة التبويبية" to "مظهر التبويب").
- What remains changed: the name and icons, Thmanyah Sans, Arabic RTL, the
  Hijri line, the prayer widget, Chrome's favicon source, backgrounds set to a
  flat colour, first-run folders, and Bonjourr's own promo/announcement and
  supporters notice turned off.
