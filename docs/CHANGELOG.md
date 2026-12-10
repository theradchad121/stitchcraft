# Project changes

## Unreleased — Review pass

- Keep the iPhone install panel from hiding the first screen. On first load the details start closed and keep the 50 px summary's native disclosure triangle. At 390×844 the offline build's panel is 125 px instead of 487 px open, and “What will you make?” starts at 513 px instead of 875 px with the primary “Create my pattern” control at 666 px. The live first-load audit after Q20 measures a 99 px panel, heading 488 px and primary control 641–691 px; the offline status line wraps, which explains the 26 px difference. The change is scoped to the iPhone build; pattern output and desktop layout are unchanged. Add three Studio browser checks; the Studio suite then had 119 checks.
- Raise the main iPhone pattern-editor controls to 44 px. The jump chips are 44 (was 34), the prompt and quiet actions 44 (38–40), selects and inputs 44 (43), all generator summaries at least 44 (21–22), and “Hide this guide” 44 (was 19). The page-heading bottom margin drops to 7 px so the taller jump row fits the first screen: Gauge ends at 843 px instead of 860 px, with the heading and primary control unchanged. The install panel, pattern output and shared desktop file are untouched. The My patterns entry and library close/backup controls remain open; the Studio Backups & recovery view's backup buttons are already 44 px. Add one Studio browser check; the Studio suite now has 120 checks.
- Make the iPhone pattern toolbar tappable. Save, Edit, Export instructions and Print / PDF now render at least 44 px tall and wide at 390 px, the “Export, print & edit” summary has a 44 px row, and the export controls keep 10 px gaps. The change is scoped to the iPhone build; pattern output and desktop layout are unchanged. Add one Studio browser check; the Studio suite now has 116 checks.
- Make the iPhone setup guide match the live app. It now starts with Add to Home Screen and offline verification, explains in-app updates, and no longer asks users to create a GitHub repository or upload a ZIP. Self-hosting stays as a short optional note for developers; PDF import and OCR state the iOS 16.4 requirement.
- Fix an iPhone startup crash. The iPhone footer now links straight to the setup guide, and the app no longer assumes that the desktop single-file download link exists. The deferred mobile script used to remove that link before startup finished, which showed “Unable to initialize: null is not an object”. A reviewed substitution keeps the frozen app gate intact.
- Add the quality review and its fixes. Unreachable typed lengths cannot be saved or attached. Personally edited guided projects are not offered as part targets. The attach preview shows target length, rows, stitches and yarn allowance. Quantity above one now adds the correct number of guided rounds, yarn and piece totals. Duplicate assembly blocks are removed by added-part order, and custom parts keep their identity in Change. Materials show a stitch total, and `main` colors resolve to the real color. The iPhone build gets safe-area spacing, a confirmation before reload, bare-URL offline navigation, a collapsed panel after installation, PNG 192/512 maskable icons, and a tracked `dist/iphone` Pages output. Quantity progress keys also survive reload. The Studio suite now has 115 checks, and the new iPhone packaging check runs in the full suite. The Pages build now writes a fixed gzip OS byte, so Windows and Linux produce the same committed bundle.
- Add **Change** and **Remove** actions for a generic part added to a guided copy. Both actions save a full revision first, keep all existing progress on the original parts, and leave a clear history entry. A change can select another part, size or target length, and the replacement starts unchecked. Removing a part also clears its rows, component checks, guide checks, paired links, round notes and assembly block. Attach, change and remove now recalculate the guided copy's stitch total, row total and yarn allowance, and update its color palette and per-color yarn list. Add one Studio browser check; the Studio suite now has 111 checks.
- Simplify the exact-length build. Round and flat parts now use one row builder, fixed parts derive their plain-row change from the same generated piece, and request size selection builds only the candidates it can choose. Attach now reads the current form before matching, so the preview, saved part and attached copy use the same target length. No new test count.
- Add an editable **Target length (cm, optional)** field to the Single parts form. An offline request fills it, and editing it updates the pattern and output directly without reading the request again. A part change clears it, and a direct value must stay between 0.5 and 100 cm. Add one Studio browser check; the Studio suite now has 110 checks.
- Add a Studio browser check for an applied 12 cm request after attach-target selection. The check selects a large Studio target, changes the target to small, and confirms the part still builds 12 cm. It also confirms the new target size is used after reselecting the target. The Studio suite then had 109 checks.
- Let a requested cm length tune a fixed-shape part with safe plain rows. A round piece adds or removes straight middle rows. A flat piece adds rows at its widest plain section, or removes duplicate widest rows while one peak row stays. The preview shows the row change and the resulting height before **Generate this part**. Shaping rows are not cut, so a target below the safe minimum stays blocked or uses a smaller size. Add one standalone check and one Studio browser check; the single-part suite now has 32 checks and the Studio suite then had 108.
- Put an attached generic part into a guided copy's working progress. The copy now gets a new pattern piece and make-order entry, so the part's rounds, preparation, stuffing and yarn-end checks appear as guided actions instead of only as assembly text. The assembly keeps the join notes without a second copy of the rows. The original project and its progress are unchanged, and the new piece and actions survive reload.
- Add a saved **Project size** to Studio projects. Set Small, Medium or Large in **Gauge plan**; the project page shows it, portable projects keep it, and **Attach to an existing project** uses it to match a generic part's size as well as gauge and yarn. An attach copy saves the matched size, while projects with no saved size keep the part's form size and an honest note. Old projects load with the size unset. Add one Studio browser check and one standalone matching check; the Studio suite now has 107 checks and the single-part suite has 31.
- Add a reload check for the guided **Attach to an existing project** copy. The check keeps the guided copy and its synthetic original through reload, then verifies the checked row, round note, added assembly and active copy before cleanup. Both the Studio and guided attach paths now prove that progress survives reload. The Studio suite then had 106 checks.
- Put the Single parts catalog under one engine authority. The engine now owns the part types, sizes, parser words, counts, legacy keys and retirement map. The Studio picker and request reader read that list. `node scripts/write-parts-catalog.cjs --check` rejects stale `docs/PARTS_CATALOG.md` and `tests/fixtures/parts-catalog.json`; `npm test` runs the check. Old saved keys still resolve to the current part, so saved parts reopen after a rename or retirement. Add three standalone checks; the suite then had 30.
- Add an offline part request to **Single parts**. A local text parser reads requests such as "one extra leg, 8 cm, DK yarn" without AI or network access. It previews the chosen type, size, length, taper and quantity before the pattern is generated, and applies only after **Generate this part**. A cm target now tunes the actual row count of round and flat pieces, and the preview shows the same build height that the generated pattern reports, within 1 cm. Size controls width; if the current size is too tall for a short target, the reader tries smaller sizes and reports the one it used. Taper still shapes adjustable ends; a named length preset is replaced by the cm target. If no size can reach the target, the preview states the closest height and **Generate this part** is disabled. Size and taper edits keep an applied target. Parts without a cm target keep their preset rows, and a form or yarn change clears the applied preview instead of leaving stale choices. Add nine standalone parser checks and five Studio browser checks. The Studio suite then had 105 checks.
- Audit every catalog base and template for duplicate generated geometry. Retire Goliath, Capybara and Tiger from the selectable catalog because they duplicate Human, Yeti and Otter; keep their engine aliases so old prompts and saved projects still generate, and label restored legacy choices in manual controls. Hide 28 redundant trait choices from manual controls, including Pegasus on already-winged bases and duplicate wing traits. No outfit or accessory pair assigned the same pattern on a base. The selectable catalog is now 99 bases; the retired aliases remain accepted for old prompts and saved projects.
- Add direct **Add parts** and **Browse built-in catalog** actions to the empty Combine screen and the empty Part library, so the 99 selectable base recipes are reachable without a saved part.
- Consolidate the yarn weights and labels used by the yarn inventory and Single parts into one shared source. Keep standalone planning factors local, remove unused standalone fields, and synchronize the form before copy, download or save. Duplicate detection now scans the Part library, so saved recipes stay recognized across reloads and after switching between recipes. No standalone pattern behavior changes.
- Add an **Attach to an existing project** flow to Single parts. Choose a saved Studio or guided project, match its saved gauge, yarn and size where available, review text-only join notes, and save a new project copy. The original project and its progress stay unchanged. Studio copies get a new part section, build snapshot and part record; guided copies get the generic part as guided working actions and its join notes in the assembly. Existing checked rows and notes are preserved, and the saved build snapshot includes the attach note. Guided projects supply a size; Studio projects can save one in **Gauge plan**, or keep the form size with a note when no size is saved.
- Add a **Single parts** workspace with 16 named standalone part types plus a custom part shape option in three sizes: head, body, arm, leg, paw/hand, foot, nose, muzzle, ear, tail, wing, horn, fin, hoof, thumb and tentacle. Horn, fin, hoof, thumb and tentacle also offer Short, Medium or Long length and Straight, Tapered or Pointed taper choices. It uses the engine's stitch arithmetic but no catalog base, outfit or combination preset. Choose yarn weight, hook, US/UK terms, color and quantity; copy, download or save the generic pattern to the Part library. Add 16 standalone part checks and five Studio browser checks.
- Expand the curated combination gallery from 8 to 20 presets and show readable base, trait and outfit names instead of raw keys. Six new presets use the held and back layers, and **Lantern keeper** now carries the soft lantern instead of a shrine staff. Its outfit is now cleric, because the shrine-guardian outfit already holds a staff; that outfit remains available in the builder.
- Add a combination check that every preset named for a lantern, fan, lute, wing, pack, quiver or cape selects that prop.
- Add **Rename**, **Duplicate**, **Update** and **Copy as text** actions to saved combination presets. **Update** replaces the saved preset from the current builder. The 20-preset limit and backup format are unchanged, so renamed, duplicated and updated presets remain in full backups.
- Remove unused public wrappers, an unused repeat formatter and an unused speech variable. No behavior change.
- Compress the embedded PDF and OCR resources with gzip and expand them on demand in the browser. `dist/StitchCraft.html` drops from 14.1 MB to 5.9 MB while offline PDF import and OCR still pass. Browsers without `DecompressionStream` keep the rest of the app but receive a clear message for those tools.
- Version the served service worker cache and index URL by a content-hash build id, scope the cache name to its registration scope, and cache only the app shell. Updated builds are no longer trapped behind the fixed `v1` cache.
- Add iPhone safe-area insets, 16px mobile form fields and 44px touch targets to the main app and Studio without editing the frozen legacy shell.
- Fix the manifest link so it is added only on HTTP(S), and keep large export blob URLs alive long enough for slower browsers to finish the download.
- Add regression checks for the versioned worker, compressed payloads and iPhone touch layout. The Studio suite now has 100 checks.
- Make the GitHub Pages iPhone bundle repeatable from the final dist with `scripts/build-iphone.cjs`, preserving the install panel and regenerating its versioned shell cache. `npm run build` now writes both outputs.
- Remove unreferenced development preview screenshots and condense the README, leaving historical release notes in this changelog.

