# Tabify

تاب جديد لكروم، عربي من الأول: ساعة وتاريخ هجري، مواقيت الصلاة لمحافظتك، خلفيات ونقوش، روابط سريعة، بحث، ملاحظات، ومؤقّت.

---

## Tabify

An Arabic-first new tab page for Chrome and Edge: clock and Hijri date, on-device prayer times, backgrounds with textures, quick links, search, notes and a pomodoro timer.

### Features

- **Clock and date** — 24-hour digital clock (12-hour switch), analog option, Gregorian date with the Hijri (Umm al-Qura) date under it.
- **Prayer times** — six times computed on the device from your city's coordinates (Egyptian General Authority method by default). No network, no account.
- **Backgrounds** — solid colour, image provider, URL, or a local file, with a texture overlay on top: 27 patterns, each with its own colour, opacity and density.
- **Quick links** — folders, site icons, right-click to edit, browser bookmarks import.
- **Search and notes** — search bar with a selectable engine, and a notes area.
- **Pomodoro** — pomodoro, break and long break modes with custom minutes, an alarm, a counter that keeps running across tabs, and a focus switch that enlarges the timer.
- **Arabic first** — full RTL, Thmanyah Sans across the interface, Egyptian Arabic copy, zero shadows.

### Install

1. Download the release ZIP and unpack it into a folder you keep.
2. Open `chrome://extensions` and turn on Developer mode.
3. Choose "Load unpacked" and pick the folder.
4. Every new tab opens on Tabify.

### Build

```sh
deno task chrome   # build for Chrome into release/chrome
deno task edge     # build for Edge
```

The version comes from the `VERSION` file and drives the manifest and the in-app footer.

### License

GPL-3.0 — see `LICENSE.md`. Tabify is a fork of [Bonjourr](https://github.com/victrme/Bonjourr) by Victor Azevedo and Tahoe Beetschen, and keeps the same licence. Bundled notices: `THMANYAH-FONT-NOTICE.md` (Thmanyah Sans) and `HUGEICONS-NOTICE.md` (Hugeicons free set, MIT).
