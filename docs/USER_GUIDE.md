# StitchCraft Studio — user guide

## Start and bring over older work

Unzip the package into a folder you intend to keep. Double-click Open StitchCraft.cmd. Use Edge or Chrome and keep using that same browser. The app works offline, including PDF viewing and English OCR.

Export a JSON backup from the original app first. In the new app, open Backups & recovery and import that file. The preview lists projects, palettes, notebook samples and recovery entries. Existing projects stay; matching project IDs become copies. Builder settings are optional. Exact imported JSON is archived before conversion.

The original browser profile is never automatically read from another location. Opening a new file path may show an empty library; import your backup instead of assuming your previous work was erased.

If this browser has no saved patterns, a **Make one tiny friend first** panel offers a small lavender bear and walks through generating it and opening Working mode. You can hide the panel; that choice is remembered. It disappears automatically once the library has a project.

## Create with the familiar builder

Use Create for the original prompt and manual combination tools, colors, palettes, construction choices and compatibility guidance. Its working mode, round counters, notes, progress photos, notebook, revision history and print tools are preserved.

The page heading includes a **Create my pattern** shortcut, so you can generate with the current idea and settings without scrolling to the bottom of the form. The prefilled prompt is an example rather than a saved project; edit it, choose one of the quick ideas, or use **Clear prompt** to start from manual controls. In **Build a combination**, **Browse visual catalog** opens the full character catalog and moves focus to its search field.

**Review interpretation** beside the prompt shows the base, trait, outfit, accessories and colors parsed from your wording. If it guessed differently from your intent, choose **Use manual controls** to copy those choices into the builder and adjust them before generating. **Compare bases** near the catalog search compares two characters by construction, compatible traits and outfits, and accessory coverage; it does not claim that two parts physically fit together.

Under **Extra combination layers**, add a held prop such as a fan or lantern, back layer, head accent or feature pack without replacing the base character, trait or outfit. If the design source is still **Use prompt**, choose **Switch to manual controls** right there to enable these options. The picker disables choices that already conflict with the selected design and explains the conflict, including selected head and neck accessories; head accents are adjusted around hats, bands and feather clips. Choose a layer color, a finish colour, left or right hand for a held prop, and automatic or explicit extra-piece scale under **Layer colours, hand & scale**. **Finish** adds a color plan or surface detail such as stripes, spots, stars, a sleepy face, a wink, an ombré wash, freckles or moon spots; **Finish area** limits it to the whole project, body/base pieces, or extra layers/accessories. The finish colour is used by both the preview sketch and the generated finish plan. Extra layers work with standard, limited-sew and no-sew construction; the generated manifest records anchors, joins, colors, fit checks and warnings, and is included in print/text output. **Update current project** regenerates an existing pattern with the current combination while keeping matching progress, notes and counters. **Reroll extras** keeps the base, trait and outfit fixed; **Save preset** stores the current combination in this browser for later. **Surprise combination** loads a compatible random design, and **Preset gallery** includes 20 curated combinations, including held props and back layers, plus your saved starting points. Saved presets can be renamed, duplicated, updated from the current builder, copied as text, or removed. The gallery shows how many you have saved and prevents adding a 21st. All saved presets are included in full backups. Individual layers can be copied to the Studio Part library, and **Copy all combination pieces to Parts** copies every extra layer without copying the base pattern.

Generated pattern rows use a compact Woobles-style presentation. For example, `4 sc` means four single crochet in the next four stitches, `6 inc` means six increases, and `[3 sc, inc] x 3` means repeat that group three times. The stitch count for the round is shown in parentheses after the instruction as the post-round total, such as `(15)` or `[3 sc, dec] x 6 (24)`. The same wording appears in the pattern view, Working mode, print output, text export and travel sheets. This is a presentation format: the engine still checks the original stitch arithmetic, and assembly directions and UK `dc` terminology are preserved.

A newly generated pattern begins with a **Start here** card naming its first unfinished round and stitch count. Choose **Start this step** to open crochet mode at that round, or **Show me the first stitch** for an offline guide. In crochet mode, **Explain this step in plain English** expands the abbreviations and repeat notation in the current row, lists only the terms used there, and links to the matching stitch guide. It is a reading helper only; the written row remains the instruction that controls the stitch count. The technique guide includes offline single crochet, magic ring, chain and slip-stitch/fasten-off entries alongside increase, decrease, joining, stuffing and assembly.

## Make one generic part