## Unreleased — Beginner coach, finishing and custom rows

- Add a **Start here** card to newly generated patterns. It shows the first unfinished round, its stitch count and one-click access to crochet mode, so a new maker does not have to read the whole pattern before beginning.
- Add **Explain this step in plain English** inside crochet mode. It expands common abbreviations and repeat notation, lists only the terms used in that row, and links to the matching technique guide without changing the stored directions.
- Complete the offline technique guide with single crochet, magic ring, chain and slip-stitch/fasten-off entries. Those basics no longer depend on an external abbreviation link.
- Fix manual and prompt combinations that name both the demon trait and the demon-hunter outfit. The parser now keeps both choices instead of letting the outfit alias swallow the trait.
- Make extra-layer compatibility respect selected head and neck accessories. Neck ruff is blocked by scarves, kerchiefs and bow ties; head accents are adjusted around hats, bands and feather clips, with placement wording for pins, horns and the forehead gem.
- Make **Copy all combination pieces to Parts** copy only the extra combination layers, not every piece in the generated pattern.
- Limit finish targets to the pieces a finish actually changes: two-tone details now record only detail pieces, and sleepy/wink record only eye pieces. Finish-only projects now get finish-specific fit guidance instead of an irrelevant extra-layer check.
- Add a single **Finish & check** project action with a guided attachment walkthrough, printable care/safety label, editable time/cost range, scale-and-buffer yarn sufficiency check and an advisory semantic assembly audit. Attachment progress uses the existing component and finishing checklists.
- Add a **Stash-first project finder** to the Yarn dialog. It ranks catalog bases by owned palette colors, compatible weight and recorded yardage, then hands the chosen base to Create.
- Add a **Custom rows** designer with live written-count feedback, and add the same live checker to the existing part editor. Custom rows become ordinary Studio projects with frozen snapshots.
- Add a step-by-step count-recovery sequence and previous-step route to the classic end-of-round check.
- Add a persistent left-handed view that mirrors technique diagrams without reversing written steps or mirroring labels. Add short offline CSS/SVG loops to the basic stitch guides, disabled by reduced-motion settings.
- Add ten finishing, stash, accessibility and custom-row checks. The offline Studio suite now has 86 checks.
- Make the interface easier to scan and search: clearer header labels, one grouped **Search** entry point covering instruction steps and project tools, keyboard result navigation, live filtering for parts/projects/sources, actionable empty states, and Create jump links. The palette opens with quick actions instead of catalog bases, and project pages put every fit, yarn, share and export action in one **Project tools** section grouped under **Plan & fit**, **Yarn & materials**, **Share & export** and **Help & search**. Add twelve browser checks for those paths, including an exact-once audit of every project tool, global-search reachability, synonym/typo matching, reusable recent searches and a minimal 400-part/250-project performance fixture with 2,000 compact instruction rows, covering unfiltered renders, live Parts/Projects filtering through the real search inputs and global search with 100 ms render/filter limits and a 250 ms search-open limit.
- Reduce finishing and stash wiring: one shared project-field save path, no redundant Studio render/switch hooks, no duplicate top-bar Yarn entry point or dead yarn-photo injector, reusable terminology regexes, and a stash cache that keeps only palette/weight/yardage metadata instead of a full generated pattern for every base. No feature or test-count change.

