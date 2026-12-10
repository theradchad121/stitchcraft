# Feature parity matrix

Historical snapshot: this matrix tracked the Phase 0/1 preservation extraction. The original feature families remain in Create and are covered by exact source preservation plus runtime and browser regression tests. Studio now implements PDF/image imports, offline OCR, the component library, mixed builds and Studio persistence; see README.md and TESTING.md for current release behavior. The rows below describe the frozen reference correspondence, not the current product completeness.

| Current feature | New module or planned replacement | Status |
|---|---|---|
| Prompt parsing | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Manual combination builder | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Catalog browsing | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Colors and palettes | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Pattern generation | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Generator settings | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Prototype geometry | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Visual preview | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Full pattern output | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Saved project library | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Duplication | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Personal text editing | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Revision history | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Round and component progress | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Crochet working mode | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Daily undo | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Readiness and techniques | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Finishing and paired parts | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Project health and reminders | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Assembly diagrams | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Yarn and gauge notebook | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Guided companion | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Project dashboard and resume | Derived progress counts, last-worked metadata, pace estimates from completion timestamps, search/sort and continue-last; no stored schema change | IMPROVED |
| Yarn inventory and shopping | Local inventory in the classic workspace, active-project needs, owned-yarn comparison and checkable shopping list | IMPROVED |
| End-of-round count check | Per-step actual-count comparison in classic Working mode and Studio projects, without changing instructions or progress | IMPROVED |
| Gauge-aware resizing | Desired-size gauge plan plus per-round suggested totals and estimated row count; advisory only | IMPROVED |
| Compact pattern card | Two-column printable reference card with optional large-print layout for generated and Studio projects | IMPROVED |
| Pattern instruction presentation | Compact single-crochet, repeat, magic-loop and count formatting across view, working, print, export and Studio capture; stored arithmetic remains unchanged | IMPROVED |
| Canvas layout controls | Center horizontal/vertical and snap-to-grid for the selected layer, with existing undo/redo | IMPROVED |
| Progress photos | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Comfort and completion tools | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Print and text export | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Backup restore | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Deletion recovery | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Legacy recovery | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Multi-tab protection | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| UI preferences and accessibility | Compatibility modules in src/engine or src/ui; same behavior | PARITY REACHED |
| Development architecture | Preserved compatibility modules plus separate Studio model, persistence and workflow modules; deterministic offline build | IMPROVED |
| Browser storage/time/ID access | Injected runtime factory; UI no longer accesses those ambient services directly | TESTED |
| Legacy normalization and validation | Isolated domain codec; five public operations; 30 standalone behavior checks, including yarn and completion-timestamp fields | TESTED |
| Core project operations | Save/upsert, duplicate, revision snapshots/coalescing and backup import planning; 19 standalone checks plus existing browser flows | TESTED |
| Browser storage | Transactional Studio IndexedDB; verified raw archives; original keys retained and operational | TESTED |
| PDF sources / OCR / crop | Multiple retained sources, offline English OCR, reviewed parts, page crops | TESTED |
| Component library and freeform build | Search/filter, independent layers, transformations, ten-part mixed-source acceptance and exact reload | TESTED |

Studio acceptance details and coverage limits are in TESTING.md. Preserve unsupported/legacy records and source provenance in future changes.