Open **Single parts** when you need one piece for another project. Choose a part, size, quantity, yarn weight, hook, terms and color. The section makes a standalone pattern for a head, body, arm, leg, paw/hand, foot, nose, muzzle, ear, tail, wing, horn, fin, hoof, thumb or tentacle. This list and its count come from the built-in parts catalog. A saved part keeps its old key and instructions if a catalog type is renamed or retired. The five shape parts also offer Short, Medium or Long length and Straight, Tapered or Pointed taper choices. Choose **Custom part…** when the piece is not in the list, then give it a name, a category and one of three shapes: round tube, round piece or flat oval. It does not use a base, outfit, visual cue or combination preset.

You can also type a short request above the form, such as **one extra leg, 8 cm, DK yarn**. The request is read on this device by local text rules, without AI or a network request. Choose **Read request** to review the chosen type, size, length, taper and quantity. A cm target changes the row count to build about that height within 1 cm. The preview shows the row change and the build height that the generated pattern will report. Size controls the width; if the current size is too tall for a short target, the reader tries smaller sizes and shows the size it used. For a fixed-shape part, the reader changes only safe plain rows: straight middle rows on a round piece, or duplicate rows at the widest flat section. It does not cut the shaping rows. Taper still shapes horn, fin, hoof, thumb and tentacle; a named length preset is replaced by the cm target. If no size can reach the target, the preview shows the closest height and **Generate this part** is disabled. Parts without a cm target keep their preset rows. The current form and pattern do not change until you choose **Generate this part**. If you change the form or yarn after applying a request, the old preview clears so it cannot look current. Changing the yarn, size or taper keeps an applied cm target and recalculates its rows.

An applied target also appears in the form as **Target length (cm, optional)**. Edit that field to change the length directly. The pattern and estimate update when the field changes. A part change clears the target. The pattern updates when you change a choice. Sizes are Small, Medium and Large. Length and taper apply to horn, fin, hoof, thumb and tentacle. Quantity can be 1 to 6; it adds a make note and is saved with the part. Use **Copy pattern** or **Download text** to take the pattern to another project. **Save to Part library** adds the generic part to your own parts so you can add it to a build later.

To add the part to an existing project, choose a saved project under **Attach to an existing project**. The part uses the project's saved gauge, yarn weight and color, and its saved size. Guided projects store a size; on Studio projects, set **Project size** in **Gauge plan**. If no size is saved, the part keeps the size in the form and the notes say so. Review the text-only join notes, then choose **Save a project copy**. In a guided copy, the added part's rounds and its preparation, stuffing and yarn-end checks join the guided working actions. The assembly section keeps the join notes. If you choose more than one part, the copy gets the matching number of guided rounds and yarn for every piece. Personally edited guided projects are not offered as targets because their fixed text cannot show guided part progress. The original project stays unchanged. In that copy, open **Added generic parts** to **Change** or **Remove** the part. A change can pick another part, size or target length. Both actions save a revision first and keep the progress on the other parts. The copy's stitch total, row total, yarn allowance and color materials update to include the part. Use **Restore a recent revision** to return to the earlier state.

Stitch arithmetic is checked, but the piece is not crochet-tested. Check the size and placement on your project before you sew or crochet-join it. A saved generic part is independent of the catalog and combination presets.

## Track yarn and plan purchases

Open **Yarn** in the top bar to keep a local inventory of the yarn you own. Add a color or name, optional brand, weight, dye lot, number of skeins, optional meters per skein and notes. The dialog lists the yarn needed by active generated and Studio projects and shows how much you already own. When a project’s estimate and your measured skein length allow it, the shopping list calculates how many skeins to buy. Check items off as you buy them; the checks are saved with the rest of your workspace.

Color matching is approximate and uses the project’s yarn/color names. A missing meters-per-skein value means the dialog cannot estimate a skein quantity, so check the project materials and the yarn label yourself. Inventory and shopping checks are included in normal StitchCraft JSON backups, but not in Studio-only portable packs unless the classic workspace is also included.

The dialog also shows **Stash alternatives** for each needed color. It suggests owned yarn with a compatible weight and excludes entries already recorded as the exact color. These are suggestions only; check dye lot and gauge before starting. The Studio header also has a **Yarn** shortcut, so the inventory is reachable without returning to Create.

To reuse a generated pattern, visit Part library, open Built-in catalog, and select Use current pattern’s parts. To reuse an older project, find it in Projects and select Copy parts to library. You can also choose a built-in character directly in Parts and generate its recipe parts. This is a copy operation; the original project remains unchanged.