## 2.8.0 — Fit feedback, pattern health, search and portability

- Add a guided fit-test record and calibration review that compares actual gauge, dimensions and yarn use with the project plan. Applying the review updates the planning gauge and keeps an audit timestamp.
- Add advisory pattern health for imported and edited directions: count mismatches, repeated or skipped rows and missing totals, plus preview-first safe normalization. No increases, decreases or totals are rewritten automatically.
- Add full-text instruction search across Studio steps, notes, materials, sources and guided patterns, with jump-to-project-step results.
- Add a visual stitch map with per-step count bars and increase/decrease badges.
- Add project yarn reservations and a used-yarn action that reduces inventory. Add approximate color swatches to yarn inventory records and photo-based nearest-color matching.
- Make share packs round-trip: the standalone HTML embeds a validated Studio project payload and **Import share pack** creates a new copy.
- Add a served PWA manifest, offline service worker, storage/quota/install health, an accessibility/browser validation matrix and a backup portability report that flags unknown fields while preserving them.
- Add eleven Studio browser checks for all of the above. The offline Studio suite now has 60 checks; the legacy browser suite remains at 38 and the app browser suite at 45. The preservation gate, frozen reference and catalog parity checks are unchanged.

## Follow-up — Guided start, recovery and assistive tools

- Add a first-project starter guide for an empty library. It fills a small lavender bear example, creates it through the existing generator, and can hand off directly to Working mode. Dismissing it is remembered locally.
- Add automatic and manual recovery snapshots in Backups & recovery. A snapshot is a complete serialized backup stored locally and can be downloaded separately; it does not replace the full backup or folder backup.
- Add read-aloud controls to Working mode and Studio projects. Speech uses the browser's local speech synthesis, can be stopped, and is cancelled when the page closes. Studio Working mode now inserts the controls into the current instruction panel.
- Add an advisory **Check stitch arithmetic** button to the personal-edit dialog, showing written-count warnings without blocking the edit.
- Add stash alternatives to the Yarn dialog and a Yarn shortcut to the Studio header. Alternatives are matched by weight and exclude names already recorded as the exact color; no ownership is inferred.
- Add finished-object calibration logs on Studio projects for actual size, yarn use, gauge and fit notes. Calibration is saved with the project and included in share packs.
- Add a base comparison dialog covering construction, compatible trait/outfit counts and accessory catalog coverage. It explicitly avoids presenting compatibility as physical fit.
- Add **Review interpretation** beside the prompt. It shows the parsed base, trait, outfit, accessories and colors; **Use manual controls** copies the interpretation into the manual builder.
- Add a global command palette through the Studio header, Ctrl/Cmd+K or `/`. It searches Studio records, guided patterns, all catalog bases and workspaces.
- Show a source-text excerpt for each draft detected by import review.
- Add a skip link, reduced-motion and higher-contrast CSS, larger read controls, Escape handling for the command dialog, and print exclusions for new interface chrome.
- Add share packs: a standalone HTML download with project directions and calibration details for human sharing.
- Add eleven Studio browser checks for starter guidance, prompt interpretation, base comparison, command search, recovery controls and restorable snapshot data, read-aloud controls, calibration fields, share packs, source excerpts and stash alternatives. The offline Studio suite now has 49 checks; the legacy browser suite remains at 38 checks and the app browser suite now has 45. The preservation gate, frozen reference and catalog parity checks are unchanged.
- Add transaction-recovery coverage: after the failed metadata writes, a normal metadata write must succeed, be readable and be removable. This verifies the metadata store remains usable after aborted transactions.
- Fix the preserved component checklist’s **available ends secured** control in the Studio layer: the original UI displayed the stage but its change listener silently discarded it. The additive fix persists it through the existing component-progress path without changing the frozen legacy source.
- Make recovery/folder metadata writes wait for the IndexedDB transaction to complete before reporting success. Add a browser check for the ends-secured control and a focused Studio regression check proving that both a failed and an uncloneable metadata write reject without leaving a partial meta record.
- Disable **Review interpretation** while the prompt is empty, and fall back to the source’s raw text when an import draft has no page excerpts available.

