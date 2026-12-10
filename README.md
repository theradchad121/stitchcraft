# StitchCraft Studio 2.8

StitchCraft Studio turns a crochet idea into a checked amigurumi pattern. It keeps
the original generator, catalog, palettes, notebook and recovery tools in
**Create**, then adds local PDF/image imports, offline English OCR, reusable parts,
visual mixed builds and combined projects with frozen instructions.

## Open the app

Double-click **Open StitchCraft.cmd**, or open **dist/StitchCraft.html** in a
current Edge, Chrome, Firefox or Safari. No installation, account, server or
internet connection is needed. Keep the HTML in a stable location and use the same
browser: moving the file or changing browsers can create a separate library.

## Bring existing projects

1. Open the original StitchCraft file in the browser where its projects are saved.
2. Export its JSON backup from My patterns / Backups & recovery.
3. Open this app and choose **Backups & recovery → Import backup / pack**.
4. Review the guided-pattern import dialog, then import.
5. Keep the original file and backup until the imported projects are checked.

The supplied original is untouched and preserved in **legacy/StitchCraft.html**.
All development and test data used isolated browser profiles.

## Three ways to work

- **Create:** prompt or manual combination builder, colors, traits, outfits,
  accessories, construction style, gauge, live concept preview and working mode.
- **Import:** PDFs and images stay on the device. Review detected parts, run
  offline English OCR on scans, or crop an illustration into a reusable part.
- **Combine:** add built-in, generated and imported parts as independent layers,
  arrange them, save the build, then create a crochet project with its own
  instructions, progress, notes, photos and print/PDF output.

**Part library** holds reusable parts and the full built-in catalog. **Projects**
shows guided and combined projects together. **Backups & recovery** exports the
whole library, including original files and photos.

## Current highlights

- **Guided fit and calibration:** record swatch and finished measurements, compare
  them with the plan, and apply a corrected gauge.
- **Pattern health and instruction search:** find count mismatches, repeated or
  skipped rows and missing totals, then search inside saved instructions.
- **Stitch map:** review each step’s written count with count bars and
  increase/decrease badges.
- **Yarn tools:** inventory, shopping list, project reservations, photo color
  matching and a stash-first catalog finder.
- **Finish & check:** guided assembly, a printable care/safety label, time and cost
  estimate, yarn sufficiency check and an advisory assembly audit.
- **Beginner coach:** first-round guidance, plain-English row explanations,
  left-handed technique diagrams and offline stitch animations.
- **Share packs:** download a readable HTML pattern that also contains a validated,
  re-importable copy of the project.
- **Custom rows:** turn written rounds into a normal Studio project while checking
  totals as you type.
- **Global search:** Ctrl/Cmd+K or `/` searches projects, parts, sources,
  instructions, catalog bases and tools.
- **Accessibility:** skip link, keyboard navigation, native dialogs, reduced-motion
  and higher-contrast support, large controls and printable-output exclusions.

## Offline and installed use

The single HTML file works by itself. The served **dist** folder also includes a
web-app manifest, icon and service worker. `npm run build` also regenerates the
GitHub Pages iPhone bundle in `dist/iphone` from the same dist. The included Pages workflow publishes that folder. The worker caches only the app shell,
versions its cache by build id so updates are not trapped behind an old cache, and
still leaves the standalone file independent of the server.

PDF and OCR resources are stored gzip-compressed inside the HTML and expanded only
when needed. This keeps the current build near **6 MB instead of 14 MB**. PDF import
and OCR need a browser with `DecompressionStream` (current Edge, Chrome, Firefox,
Safari or equivalent); the rest of the app still works without it.

## Useful details

- Editing a library part does not change saved builds or projects. A build can
  explicitly adopt the latest part version.
- Unsaved build changes trigger a leave warning. Project progress and part edits
  save after successful database commits.
- A picture collage cannot establish gauge, proportions, stitch compatibility or
  attachment geometry. Review and sample mixed patterns before crocheting.
- OCR and parser confidence are extraction aids, not crochet validation. Original
  files and extracted text remain available.
- Export a full backup regularly. Browser storage is not a substitute for a
  separate backup file.

## Tests

The current suite was run with Playwright 1.62.1 and the installed Edge executable:
**38 legacy browser checks, 45 app browser checks, 16 catalog round-trip checks and 128 offline Studio checks**
pass, along with 5,532 preserved engine cases, 64 Pig checks, 431 catalog-gap
checks, 32 standalone single-part checks and the preservation gate. The iPhone packaging check also covers the install panel (first-load and installed), PNG icons, safe areas and bare-URL offline navigation. Other browsers and physical crochet samples have not been release-tested.

See the [workflow guide](docs/USER_GUIDE.md), [single-parts catalog](docs/PARTS_CATALOG.md), [test evidence](docs/TESTING.md),
[developer guide](docs/DEVELOPMENT.md) and [changelog](docs/CHANGELOG.md).