## Pick up where you left off

Projects shows active, finished and total counts, plus a progress bar, remaining steps, last-worked date and a pace estimate for each project. The pace uses the actual times you checked off steps: it shows steps per day and a projected finish date once there are at least two timed completions. Estimates based on only a few check-ins are labelled early. Projects that are already complete say so instead of showing a pace.

Each Studio and guided project also has a progress bar, remaining steps and last-worked date. Search project names, notes and sources, filter by status, and sort by recently worked, most progress or name. **Continue last project** reopens the most recently active unfinished project in the workspace where it was created. When every project is finished, it opens the most recently active finished one. The progress shown here is derived from checked steps and does not alter the project’s frozen instructions.

## Import PDFs and images

1. Choose Import, then Import PDFs or images. Select one or several files.
2. Text PDFs open a review of suggested parts. Rename them, change categories or quantities, and correct instructions.
3. To split a part, place the text cursor at the intended split and select Split at cursor. Merge with next combines adjacent drafts. Remove from import omits a suggestion; its text remains in the original source. Add missing part creates a manual draft.
4. Save reviewed parts. Cancel review retains the original file without saving the suggestions.
5. A duplicate file offers Import anyway, Import as another version, or Cancel. Neither import choice overwrites the first source.
6. Bookmark important sources to keep them at the top of the shelf. Extracted text is normalized for obvious OCR spacing and abbreviation noise; the original file is still retained.

For a scanned PDF, choose Recognize scanned text on the source card. Select up to 20 pages per pass. OCR runs locally with a bundled English model. Review the results carefully, especially abbreviations, punctuation, round numbers and stitch counts. Original extraction and every OCR pass are retained separately. Manual text entry is always available through Add part manually or Original text.

PDF input limit: 100 MB per file. Automatic extraction handles up to 500 pages. Larger or difficult PDFs retain their originals and can use manual parts or smaller split PDFs. Password-protected PDFs request their password; passwords are not stored. Some unusual fonts or image encodings may render imperfectly; keep the original file for reference.

## Crop a part illustration

Choose Preview / crop on a source, or Crop image on an existing part. Pick a page and select Show page. Drag outside the current selection to draw a new rectangle; drag inside a smaller selection to move it. The X, Y, width and height percentage fields resize precisely. Check the preview and save. A saved crop records its source page and rectangle. Crop image can replace it later.

A source preview can create a new part from its crop. Edit that part afterward to add directions, materials, category, tags and notes. Generated parts without a crop use a labeled placeholder in the visual builder.

## Organize reusable parts

Search by part, source, category, tags, instructions or notes. Filter by source, category or favorites, and sort by name or newest. The library displays 24 cards per page and loads crop thumbnails as needed.

Each part keeps up to ten previous versions. Choose History on a part card to view a line-by-line comparison and restore an earlier version; the version you replace is kept too. Edit keeps original instructions separately; Restore original instructions recovers them. Quantity, materials/yarn, assembly instructions, pages, tags, notes and custom categories are editable. Deleted parts go to recovery trash. Saved builds keep their snapshots even if a library part is deleted.

## Mix and save a plush build

1. Select Add to build on a part card. Repeat for every wanted part; adding never replaces an existing layer.
2. Drag a layer to move it. With its canvas button focused, arrow keys move it by five units.
3. Select a layer to set width, height, position, rotation, quantity, color overlay, yarn override and notes. Flip, duplicate, lock, hide or delete it. Hidden layers still contribute instructions unless Exclude from instructions is checked.
4. Forward, Backward, Bring to front and Send to back control actual visual stacking. Center horizontally, Center vertically and Snap to 10 arrange the selected layer precisely on the 800-unit canvas. The layer list shows the frontmost layer first.
5. Undo and Redo cover layer changes, including alignment. Expand Combined instruction order to choose a crochet order independently of visual stacking.
6. Add your assembly directions and build notes, then choose Save build. Save as copy creates a separate build. Use Saved builds and Open build to reload one.
7. Export preview PNG saves the arrangement as an image.

Original directions, quantities and source attribution travel with each layer. Color overrides are visual/yarn planning aids; imported instruction text is not silently rewritten. Review gauge, proportions, terminology and attachment plans before using a mixed pattern.

## Crochet a combined project

Choose Create crochet project from a build. This saves the build and freezes a separate project snapshot. Later edits to the build or library do not rewrite its instructions or progress.