## 2.7.0 — Extra combination layers, finishes and discovery

- Add independent held, back, head and feature slots to the manual builder. Extra pieces are appended after the normal generated pattern, sent through the engine attachment planner, and included in construction counts, print/text output and saved projects.
- Add explicit role/layer occupancy metadata for anchors, conflicts and headwear adjustments, while retaining the prose rules as a fallback for unfamiliar catalog content. Incompatible choices are disabled with a reason in the picker.
- Add two-tone details, surface stripes, spots, stars, sleepy face, wink, ombré wash, freckles and moon-spot finishes. Finishes use color and surface-crochet/embroidery directions and remain available in every construction mode.
- Make extra layers work with standard, limited-sew and no-sew construction. Their attachment planning and assembly wording follow the selected mode, and no-sew patterns use hook-only joins.
- Add a live layer sketch to the concept preview, plus per-layer colors, a matching finish colour, left/right hand placement, automatic or explicit scaling, finish scope and a generated combination manifest with print/text notes and fit checks. The finish preview and generated finish plan now share the same resolved colour.
- Add **Update current project** to remix an existing generated pattern while preserving matching checked rounds, notes, counters, component progress and revision history. Add **Copy to Parts** for individual combination layers.
- Add up to 20 browser-saved user presets, a preset gallery with removal, and **Reroll extras** to explore layers without changing the base, trait or outfit. Full Studio backups now include these presets and merge them back without overwriting same-name presets. Expand the catalog with a fan, lantern, satchel, moon pin, forehead gem and three finishes.
- Add twelve isolated automated combination checks: every layer through the engine attachment graph in all three construction modes, conflict options disabled in the builder UI, layer colors/hand/scale, finish scope/targets and color, all finishes, extras/finishes surviving JSON save and reopen, preset validation/export/merge, progress-preserving remixing with reset when piece instructions change, and no-sew reopen behavior. The checks run in `npm test` through `tests/studio-combine.cjs`.
- The preservation gate and frozen reference remain unchanged. The browser suite now runs against local Edge with Playwright 1.62.1: 38 legacy checks and 44 app checks pass, including the new combination workflow, all 30 layer/finish preview states with selected colors and captions outside the artwork overlay, and a checked-in artwork-signature baseline.
- Fix empty Mix & Build states: Save build, Save as copy, Open build, Export preview PNG and Create crochet project are disabled until they have the needed layers or saved build, and the canvas explains how to begin. Add a direct **Switch to manual controls** action where extra combination layers are disabled under prompt mode.
- Add first-run guidance to Create: a page-heading **Create my pattern** shortcut, a labelled example prompt with **Clear prompt**, and a **Browse visual catalog** shortcut at the top of the manual combination controls. The preserved shell and generator markup remain unchanged.
- Make the crop page refresh an explicit action, generate the portable ZIP using the current package version while excluding agent metadata and development preview screenshots, and refresh the release documentation and architecture notes for the 2.7 combination preview.

