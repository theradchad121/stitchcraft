# Phase 1 source modules

These compatibility modules share their original script scope and execute in manifest order. Edit source modules, then build; do not edit the generated dist file. The generation recipe is intentionally still one large function.

Increment 0.2.0 adds three modules before the UI: platform/runtime.js, platform/browser-runtime.js, and domain/legacy-codec.js. Increment 0.3.0 adds domain/project-service.js for project operations. These have no corresponding single reference line. The codec gathers validation previously spread across UI storage, notebook, companion and comfort modules. The project service gathers save, duplication, revision and import-planning logic. The table below retains the original extraction spans for navigation; byte sizes describe the initial extraction, not the current edited files. Current module count: 37 JavaScript modules.

| Module | Reference start line | UTF-8 bytes |
|---|---:|---:|
| src/engine/01-catalog-core.js | 182 | 8117 |
| src/engine/02-catalog-creatures.js | 223 | 14216 |
| src/engine/03-compatibility.js | 312 | 5901 |
| src/engine/03b-single-parts-catalog.js | — | 5719 |
| src/engine/04-prompt-vocabulary.js | 353 | 2050 |
| src/engine/05-prompt-parser.js | 358 | 10125 |
| src/engine/06-stitch-primitives.js | 412 | 8800 |
| src/engine/07-fitted-openings.js | 473 | 4283 |
| src/engine/08-construction.js | 504 | 18507 |
| src/engine/09-construction-order.js | 576 | 5880 |
| src/engine/10-validation.js | 612 | 15866 |
| src/engine/11-generation.js | 643 | 88477 |
| src/engine/12-text-and-api.js | 1035 | 1981 |
| src/ui/01-core-rendering.js | 1038 | 14111 |
| src/ui/02-preview-and-builder.js | 1084 | 30657 |
| src/ui/03-storage-and-projects.js | 1163 | 17981 |
| src/ui/04-working-and-library.js | 1290 | 11975 |
| src/ui/05-anatomy.js | 1345 | 14180 |
| src/ui/06-palettes-and-print.js | 1438 | 7030 |
| src/ui/07-prototype-artwork.js | 1457 | 2623 |
| src/ui/08-design-guidance.js | 1472 | 8650 |
| src/ui/09-section-preferences.js | 1506 | 6361 |
| src/ui/10-daily-tools.js | 1544 | 15406 |
| src/ui/11-notebook-and-restore.js | 1603 | 12100 |
| src/ui/12-finishing-and-pairs.js | 1628 | 9158 |
| src/ui/13-health-and-notes.js | 1646 | 6147 |
| src/ui/14-search-and-cards.js | 1657 | 7414 |
| src/ui/15-pattern-preview.js | 1667 | 20633 |
| src/ui/16-sorted-catalog.js | 1736 | 2687 |
| src/ui/17-yarn-and-loop-display.js | 1747 | 6984 |
| src/ui/18-guided-companion.js | 1763 | 17380 |
| src/ui/19-comfort-and-photos.js | 1807 | 18269 |
| src/ui/20-bootstrap.js | 1831 | 214 |