Use Previous, Next or Complete & next; check individual steps; keep a counter and step notes. The project also has readiness checks, separate component finishing milestones, project notes/status, pair notes, progress photos and revision recovery. Progress keys include both the layer instance and instruction ID, so duplicated parts do not share progress. Quantity greater than one is a batch instruction for that layer; duplicate layers when each physical piece needs independent progress.

Working mode enlarges the instruction area and can keep the screen awake. Its keyboard shortcuts are N (next), P (previous), C (complete and next), G (gauge plan), M (materials) and H (help); shortcuts are ignored while typing in a field or using a dialog. **Read this step aloud** speaks the current instruction with the browser’s local voice; **Stop reading** cancels it. The project’s **Project tools** section groups plan and fit checks, yarn reservations, sharing and export actions, and **Help & search** tools; **Read aloud** is there for the current Studio step as well. Audio support and voice quality depend on the browser and device, and reading aloud does not verify that the written directions are correct. At the end of a round, use **End-of-round count** to enter the number of stitches you actually counted. It compares your number with the written total and keeps the check with that step; a mismatch suggests a recount but does not change the instructions or mark the step complete.

Before applying a personal edit, **Check stitch arithmetic** reviews the written stitch totals and lists possible mismatches. The check is advisory; applying the edit still pauses automatic round tracking as before.

Gauge plan estimates stitch and row targets from your swatch and can include a desired finished size. Its **Project size** choice (Small, Medium or Large) is saved on the project and used to match generic Single parts when you attach them. Leave it at **Not set** for projects that should keep the part's form size. **Resize guide** then lists each round with a written total and a suggested resized total, plus an estimated row count for the desired height. These are planning targets, not rewritten instructions: move increases and decreases evenly and check the fit as you work. **Materials** lists yarn names and part quantities from the build.

Direct PDF creates a PDF file immediately. **Compact card** creates a condensed reference with the current marker, materials, rounds and notes; enable **Large print** for a single readable column, then print or save it as PDF. Print / PDF lets you choose parts and assembly notes before using the browser print dialog. Export text includes original source attribution. Portable project includes referenced sources, parts and images.

## Calibrate and share a project

After crocheting, choose **Calibration log** on a Studio project. Record finished width and height, yarn used in grams and meters, actual stitches and rows per 10 cm, and notes about fit, stuffing or construction. Values must be empty or greater than zero. Calibration is stored with the project and included in its share pack.

**Share pack** downloads a standalone HTML file with the project’s directions and any calibration record. It is human-readable and needs no app, but it is still a reference rather than a physical fit test. Check the project name, measurements and any third-party source attribution before sharing the file.

## Backups and recovery

Export full backup includes Studio records, binary originals/images, combination presets and exact original-app storage values. Import backup / pack validates file hashes and imports Studio records as copies in one transaction; saved presets are merged by name and existing presets are never overwritten. For a full backup, restore its guided projects separately using Restore guided projects in the original-data archive list; review that familiar import dialog before committing.

**Recovery snapshot** is a separate local copy in Backups & recovery. It is created automatically after saves and can also be created or downloaded on demand. Download it for an off-device copy or import it through Import backup / pack. The snapshot is a convenience, not a replacement for Export full backup, and it does not replace the backup folder feature.

Component packs include all active library parts and their referenced source files. Portable projects include their build and source dependencies. Keep permission to share any third-party pattern sources included in a pack.

Automatic metadata backup writes a JSON snapshot of parts, projects and asset IDs to a folder you choose, after changes. It deliberately excludes original PDFs and images; keep using Export full backup for a complete copy. Folder access depends on the browser and its permission prompt.

Library health checks backup structure, missing references and unreferenced files. Remove unreferenced files only after exporting a full backup; it never changes parts or projects. Empty trash permanently deletes deleted items. Export diagnostics records build, browser capability, counts and recent errors without pattern text or original files. Browser check lists which features this browser supports; it is not a substitute for testing the actual app in each browser you use.

The Studio JSON import limit is 350 MB; the preserved guided-project importer uses its original 30 MB limit. For larger libraries, export smaller portable projects or component packs before reaching those limits. Browser storage limits vary by device. Keep browser storage requests persistence when the browser supports it, but cannot guarantee it.

Recovery trash restores deleted Studio parts/projects. Original data archives export exact raw values, including malformed entries and unknown fields. Raw entries that cannot be converted remain exportable; they are not deleted. Only one tab edits at a time—close the other tab and reload if this one is read-only.

## Fit feedback, pattern health and materials