## 2.6.0 — Yarn, counts, resizing, cards and pace

- Add a top-bar **Yarn** inventory and shopping list. Inventory entries keep color, brand, weight, dye lot, skein count, optional meters per skein and notes. Active Create and Studio projects are compared with owned yarn, and shopping items can be checked off. New workspace fields are normalized and merged by the legacy codec, so they survive ordinary saves and JSON backups.
- Add persisted end-of-round count checks to classic Working mode and Studio projects. Entering a count compares it with the row’s written total but does not alter instructions, the stitch counter or completion state. Completion timestamps are now recorded for pace estimates.
- Extend gauge plans with desired finished width and height, and add a **Resize guide** that shows a suggested total for every row with a written count plus an estimated row count. Totals remain advisory and are never written back into the pattern.
- Add a **Compact card** for generated and Studio projects, with a two-column compact layout, current marker, materials, notes and an optional large-print single-column layout. Printing uses the existing browser print/PDF path.
- Add pace estimates to the Projects dashboard. The estimate uses actual completion timestamps, labels early estimates, and requires at least two timed completions; finished projects are marked complete instead of showing a pace.
- Add four codec checks and six Studio model checks (30 codec and 41 Studio model checks total), and smoke-test the five features in the local Chromium preview.

## 2.5.0 — Compact Woobles-style instructions

