# Architecture

The delivered app is a local, self-contained HTML build with no runtime network dependencies. scripts/build.cjs assembles ordered source modules, styles, and gzip-compressed PDF/OCR payloads. The payloads are expanded only when their feature is used; this keeps the current build near 6 MB instead of 14 MB. Browsers without `DecompressionStream` retain the rest of the app but cannot open the PDF/OCR tools.

## Preserved application

src/engine contains the original recipe/catalog/parser/validation engine in its required order. src/ui retains the original wrapper order and browser rendering. src/platform and src/domain isolate browser services, normalization and project operations. The compatibility layer deliberately keeps its original storage contract and rendering instead of converting arbitrary imported directions into generated geometry.

## Studio modules

- model.js: pure record, component, layer, parser, count-warning, OCR-cleanup, materials, gauge/resize, project pace, version/diff, snapshot and reference-remapping functions.
- format.js: presentation-only compact instruction formatter and count display bridge. It formats rows for display/export without changing stored engine rows or validation.
- yarn-data.js: one shared source for yarn weights and display labels used by the inventory and Single parts.
- yarn.js: local yarn inventory, active-project needs, shopping calculations, the Studio-header Yarn dialog and an on-demand stash-first catalog finder. It caches only catalog palette/weight/yardage metadata, not full generated patterns. Inventory and shopping checks live in the classic workspace so they travel with normal JSON backups. Yarn labels come from the shared yarn-data.js source.
- count-check.js: end-of-round count entry, descriptive feedback and a step-by-step recovery sequence in classic Working mode, persisted per project step without changing instructions or counters.
- pattern-card.js: compact two-column pattern card and large-print layout for generated and Studio projects, printed through the existing browser print path.
- project-pace.js: records completion timestamps for guided projects through the existing persistence path; Studio completion handlers record the same timestamps directly.
- store.js: IndexedDB v2 transactions with a `meta` store, lazy assets, asset-key/removal helpers, raw legacy archives and verification. Captures raw storage before classic initialization.
- payload.js: decodes the compressed embedded PDF/OCR resources with `DecompressionStream`; text and binary payloads are expanded only on demand.
- pdf.js: small dependency-free PDF writer for direct combined-pattern export. It emits only ASCII text and does not execute source content.
- ui.js: navigation, safe HTML helpers, dialogs, part library and generated-pattern bridge.
- import.js: local PDF extraction/rendering, review, original retention and crops.
- ocr.js: embedded English model and local worker; no external runtime fetches.
- builder.js: independent layer state, history, transforms, image overlays and PNG export.
- projects.js: immutable instruction snapshots, instance-specific working progress, end-of-round checks and completion timestamps.
- dashboard.js: derived project progress, overview counts, pace presentation, sorting, continue-last selection and the Projects dashboard layer. Pace calculations read completion timestamps but the dashboard does not add persisted fields.
- preview-realism.js: Studio-only stylized artwork for generated patterns, including dedicated standalone silhouettes, stitch texture, form shading and anatomy details. The legacy preview remains unchanged.
- combine-lab.js: independent held, back, head and feature layers, finish plans and colour resolution, compatibility rules, presets (including backup import/export), remixing and the generated combination manifest.
- single-parts.js: standalone generic head, body, limb, face, ear, tail, wing, horn, fin, hoof, thumb and tentacle patterns in three sizes. The last five add length and taper choices. It uses engine stitch primitives and validation, but does not read the catalog or combination presets. It reads the part types, sizes, parser words, counts and legacy keys from engine/03b-single-parts-catalog.js; generated parts catalog checks keep the docs and fixture synchronized. It can copy, download, save the piece to the Part library, or attach it to a saved Studio or guided project as a new project copy with matched settings and text-only join notes. A local text parser also reads a short part request such as "one extra leg, 8 cm, DK yarn" without AI or network access. It previews the parsed type, size, length, taper and quantity before the user applies the choices. When the request includes a cm target, it adds or removes straight rows in round pieces and full-width rows in flat pieces so the generated pattern's stated height is within 1 cm of the target. The preview shows that build height before generation. Size controls width; if the current size is too tall for a short target, it tries smaller sizes and reports the size used. Taper still shapes adjustable ends, while a named length preset is replaced by the cm target. An applied target survives size, taper and yarn edits. If no size can reach the target, the preview reports the closest height and disables generation. Requests without a cm target keep the existing preset rows.
- combine-preview.js: schematic overlay, selected layer/finish colours and placement caption for the selected combination layers. It is deliberately separate from pattern artwork and does not claim physical fit.
- backup.js: portable dependency closure, post-export asset verification, validation, transactional merge and recovery UI.
- tools.js: part version history/diffs, gauge and resize-guide dialogs, materials, Working mode, sample project, automatic metadata backups, health/cleanup, diagnostics and capability checks.
- followups.js: calibration feedback, pattern health, instruction search, stitch maps, project yarn reservations, share-pack round trips, PWA install/storage diagnostics, accessibility and portability reporting and photo color sampling. It hooks existing Studio actions and renderers without changing the preserved source.
- beginner-coach.js: start-here card, offline plain-English row helper, four basic stitch entries, short offline animation classes and a persistent left-handed diagram view in the existing technique guide. It wraps presentation renderers only and never rewrites stored rows.
- project-extras.js: one **Finish & check** entry point for guided assembly, care/safety labels, time and cost ranges, measured yarn sufficiency and semantic reference audits. New progress fields stay on the project record; classic attachment checks reuse the existing component checklist.
- custom-pattern.js: a one-part custom-row designer with live written-count feedback. It persists ordinary source, part, build and project records, and adds the same live feedback to the existing part editor.
- ../pwa: optional manifest, icon and service worker copied beside the built HTML for served install/offline use. The build id is a content hash, so reproducible rebuilds produce identical output. The worker cache name and index URL include that id, so a new build cannot be masked by an older worker cache; it caches only the app shell. The single HTML file remains standalone.
- bootstrap.js: starts after classic setup; classic operation survives Studio initialization failure.

The central Projects screen links both systems. Generated projects retain their existing full tools. Combined/imported projects have their own working UI because their prose cannot safely be represented as arithmetically validated generated stitch geometry. The same editor lock protects both persistence paths.

No automatic source content is executed. PDF text is escaped when rendered. Backup assets are checked before writes and again before export. Automatic backups are metadata-only; complete originals require the full backup path. The preservation gate removes only explicit additive Studio blocks and reverses audited extractions, then requires exact original bytes.