Use **Fit test** on a Studio project to record a swatch and the first finished sample. **Calibration review** compares actual gauge, size and yarn use with the project plan; **Update planning gauge** feeds those measurements back into the gauge plan. This is a planning aid, not a promise of physical fit.

**Pattern health** on a source or part finds written count mismatches, repeated or skipped row numbers and missing end-of-round totals. It can preview safe normalization and apply it to a part; increases, decreases and totals are never rewritten automatically. From a project’s tools or Settings, **Search steps** (or Ctrl+Shift+F) searches instruction text, notes, materials, sources and guided patterns; choosing a project result opens the matching step. The header **Search** also includes instruction results, so you do not need to know which search to use.

**Stitch map** shows a bar for each written end-of-round count with increase/decrease badges. **Reserve yarn** records an inventory entry and skein count for the project; **Yarn used** subtracts it from inventory. Inventory entries can store a color swatch, and **Sample a yarn photo** suggests the nearest colors in the stash. **Find a project** ranks catalog bases by owned colors, compatible weight and recorded yardage; **Start this pattern** sends the chosen base to Create.

## Finishing, custom rows and accessibility

On a generated or Studio project, **Finish & check** gathers the post-crochet tools. **Assembly walkthrough** shows one attachment at a time, with pinning guidance and a printable checklist; marking a join updates the existing component or finishing checklist. **Care & safety label** saves a printable maker record with fibre, wash, dry, stuffing, maker and a safety note. It is not a toy-safety certification. **Time & cost estimate** multiplies written stitches by your own pace and adds joins, finishing and optional costs; the range is deliberately wide. **Measured yarn check** converts the weight of your remaining yarn into metres, applies a buffer and flags likely-enough, tight or short. **Semantic audit** reads saved attachment references and assembly prose for broken or contradictory steps without rewriting them.

**Custom rows** on Create opens a one-part row designer. Written totals are checked as you type, and **Create and open project** saves an ordinary Studio project with a frozen snapshot. The part editor has the same live checker. The designer does not invent shaping or prove fit.

In classic end-of-round checks, a mismatch now opens a recovery sequence: mark the first stitch, recount in groups, inspect the repeat and undo only to the last verified step. **Open previous step** returns to the preceding instruction. The technique guide has a persistent **Left-handed view** that mirrors diagrams while keeping labels readable and written steps unchanged. The basic guides use short offline loops; your browser's reduced-motion setting turns them off.

## Share packs, install and portability

A **Share pack** is still a readable HTML reference, but it now embeds a validated project payload. **Import share pack** creates a new copy with new IDs. Full backups remain the comprehensive recovery path.

When the `dist` folder is served over HTTP(S), the app provides a manifest, an offline service worker and a storage/install health panel. Opening the standalone HTML from a file remains fully offline but cannot install as a PWA. **Accessibility & browser** reports the checks available in the current browser; it is not a substitute for a screen-reader or cross-browser audit. **Portability report** lists unknown record fields and confirms that JSON backups retain them; it also states which runtime-only values are excluded.

## Search and accessibility

Use **Search** in the Studio header, Ctrl/Cmd+K, or `/` to open the command palette. With no query it shows quick actions: recent projects, workspaces, Yarn and common tools. Typing searches saved projects, parts, sources, guided patterns, catalog bases, workspaces, instruction steps and available project tools such as Finish & check, Working mode, Stitch map and Print / PDF. Results are grouped by type; use ↑/↓ to move and Enter to open the highlighted result. Common synonyms and small typos are accepted—for example “care tag” finds the care label tool and “materals” finds Materials—and recent searches can be reused or cleared. A base result switches to manual controls with that base selected.

The header labels describe their destinations: **Create**, **Import**, **Combine**, **Part library**, **Projects** and **Backups & recovery**. Part, project and source searches filter as you type, and a search with no matches offers a clear-filter or next-step action. On Create, the **Jump to** row moves directly to Idea, Catalog, Colors, Size and yarn, or Gauge.

The interface includes a skip link to the pattern builder, larger read-aloud controls, Escape handling for the command dialog, reduced-motion support, higher-contrast styles when the operating system requests them, and print rules that omit new interface controls. These improvements supplement rather than replace browser zoom, keyboard navigation and your own screen-reader checks.

## If something goes wrong

If a save fails, keep the page open and export your work. Do not clear browser storage as a first troubleshooting step. If a PDF cannot be extracted, its original remains available; try OCR or manual directions. If a backup fails an integrity check, no Studio records are imported. Use the intact original backup rather than editing its hashes.