- Format generated crochet rows with compact phrasing: `4 sc`, `6 inc`, `[3 sc, inc] x 3`, `12 sc`, and magic-loop starts such as `Start 6 sc in a magic loop`. Counts are shown in parentheses after the instruction as the post-round total, including decreases such as `[3 sc, dec] x 6 (24)`.
- Apply the style to the pattern view, Working mode, print output, text export, travel sheets, repeat guidance and generated parts captured into Studio. UK terminology remains `dc`.
- Keep the formatter in the presentation layer so stored engine rows, stitch arithmetic, validation, assembly directions and the frozen legacy reference are unchanged. Three additional Studio model checks cover the examples and non-mutating cloning.

## 2.4.0 — Project dashboard and layout tools

- Add a project dashboard on Projects with active/finished/total counts, per-project progress bars, remaining-step counts, last-worked dates, search across notes and sources, and sorting by recent activity, progress or name.
- Add **Continue last project**, which reopens the most recently active unfinished Studio or guided project in its original workspace. Finished projects remain available as a fallback when nothing is active.
- Add **Center horizontally**, **Center vertically** and **Snap to 10** for the selected Mix & Build layer. These use the existing layer history, so undo/redo and the 800-unit canvas model remain unchanged.
- Add six derived-model checks for Studio and guided project progress, overview counts, progress sorting, continue-last selection and layer alignment. No stored schema migration is required.

## 2.3.0 — Popular catalog gaps

- Add combinable Horse, Monkey, Koala, Sloth and Llama / Alpaca bases with custom faces, manes, tails, hooves, noses and eye patches, while retaining the full trait/outfit/accessory matrix.
- Add standalone Shark, Ladybug, Butterfly, Pumpkin, Strawberry, Snowman and Avocado patterns with fitted fins, wings, antennae, leaves, stems, snowballs, scarf and spot/seed instructions.
- Add a long-neck attachment path for llamas, including limited-sew support, fitted headwear handling, visual preview support and validation coverage.
- Add 431 focused catalog checks across all new bases, every allowed trait/outfit/accessory for combinable animals, every standalone construction mode, US/UK terms and sizes.
- Audit the Pig and new-base trait matrix so a selected beak replaces an animal muzzle or nose, griffin and phoenix copy matches whether a tail is actually present, and dragon/demon traits attach exactly one tail. Add semantic assertions for these face and tail rules on top of the catalog checks.
- Reach the full reviewed 2.3 catalog while preserving the 5,532 frozen engine cases and the immutable reference bytes. The preservation gate reverses only the audited additions before comparing with the reference.
- Add a Studio-only preview realism layer: dedicated standalone silhouettes, crochet stitch texture, form shading, ground shadows, visible feet, glossy eyes, horse ears/manes/hooves, llama necks and flared mermaid tails. The legacy preview remains byte-preserved and the browser parity assertion is replaced by an explicit realism check.

## 2.2.0 — Pig base

- Add a plain Pig base with floppy ears, a soft snout, folded hooves, and a curly tail, available in Create and Parts with all existing traits, outfits, accessories, sizes and construction modes.
- Handle pig-specific mermaid and ninja cases, avoid duplicate tails when a mythical trait already supplies one, and keep fitted headwear working around the folded ears.
- Add 64 focused Pig generation and validation checks while preserving the 5,532 frozen engine cases. The preservation gate reverses only this reviewed addition before comparing against the immutable reference.

## 2.1.0 — Working tools and recovery hardening

- Harden part detection for `MAKE 2`, markdown headings, paws, fins, caps and additional garment nouns; expand advisory stitch-count parsing to nested repeats and decreases while still declining unsupported lines.
- Add OCR text cleanup, bookmarked sources, extraction statistics and a crop start-page parameter.
- Add part version history with line diffs and restore, project gauge plans, a build materials list and direct PDF export.
- Add Working mode with keyboard shortcuts, optional screen wake lock, technique help and a real sample project.
- Add automatic metadata backups to a chosen folder, post-export hash verification, library health checks, unreferenced-file and trash cleanup, diagnostics export and a browser capability screen.
- Upgrade Studio IndexedDB to schema 2 with a `meta` store, and update the in-memory cache incrementally after commits instead of reloading all records.
- Add 25 model, PDF and schema checks; full browser suites were not rerun in this environment. The preserved app remains byte-identical outside the additive Studio blocks.

## 2.0.0 — Studio release

- Add local PDF/image sources, offline English OCR, editable component review and manual crops.
- Add reusable parts, mixed-source layers, transforms/history, saved builds and PNG export.
- Add frozen combined crochet projects, progress/counters/notes, finishing, photos, revisions and print/PDF.
- Add transactional Studio storage, verified original-data archives, asset-integrity backups, portable packs and recovery.
- Preserve the original engine, catalog and full guided workflow. See TESTING.md for current evidence and USER_GUIDE.md for use.

Earlier entries below describe historical checkpoints.

## 0.3.0 — Phase 1 project operations

- Extract project title fallback, upsert, duplication, revision snapshots/coalescing, backup merge planning and single-envelope storage writes into a service independent of the UI.
- Preserve duplicate progress-reset rules, retained notes/history, revision limits and import-as-copy behavior. Import plans do not mutate caller projects or write storage.
- Add 19 project-service checks. All 58 isolated checks, 5,532 generation comparisons and both 38-check browser suites pass; the app preview now intentionally adds the Studio realism layer while the legacy preview stays unchanged.
- Extend the reviewed preservation gate and keep the frozen original unchanged. Rendering and remaining UI state orchestration are still Phase 1 work; no new database or PDF importer is included.

## 0.2.0 — Phase 1 runtime and legacy codec

- Route every UI localStorage read/write, current timestamp and generated ID through injectable runtime services. Preserve storage keys, synchronous error handling, UUID fallback and existing save semantics.
- Isolate schema validation, record recovery, guidance history, workspace normalization, notebook checks/merge, and photo/pair validation in a domain codec with no DOM or writes.
- Add 13 runtime boundary tests and 26 codec tests. Retain 5,532 generation golden cases, both 38-check browser suites and visualizer screenshot equality.
- Narrowly update the preservation gate to allow these extractions while retaining exact original source elsewhere. Keep the original frozen reference unchanged.

No database migration or new user-facing workflow is included. Phase 1 still needs project-state and rendering isolation before Phase 2 storage work. The legacy workspace unknown-field limitation remains documented and tested rather than silently changed.

## 0.1.0 — Phase 0 and initial Phase 1

Frozen production reference, eight audit/planning documents, complete exported catalog inventory, 32 ordered JavaScript modules, seven stylesheets, offline build, engine goldens and browser regression suite. Initial build exactly matched the original HTML.
