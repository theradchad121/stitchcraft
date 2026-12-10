# Quality Review — December 2026

This review checks two things: how pleasant the app is to use, and how good the
crochet pattern output is for the object it claims to make. Each item has a
number, a priority, and a status. I implement the items in order and record the
check for each one.

Status values: **Queued**, **Implemented**, **Verified**, **Rejected**.

| Item | Status | Result |
| --- | --- | --- |
| Q1 | Verified | Save and attach are blocked for an unreachable typed length. |
| Q2 | Verified | Edited guided projects are excluded and explained. |
| Q3 | Verified | Attach preview shows length, rows, stitches and allowance. |
| Q4 | Verified | Quantity adds the matching rounds, yarn and piece totals. |
| Q5 | Verified | Duplicate assembly removal counts only added parts. |
| Q6 | Verified | Custom parts keep their identity in Change. |
| Q7 | Rejected (shared engine) | Single-part text is clearer. The shared engine text cannot change without breaking the frozen 5,532-case parity gate. |
| Q8 | Verified | Materials show the overall stitch total. |
| Q9 | Verified | `main` resolves to the real color in yarn totals. |
| Q10 | Verified | Classic app and setup page use iPhone safe areas. |
| Q11 | Verified | Update reload asks first; failed checks refresh offline status. |
| Q12 | Verified | Bare repository navigation falls back to the cached index. |
| Q13 | Verified | `dist/iphone` and a Pages workflow ship the installable app. |
| Q14 | Verified | Small redundancies and stale counts are fixed. |
| Q15 | Verified | Installed panel starts collapsed; served PWA has PNG 192/512 and maskable icons. |
| Q16 | Verified | The build is byte-identical on Windows and Linux. |
| Q17 | Verified | iPhone startup no longer fails when the footer download link is absent. |
| Q18 | Verified | The iPhone setup guide matches the live app and its install, offline, backup and update flow. |
| Q19 | Verified | The iPhone pattern toolbar controls are at least 44 px at 390 px, with no overflow or overlap. |
| Q20 | Verified | The iPhone first screen shows the at least 44 px install summary and the pattern heading; the guide opens on one tap. |
| Q21 | Verified | The main iPhone pattern-editor controls and Hide guide are at least 44 px, and the full jump row fits the first screen, with output unchanged; Q21 left the My patterns entry and library controls open for Q22. |
| Q22 | Verified | The My patterns entry and all library dialog controls are at least 44 px in every state; the backup actions are reachable and the Q21 jump row still ends at 843 px. |
| Q23 | Verified | The iPhone Yarn & gauge notebook entry and all 16 dialog controls are at least 44 px in every state; the 3/6/0 state counts and Q20–Q22 geometry remain. |
| Q24 | Verified | The iPhone crochet work screen has 31 targets in its open state, all 44 (27 work + 3 project + 1 readiness); preferences 35 and readiness 64 are all 44; Q20–Q23 geometry remains. |
| Q25 | Verified | The iPhone Technique guide has 13 dialog targets, 13 contextual help targets and a 44 px entry, all 44; the 13/13/13/0 dialog states and Q20–Q24 geometry remain. |
| Q26 | Verified | The iPhone help button and dialog Close are 44; the dialog has exactly 2 controls (Close and the 47 px link), the 352×820 box and Q20–Q25 geometry remain. |
| Q27 | Verified | The iPhone brand, setup and install links are 44; their widths, text sizes, topbar 77, footer 103 and install panel 493 remain unchanged, with Q20–Q26 geometry intact. |
| Q28 | Verified | The iPhone Daily Undo and restore Cancel are 44; the full sweep records the two 40 px reminder buttons, the optional 26 px builder label and native glyphs inside 44/62 px labels; Q20–Q27 geometry remains. |
| Q29 | Verified | The iPhone reminder buttons and restore-builder label are 44; the full sweep finds only native glyphs inside 44/62 px labels, the sr-only label and desktop-only controls; Q20–Q28 geometry remains. |

## Pattern quality

### Q1 — Block an unreachable typed length before save or attach

**Priority:** High  
**Where:** `src/studio/single-parts.js`  
**Problem:** A typed length that cannot be reached shows a warning, but **Save to
Part library** and **Save a project copy** still work. The saved name can say
“12 cm target” while the pattern reports a different height.  
**Change:** Disable both actions and reject them in code with the closest height.
Keep the request-preview rule consistent.  
**Check:** `tests/studio-single-parts.cjs` check “An unreachable cm target is blocked and the closest height is reported honestly”, plus Studio browser check “unreachable target disables save and rejects both save and attach” in `tests/studio.cjs`.

### Q2 — Do not attach parts to a personally edited guided project

**Priority:** High  
**Where:** `src/studio/single-parts.js`, guided attach target list  
**Problem:** A guided project with personal text is offered as a target. The copy
then uses the edited text, so the added part and its progress are invisible.  
**Change:** Leave edited guided projects out of the target list and explain why.  
**Check:** Studio browser check “edited guided targets stay out and main colors resolve in yarn totals” in `tests/studio.cjs`.

### Q3 — Show the full part plan before attaching

**Priority:** High  
**Where:** `src/studio/single-parts.js`, attach preview  
**Problem:** The preview shows gauge and yarn, but not the requested length, row
count, stitch total or yarn allowance. A maker cannot check the output first.  
**Change:** Add the target length, rows, stitches and allowance to the preview.  
**Check:** Studio browser check “single part attaches to a Studio project copy with matched gauge, yarn and text-only join notes”, which reads the preview and asserts rows, stitch total, yarn allowance and join notes.

### Q4 — Represent quantity above one in a guided copy

**Priority:** High  
**Where:** `src/studio/single-parts.js`, `src/ui/18-guided-companion.js`  
**Problem:** A pair of legs adds one piece, one round sequence and one leg of yarn,
while the notes say quantity 2.  
**Change:** Add one guided piece and one make step for each physical part. Use the
same quantity for totals, yarn and progress.  
**Check:** Studio browser checks “guided attach makes one progress sequence and yarn allowance per piece” and “both quantity pieces keep their checked progress after reload”.

### Q5 — Remove the correct duplicate assembly block

**Priority:** High  
**Where:** `src/ui/18-guided-companion.js`, `removeAddedPartData`  
**Problem:** The assembly block is found by counting earlier pieces of the same
name, including original pieces. Adding a second head after an original head can
leave the added block behind.  
**Change:** Count only earlier added pieces.  
**Check:** Studio browser check “guided added part can be changed and removed with preserved progress and a restore revision”.

### Q6 — Do not silently replace a custom part on Change

**Priority:** Medium  
**Where:** `src/ui/18-guided-companion.js`, `changeAddedPart`  
**Problem:** The Change dialog lists built-in parts only. A custom part opens with
the first built-in part selected, so saving replaces it without a custom choice.  
**Change:** Show the custom part as the selected option and keep its name,
category and shape. Disable Change with a clear note if it cannot be edited
safely.  
**Check:** The Change path inside Studio browser check “guided added part can be changed and removed with preserved progress and a restore revision”.

### Q7 — Make text output readable and honest

**Priority:** High  
**Where:** `src/engine/12-text-and-api.js`  
**Problem:** Text says `worsted yarn` and internal size keys, and it always lists
stuffing, even for flat pieces. It also omits a total stitch count.  
**Rejected for the shared engine.** Single-part text now uses readable yarn and
size labels and adds an overall stitch total. Changing `E.toText` would break the
frozen reference, which hashes all 5,532 preserved pattern texts; the preservation
fixture was not weakened or silently changed.  
**Check:** Studio single-part tests pass and the preservation gate still matches
the frozen reference.

### Q8 — Show per-color yarn and one stitch total in the app

**Priority:** Medium  
**Where:** `src/ui/01-core-rendering.js`  
**Problem:** Materials show the palette and total allowance, but not the
per-color allowance that text output already has. There is no single stitch
total.  
**Change:** Add a short per-color list and `N stitches in total` to the materials
section.  
**Check:** Studio browser check “single part attaches to a guided project copy and adds its rounds to guided progress without changing the original”, which asserts the stitch total and per-color yarn list.

### Q9 — Normalize `main` in per-color yarn totals

**Priority:** Medium  
**Where:** `src/studio/single-parts.js`, `refreshGuidedTotals`  
**Problem:** Older or imported pieces can store `main` as the color. The list can
show `main` instead of the real color.  
**Change:** Resolve `main` to `pattern.spec.main` before grouping.  
**Check:** Studio browser check “edited guided targets stay out and main colors resolve in yarn totals”.

## Everyday use and iPhone

### Q10 — Respect iPhone safe areas

**Priority:** High  
**Where:** `src/styles/1-app.css`, `src/iphone/setup.html`  
**Problem:** The iPhone build uses `viewport-fit=cover`, but the classic top bar,
main content and setup page do not pad for the notch, rounded corners or home
indicator.  
**Change:** Add `env(safe-area-inset-*)` spacing without changing desktop layout.  
**Check:** `tests/iphone.cjs` asserts the top, right, bottom and left insets in
`dist/iphone/setup.html`, plus top and bottom insets in the built app shell.

### Q11 — Make update actions safer

**Priority:** Medium  
**Where:** `src/iphone/mobile.js`  
**Problem:** **Apply downloaded update** reloads with one tap. A failed update
check does not refresh the offline status.  
**Change:** Ask for confirmation before reload and recheck offline status after a
failed update check. The installed panel now starts collapsed and changes its
summary to “Offline status & updates”; the Safari panel stays open for setup.  
**Check:** `tests/iphone.cjs` checks the confirmation, the offline recheck and the
installed panel state. A physical iPhone is still needed for the native Safari UI.

### Q12 — Make offline navigation work at a bare repository URL

**Priority:** High  
**Where:** `src/iphone/sw.js`, `src/pwa/sw.js`  
**Problem:** `/repo` and `/repo/` can be treated differently. A navigation request
can miss the cached index page.  
**Change:** Normalize the path before the scope guard and fall back to the cached
index for navigation. The first test run failed on this exact bare path; the
guard was then fixed.  
**Check:** `tests/iphone.cjs` executes both built service workers in a VM. A bare
`https://example.test/stitchcraft` navigation must resolve to the cached
`StitchCraft.html` and `index.html` respectively.

### Q13 — Ship the iPhone bundle with the repository

**Priority:** High  
**Where:** `scripts/build-iphone.cjs`, `.gitignore`, GitHub Pages workflow  
**Problem:** The iPhone bundle is written to ignored `test-artifacts/`, so a push
does not include the installable app.  
**Change:** Write the bundle to tracked `dist/iphone` and add a Pages workflow.
`--out` still supports another folder.  
**Check:** `tests/iphone.cjs` asserts the eight tracked `dist/iphone` files, including `.nojekyll`; `.github/workflows/pages.yml` uploads `dist/iphone`.

### Q15 — Close the install panel after installation and add PNG install icons

**Priority:** High  
**Where:** `src/iphone/mobile.js`, `src/pwa/manifest.webmanifest`, `scripts/build.cjs`  
**Problem:** The install panel stayed open after the app was opened from the Home
Screen. The served PWA manifest listed only an SVG icon, so some install surfaces
could not use a PNG or maskable icon.  
**Change:** Collapse the details panel once when the app is standalone and change
its summary. Add real PNG 192 and 512 icons, a maskable entry and service-worker
cache entries; copy the icons into `dist`.  
**Check:** `tests/iphone.cjs` reads the built panel and manifest, verifies the PNG
headers and dimensions, and asserts the maskable entry.  

### Q16 — Make the Pages build byte-reproducible across operating systems

**Priority:** High  
**Where:** `scripts/build.cjs`, `tests/iphone.cjs`  
**Problem:** Commit `15569b1` built on Windows Node 20.20.2 and Node 24.22.1
with worker cache `beccf23fdbdf3c62`. The Pages run built the same commit on
Linux Node 20.20.2 with cache `f6d10fd51b5a2856`. The page and worker were not
byte-identical.  
**Evidence:** The two embedded gzip payloads had the same length and differed at
exactly one byte: gzip byte 9. Windows wrote OS `10`; Linux wrote OS `3`. Both
payloads inflate to identical bytes, so the source was not stale. The differing
byte changed the build hash and the embedded page payload.  
**Change:** Set gzip header byte 9 to `3` in `packed`, so every host writes the
same compressed bytes.  
**Check:** `tests/iphone.cjs` decodes every embedded PDF and OCR payload and
asserts gzip OS byte `3`. Rebuilds with Node 20.20.2 and Node 24.22.1 now produce
the same committed `dist/iphone` bytes: cache `501392e823a3ee0b`, index SHA-256
`ba9ad97c4f9a90e4204e65069b6a8802edf3232a93b5cfe4285370d16088bbf1`, worker
SHA-256 `3527dfd5287eeb11ebeeec67fef770bae8ed841bcc010482870b19a2c1d9f046`.  

### Q17 — Keep iPhone startup working without the desktop footer link

**Priority:** High  
**Where:** `src/iphone/mobile.js`, `scripts/build-iphone.cjs`, `src/ui/03-storage-and-projects.js`  
**Problem:** The iPhone build loads `mobile.js` with `defer`. That script removed the
footer link's `download` attribute and pointed it at `setup.html`. The app's
`initializeApp` later set the href of `footer a[download]` without a null check.
On iPhone the script and the app raced, and startup stopped with “Unable to
initialize: null is not an object”.  
**Change:** Build the iPhone footer with the setup-guide link, remove the mobile
repoint code, and guard the desktop footer update. The guarded substitution is
recorded in `tests/fixtures/footer-link-guard.json`.  
**Check:** `tests/iphone.cjs` asserts the guide link, the absence of the desktop
download, the removed mobile repoint and the guard. A phone-sized browser load
reached the end of initialization with no page errors.

### Q18 — Make the iPhone setup guide match the live app

**Priority:** High  
**Where:** `src/iphone/setup.html`  
**Problem:** The guide opened with “Publish the prepared files for free” and told
readers to create a GitHub repository and upload `StitchCraft-iPhone.zip`. The app
is already published, and that ZIP is not part of the live site. The update
section also told readers to upload new files, which is not how the installed app
updates.  
**Why it matters on iPhone:** This is the guide linked from the install panel and
the footer. A phone user who follows it spends time on a second copy with separate
storage, or gives up. The page is also the only place that explains Home Screen
installation, offline verification, project transfer and updates.  
**Change:** Put the live install path first: open the app, add it to the Home
Screen, and wait for “Offline ready.” Then explain offline testing, JSON backup
import and export, the in-app update button, data protection and simple recovery.
Keep self-hosting as a short optional note for developers. State that PDF import
and OCR need iOS 16.4 or later.  
**Check:** `tests/iphone.cjs` asserts the live-first wording, the first-run
offline test, the absent repository and ZIP steps, the update check and button,
the backup path and the iOS 16.4 note; the full
suite and Studio suite pass; the live setup page is fetched with a cache-busting
query after deployment.

### Q19 — Make the pattern toolbar tappable on iPhone

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the iPhone build rendered Save, Edit, Export instructions
and Print / PDF at 33 px tall. The “Export, print & edit” summary was 21 px.
These controls save and export a finished pattern.  
**Why it matters on iPhone:** The controls are used after every pattern, often
one-handed. A 33 px target is below Apple’s 44 px guidance, so a tap can miss or
hit the wrong action. This outranks the install panel filling the first screen:
the panel is 409 px tall, appears once, and collapses by choice; Save and Export
are used every time and stayed small.  
**Change:** In the iPhone build only, give the toolbar buttons a 44 px minimum
height and width, 8 px 12 px padding and 10 px gaps between export controls. Give
the summary a 44 px row with its disclosure marker. Labels, order, pattern output
and desktop layout do not change.  
**Check:** The Studio browser suite opens the iPhone build at 390×844, generates
a pattern, opens the export details and measures the rendered boxes: five
controls, every height at least 44 px, at least 8 px between controls, no overlap,
no control outside the viewport, and no sideways scroll in the page or toolbar.
It runs as “iPhone pattern toolbar controls are at least 44 px without overflow
or clipping” in `tests/studio.cjs`; the suite then had 116 checks. The audit
measured the old
controls at 33 px and the summary at 21 px.

### Q20 — Keep the install panel compact on first phone load

**Priority:** High  
**Where:** `src/iphone/mobile.js`, `src/iphone/iphone.css`, `tests/studio.cjs`,
`tests/iphone.cjs`  
**Problem:** At 390×844 the iPhone build opened the install details on every first
visit. The live HTTPS panel was 409 px tall, from y=277 to y=686; the offline
build's open panel was 487 px. “What will you make?” started at y=797 on live and
y=875 offline, below the 844 px fold. The live generator began at y=1552. The
open guide took about half of the first screen before a new user could see the
pattern studio. The summary also had no disclosure marker because its old row
used flex.  
**Why it matters on iPhone:** A first-time Home Screen user sees installation
text, not the app. The install steps are important once, but they should not push
the pattern heading below the fold. The summary is 50 px in the offline build
(44 px minimum) and sits at y=340; it is easy to tap. With its native triangle it
also looks expandable. This is the highest remaining code item after Q19. The
shared single-file desktop app still has 33 px toolbar controls, but that file is
the desktop build, not the installed iPhone surface; Q19 fixed the iPhone toolbar.
The collapsed “Backups & recovery” section has a visible hint and needs one tap;
it does not hide the studio. The physical iPhone test is a test gap, not a layout
defect. The open install panel hid the pattern heading from every new iPhone user,
so it ranks first among the remaining code changes.  
**Change:** In the iPhone build only, start the install details closed on first
load and keep it closed after installation. The status line and the 50 px summary
(44 px minimum) stay visible, and the summary uses its native disclosure triangle
again. On an installed app the summary reads “Offline status & updates.” Tapping
the summary opens the full guide. The panel keeps its existing colors, copy,
controls and update behavior. No other layout or pattern output changes.  
**Check:** The Studio browser suite opens the iPhone build at 390×844 and reads
the first-load boxes: the details are closed, the panel is 125 px tall (y=277 to
y=402), the 50 px summary has its label and disclosure-closed marker, “What will
you make?” runs from y=513 to y=743, and the primary “Create my pattern” control
(#st-create-top) runs from y=666 to y=716, inside the 844 px screen. There is no
sideways scroll and the panel does not overlap the heading or the control. It
taps the summary: the panel expands to 493 px, ends at y=770, and keeps its four
visible controls inside the panel and viewport with no horizontal overflow or
overlap; the marker changes to disclosure-open. It taps again: the panel returns
to 125 px and the heading and control return to their first-screen positions.
The live first-load audit measured the old open panel at 409 px; after Q20 the
live first load measures 99 px, heading 488–717 and primary control 641–691. The
offline status line wraps to two lines, which explains the 26 px difference.
The three checks run as “iPhone first load keeps install guidance compact and the
pattern workspace visible”, “iPhone install panel expands with visible controls
and no overflow” and “iPhone install panel dismisses back to the compact first
screen” in `tests/studio.cjs`; the Q19 toolbar check follows in the same phone
page. `tests/iphone.cjs` also reads the built mobile script and the panel markup
to assert that the panel starts closed and the summary default is present. The
suite then had 119 checks. The form fields still follow below the fold, so they
need one scroll; the pattern heading, primary control and install summary are in
the first screen, and the install surface no longer fills it.

### Q21 — Raise the main iPhone pattern-editor controls

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the main pattern-editor workspace still had many controls
below 44 px. The jump chips were 34 px; “Custom rows” was 40 px; “Clear prompt”
and “Review interpretation” were 38 px; the “Example ideas” summary was 22 px;
“Build a combination” and the later section summaries were 21–22 px; “Browse
visual catalog” and the combination actions were 40 px; selects and number
inputs were 43 px; “Hide this guide” was 19 px. These are the controls used
while making every pattern; Q19 covered only the toolbar after a pattern
exists. A first Q21 pass raised the jump chips to 44 px, but the Gauge chip then
ended at 860 px, 16 px below the first screen.  
**Why it matters on iPhone:** A 21 px summary or a 34 px jump chip is below
Apple’s 44 px guidance. A missed tap sends the user to the wrong section or
loses the prompt. This is the main iPhone pattern-editor control-size issue. It
is not the shared desktop file’s 33 px toolbar: that file is the desktop build,
not the installed iPhone app. It outranks the My patterns backup dialog: its
summary is 22 px and export/import are 40 px, but the Studio Backups & recovery
view already has 44 px backup buttons, so the classic dialog is a secondary
path. The main editor controls are used on every pattern and have no 44 px
alternative. The My patterns entry itself was 40 px, and the library close and
backup controls were 40 px, 22 px and 40 px; Q21 left them open for Q22. The
physical iPhone test is a test gap, not a layout defect.  
**Change:** In the iPhone build only, give the page-heading buttons, jump chips,
generator buttons, generator selects and inputs a 44 px minimum. Give every
generator summary a 44 px minimum row with 12 px vertical padding and its native
disclosure marker. Give “Hide this guide” a 44 px minimum. Reduce the
page-heading bottom margin by 17 px (to 7 px) so the taller jump row fits the
first screen. No copy, colors, order, pattern output, engine behavior or desktop
layout changes.  
**Check:** The Studio browser suite opens a fresh first-load iPhone page at
390×844, opens the “Example ideas” and “Layer colours, hand & scale” sections,
and measures every visible button, summary, select and non-checkbox input in
`.page-heading`, `.st-create-jumps` and `#generator`, plus “Hide this guide”. It
asserts exactly 60 controls in those three roots at 44 px or more (summaries at
least 44 px), the Hide guide at 44 px (was 19), five jump chips, the lowest
jump-chip bottom at 843 px (Gauge 799–843, inside the 844 px screen), no control
outside 390 px, no overlaps and no sideways scroll. Before the spacing fix
Gauge was 816–860; before Q21 it was 806–840 with 34 px chips. The check runs as
“iPhone pattern-studio controls are at least 44 px without overflow or overlap”
in `tests/studio.cjs`; the suite then had 120 checks. Q22 later tightened the
page-heading margin from 7 to 3 px after the My patterns entry grew; the Gauge
bottom remains 843 px. The old controls measured 34 px for the jump chips,
38–40 px for the prompt and quiet actions, 43 px for selects and inputs,
21–22 px for the summaries, and 19 px for Hide this guide. The Q20 first-screen
heading, primary control and install panel checks still pass; the shared desktop
file and the frozen output stay unchanged.

### Q22 — Raise the My patterns entry and library controls

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the My patterns entry was 40 px. The full library dialog
showed 6 controls with “Backups & recovery” closed: Close 40 px, search 43 px,
Status 43 px, the summary 22 px, Open 40 px and Delete 40 px. Opening the backup
section added Export backup and Import backup at 40 px each, for 8 controls.
The dialog was 352 px wide and 624 px tall closed or 745 px tall open, at
x 19–371, with no sideways scroll or overlap; the defect was target size, not
overflow. The entry plus six or eight dialog controls are the path to saved
patterns and the backup/restore actions. They outrank the remaining single
controls: the help button is 21 px, and “Undo”, “Technique guide” and “Yarn &
gauge notebook” are 40 px, but those are one secondary help or working tool. A
missed Close, summary or Export/Import can hide the path to a backup. The brand
and setup links are navigation, not buttons, and the physical iPhone test is a
test gap.  
**Why it matters on iPhone:** Seven targets are below 44 px with the backup
section closed and nine with it open, including the only Export/Import controls
in My patterns. A missed Close leaves the user in the dialog; a missed summary
hides the backup controls; a missed Export button can delay a portable copy.
This is the Q21-named next item, not the Q21 workspace set; Q21 fixed the main
editor and left this set open.  
**Change:** In the iPhone build only, give the My patterns entry a 44 px minimum,
and give every library dialog button, summary, select and non-file input a 44 px
minimum. Give the “Backups & recovery” summary a 44 px row with 12 px vertical
padding and its native disclosure marker. The 44 px entry adds 4 px to the
classic topbar and moved the Q21 jump row to 847 px, so reduce the page-heading
bottom margin from 7 to 3 px; Gauge returns to 843 px. The heading and primary
control sit 4 px lower but stay in the first screen, and the full jump row still
fits. No copy, colors, order, pattern output, engine behavior or desktop layout
changes.  
**Check:** The Studio browser suite opens a fresh first-load iPhone page at
390×844, measures the entry, generates a pattern to fill the list, opens My
patterns and measures only the `#library-dialog` root. It asserts the entry is
44 px; the closed dialog has 0 visible controls; the default dialog has exactly
6 controls, all at least 44 px (Close 44, search 44, Status 44, summary 46,
Open 44, Delete 44); opening the summary gives exactly 8, adding Export backup
and Import backup at 44 px; collapsing gives 6 again; the dialog closes and the
entry remains 44 px. The open dialog measures 352×654 px at y 95–749, and
expanded 352×778 px at y 33–811; both stay inside 844, with no control outside
the dialog or 390 px, no overlaps, no sideways scroll and the summary at
list-item with disclosure-closed or disclosure-open. It scrolls to 0 before the
first-screen proof and asserts scrollY 0, the Q21 jump row ends at exactly
843 px, and the heading and primary control measure 517–747 and 670–720 px. The
check uses one `#library-dialog` root and the entry rather than
widening the Q21 workspace roots. It runs as “iPhone My patterns entry and
library controls are at least 44 px in every state” in `tests/studio.cjs`; the
suite then had 121 checks. The old controls measured 40 px for the entry and
Close/Open/Delete, 43 px for search and Status, 22 px for the summary, and
40 px for Export/Import. The Q20 and Q21 checks, the shared desktop file and the
frozen output stay unchanged.  
**Still open after Q22:** the `#help-button` was 21 px at Q22 and Q26 later
raises it; the daily “Undo” was 40 px and Q28 later raises it; the “Technique
guide” was 40 px at Q22 and Q25 now raises it; the Yarn & gauge notebook was 40
px at Q22 and Q23 now raises its entry and dialog; the brand, iPhone setup and
install-panel links measure 36, 16 and 19 px until Q27 raises them; Q28 also
raises the restore Cancel and finds the two 40 px backup reminder buttons plus
the optional 26 px restore-builder label; Q29 now raises them; the native glyphs
are inside 44/62 px labels (out of scope); the physical iPhone test remains a
test gap. These are single secondary tools or links, not the saved-pattern and
backup path. The My patterns and Technique sets are closed; Q26 closes help; Q27
closes the links; Q28 closes Undo and Cancel; Q29 closes the reminder buttons
and builder label. No under-44 iPhone tap target remains.

### Q23 — Raise the Yarn & gauge notebook entry and dialog

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the Yarn & gauge notebook entry was 40 px. Its dialog
showed 16 controls: Close 40 px, New sample 40 px, the “Add or edit a sample”
summary 26 px, eleven fields and the yarn select at 43 px each, Save sample
44 px and the notes area 64 px. Fourteen controls were below 44 px. The dialog
was 362×820 px at y 12–832; its content scrolled with no horizontal overflow or
overlap. The notebook surface has 17 targets (entry plus 16 dialog controls) and
15 were below 44 px. The Technique guide had 13 button targets (entry plus 12
buttons); Q24's wider audit later found its 42 px left-handed label, for 14;
Q25 later closes the Technique set. The help surface has 2, the restore review has
1, and the links are 3. The notebook outranks the
Technique guide because 17 is more than 13 buttons and because measured gauge
and yarn use feed pattern quality. The help
button and links are secondary.  
**Why it matters on iPhone:** Fifteen targets below 44 px sit on the gauge and
yarn record that supports later patterns. A missed field or a 26 px summary row
makes a measured swatch harder to enter, and the notebook is the only place to
keep those measurements offline. Q22 named the notebook button at 40 px; the
audit found the full dialog set behind it.  
**Change:** In the iPhone build only, give the notebook entry a 44 px minimum,
and give every notebook dialog button, summary, select, input and textarea a
44 px minimum. Give the “Add or edit a sample” summary a 44 px row with 12 px
vertical padding and its native disclosure marker. The notebook sits below the
first screen, so the Q20 heading 517–747, primary control 670–720 and Gauge row
ending at 843 stay unchanged. Q21’s 60 workspace controls and Q22’s 6-closed /
8-expanded library set stay unchanged. No copy, colors, order, pattern output,
engine behavior or desktop layout changes.  
**Check:** The Studio browser suite opens a fresh first-load iPhone page at
390×844, scrolls to 0, and measures the notebook entry and only the
`#notebook-dialog` root. The entry is 44 px; the closed dialog has 0 visible
controls; the open dialog has exactly 16 controls, all at least 44 px (the
summary 50, the eleven fields 44, Close and New sample 44, Save sample 44 and
notes 64; 14 were undersized before); collapsing the sample
summary gives exactly 3; reopening gives 16; filling a sample name and saving
gives exactly 6 with one sample card and 44 px Edit / Apply / Delete buttons;
closing gives 0 and the entry remains 44 px. Every dialog state has no
under-44 control, no out-of-width control, no overlap and no sideways scroll.
The dialog stays 362 px wide and inside 844; its content scrolls (scrollHeight
is greater than clientHeight). The open
summary is list-item with disclosure-open and the collapsed state is
list-item with disclosure-closed. The check scrolls to 0 and asserts the
heading 517–747, primary control 670–720 and Gauge row 843. It uses one
`#notebook-dialog` root and the entry rather than widening the Q21 or Q22
roots. It runs as “iPhone Yarn & gauge notebook entry and dialog are at least
44 px in every state” in `tests/studio.cjs`; the suite then had 122 checks. The
old notebook controls measured 40 px for Close and New sample, 26 px for the
summary, 43 px for the eleven fields and yarn select, 44 px for Save sample and
64 px for notes; the summary now measures 50 px. The Q20, Q21 and Q22 checks, the shared desktop file and the
frozen output stay unchanged.  
**Still open at Q23:** the `#help-button` is 21 px and the help dialog Close is
40 px; Q26 later raises both; “Undo” and “Technique guide” are 40 px; Q28 later
raises Undo; the Technique guide then showed
12 buttons at 40 px and a 42 px left-handed label; Q24 chose the larger work
screen; Q25 later closes the Technique set at 14; the restore review Cancel is
40 px; Q28 later raises it; the brand, iPhone setup and install-panel links
measure 36, 16 and 19 px until Q27 raises them; Q28 found the two 40 px backup
reminder buttons and the optional 26 px restore-builder label; Q29 now raises
them; the native glyphs are inside 44/62 px labels (out of scope); the physical
iPhone test remains a test gap. The notebook set is closed. Q24 instead found
and fixed the larger work screen; Q25 closes the Technique set; Q26 later closes
help; Q27 later closes the links; Q28 later closes Undo and Cancel; Q29 closes
the reminder buttons and builder label. No under-44 iPhone tap target remains.

### Q24 — Raise the crochet work screen targets

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the work screen exposed 31 targets, 17 below 44 px. The
`#work-panel` had 27 targets and 13 under: Project health 40, Readiness 40,
“My stitch count is wrong” 26, “Mark this step complete” 30 around a 24 px
checkbox glyph, “Instruction size” 43 around a 43 px select, the work-size
select 43, Finishing 40, “Touch, keyboard & screen preferences” 26, Compare
pairs 40, Progress photos 40, Travel sheet 40, Completion check 40 and the
round-count input 43. The visible project tools added three under: name 43,
status 43 and Exit crochet mode 40; the readiness summary added one at 22. The
preferences open state had 35 targets, 20 under. Readiness open had 64, 50
under, including 22 labels at 26–42 and 11 contextual help buttons at 31. The
work screen is the primary stitching path: the current row, stitch counter,
completion, readiness, health, finishing and photos. It outranks the Technique
guide at 14 targets and every other open surface. Q23 ranked Technique first
because the Q21 workspace audit covered `.page-heading,.st-create-jumps,#generator`
and never opened `#work-panel`. The wider audit also measured: first screen
517–747, primary control 670–720, jump row 843; help 21, daily Undo 40,
Technique 40, notebook 44, brand 36, footer setup 16, install link 19; three
16 px native radio glyphs inside 62 px labels; help dialog 352×820 with Close
40; notebook 16/3/6/0 with entry 44; library 6 closed / 8 expanded, all 44, and
8 after export; import review 362×543 with Import 50, Cancel 40 and a 26 px
builder label around its 20 px glyph; Technique entry 40, 12 dialog buttons 40 and
the 42 px left-handed label.  
**Why it matters on iPhone:** Seventeen thumb
targets below 44 px sit on the row the user is crocheting. A missed Next, count
check, readiness, finish or completion control interrupts the stitch path; the
24–30 px completion and disclosure labels are especially easy to miss. The
work screen is used during making, not only for reference or saving. Its
readiness state adds 50 undersized targets exactly where a beginner checks
supplies and technique.  
**Change:** In the iPhone build only, give every
`#work-panel` button, summary, select, non-checkbox input and label a 44 px
minimum; give the work summaries 44 px rows with 12 px padding and native
disclosure markers; make the visible `#project-tools` buttons, selects and
non-checkbox inputs 44 px; and make `#readiness-panel` summary, buttons and
labels 44 px, with their 20 px checkbox glyphs inside the labels. Leave the
daily Undo at 40, the help button and Close, the restore Cancel and the
Technique dialog untouched. No copy, colors, order, pattern output, engine
behavior or desktop layout changes. Q20 heading 517–747, primary control
670–720 and Gauge 843; Q21’s 60 workspace controls; Q22’s 6-closed /
8-expanded library; Q23’s 16/3/6/0 notebook remain.  
**Check:** The Studio
browser suite opens a fresh iPhone page at 390×844, generates a pattern,
measures the first screen at scroll 0, then opens crochet mode and measures only
`#work-panel`, visible `#project-tools` and `#readiness-panel`. The closed work
panel has 0 controls; open has exactly 31 (27 work + 3 project + 1 readiness),
all at least 44; Next and Previous keep exactly 31; preferences open has
exactly 35 (31 work), all at least 44; preferences closed returns to 31;
readiness open has exactly 64 (34 readiness), all at least 44; exiting work
mode leaves 0. There is no under-44 target, out-of-width control or sibling
overlap; a label and its nested field are not siblings. The document width is
390. The check scrolls to 0 and asserts heading 517–747, primary control
670–720 and Gauge row 843. It uses those three roots rather than the Q21, Q22
or Q23 roots. It runs as “iPhone crochet work screen controls are at least
44 px in every state” in `tests/studio.cjs`; the suite then had 123 checks. The
old work panel had 13 under among 27 targets, the project tools 3 and the
readiness summary 1, for 17 of 31; preferences open had 20 of 35; readiness open
had 50 of 64. The Q20–Q23 checks, the shared desktop file and the frozen output
stay unchanged.  
**Still open after Q24:** Q25 now raises the Technique guide, which then had 14
targets under (entry 40, 12 buttons 40 and the 42 px left-handed label); the
help surface is 2 (button 21 and Close 40) until Q26 raises it; Q27 now raises
the brand, setup and install links; Q28 now raises the daily Undo and restore
review Cancel; the two 40 px backup-reminder buttons are Q28 sweep findings;
Q29 now raises them; the three native radio glyphs are 16 inside 62 px labels
and are out of scope because the label is the hit target; the import-review
builder label is 26 px around its 20 px glyph, and Q29 raises the label to 44;
the physical iPhone test remains a test gap; the desktop has 33 px controls. The
work screen set is closed. Q25 follows the Technique set; Q26 raises help; Q27
raises links; Q28 raises Undo and Cancel; Q29 raises the reminder buttons and
builder label. No under-44 iPhone tap target remains; the final cleanup pass
waits.

### Q25 — Raise the Technique guide and contextual help targets

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the daily Technique guide entry was 40 px. The open
dialog showed 12 buttons at 40 px (Close guide and eleven nav buttons) and a
42 px “Left-handed view” label around a 20 px checkbox glyph. Its 13 dialog
targets were below 44 px; with the entry, 14 were below. The 13 contextual
`.technique-links` buttons were already 44 px through the Q24 work-screen
roots, but that was a split policy, not a Technique rule. The Technique surface
therefore has 27 real targets: one entry, 13 dialog targets and 13 contextual
help buttons; 14 are under 44 and 13 are already 44. The dialog is 362×820 px at
y 12–832; its content scrolls from 1205 to 818 px with no horizontal overflow
or overlap. The rest of the audit measured: first screen 517–747, primary
control 670–720, jump row 843; brand 36, help 21, daily Undo 40, Technique 40,
notebook 44, footer setup 16, install link 19; three 16 px native radio glyphs
inside 62 px labels; help dialog 352×820 with Close 40; Q24 work screen
31/31/31/35/31/64/0 and readiness 34, all 44; notebook 16/3/6/0 with entry 44;
library 6 closed / 8 expanded, all 44; import review 362×543 with Import 50,
Cancel 40 and a 26 px builder label around its 20 px glyph. The Technique surface
outranks the remaining help (2 targets), links (3), restore Cancel (1) and daily
Undo (1). Q24 ranked Technique next; the wider audit confirms it, and adds the
13 contextual buttons to the same policy.  
**Why it matters on iPhone:** Fourteen targets below 44 px sit on the only
offline technique reference. The dialog is opened while working a row, and its
Close and eleven technique buttons are the whole navigation; the 42 px
left-handed label is a two-pixel miss on a persistent view choice. The 13
contextual links share the same `data-help` action and must follow the same rule
wherever they appear, not only inside the Q24 readiness root.  
**Change:** In the iPhone build only, use one scoped rule for the daily
Technique entry, `.technique-links button`, `#technique-dialog button` and the
`#technique-dialog label`: a 44 px minimum, with the left-handed label a flex row
around its 20 px checkbox glyph. Do not change the daily Undo, the help button
or Close, the restore Cancel or any work-screen root. No copy, colors, order,
pattern output, engine behavior or desktop layout changes. Q20 heading
517–747, primary control 670–720 and Gauge 843; Q21’s 60 workspace controls;
Q22’s 6-closed / 8-expanded library; Q23’s 16/3/6/0 notebook; Q24’s
31/31/31/35/31/64/0 work-screen states remain.  
**Check:** The Studio browser suite opens a fresh first-load iPhone page at
390×844, scrolls to 0 and measures the entry and only the `#technique-dialog`
root. The entry is 44 px; the closed dialog has 0 controls; the open dialog has
exactly 13 targets (12 buttons plus the left-handed label), all at least 44 px,
with the label at exactly 44 px; it has 11 nav buttons and one pressed button.
The dialog stays 362×820 at y 12–832, inside 844; it scrolls (scrollHeight is
greater than clientHeight) with no under-44 target, out-of-width control,
overlap or sideways scroll. Choosing Decrease keeps exactly 13 targets, one
pressed button and the Decrease title. Turning on the left-handed label keeps
exactly 13 targets, the label at 44 px and the checkbox checked. Close guide
gives 0 controls and the entry remains 44 px. The fresh first screen is measured at scrollY 0 before the dialog opens:
heading 517–747, primary control 670–720 and Gauge row 843. The check then
generates a pattern, opens crochet mode and the readiness checklist, and
measures every visible `.technique-links button` without a readiness-root
selector: exactly 13 contextual buttons, all 44 px, none out of width. It uses one
shared Technique rule and the contextual class rather than widening the Q24
roots. It runs as “iPhone Technique guide and contextual help targets are at
least 44 px in every state” in `tests/studio.cjs`; the suite then had 124 checks.
The Q20–Q24 checks, the shared desktop file and the frozen output stay
unchanged.  
**Still open:** Q26 now raises the help surface; Q27 now raises the brand,
setup and install links; Q28 now raises the daily Undo and restore review
Cancel; the two 40 px backup-reminder buttons are Q28 sweep findings; Q29 now
raises them; the import-review builder label is 26 px around its 20 px glyph,
and Q29 raises the label to 44; the three native radio glyphs are 16 inside
62 px labels and are out of scope because the label is the hit target; the
physical iPhone test remains a test gap; the desktop has 33 px controls. The
Technique set is closed. Q26 raises help; Q27 closes links; Q28 raises Undo and
Cancel; Q29 closes the reminder buttons and builder label. No under-44 iPhone
tap target remains; the final cleanup pass waits.

### Q26 — Raise the help button and dialog Close

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the help button was 21 px, the smallest remaining
standalone button target. The help dialog is 352×820 px at y 12–832 and x
19–371; it has exactly 2 controls: Close at 40 px and a 47 px “Crochet
abbreviation reference · Craft Yarn Council” link. The dialog's Close was under
44; with the help button, both help targets were under. The dialog content
scrolls from 2,329 to 818 px with no horizontal overflow or overlap; the help
button sits at y 6,198 below the create form. The help set has 2 targets and 2
under; the daily Undo and restore review Cancel have one each,
and the brand/setup/install links have three. The links outnumber help but are
secondary navigation anchors at 36/16/19 px; the 21 px help button is the
smallest remaining button and opens the only prompt-help dialog, whose 40 px
Close is the only exit from a 2,329 px reference. Q25 ranked help next; the
audit confirms it.  
**Why it matters on iPhone:** The help button is used before generating, when
a prompt is unclear, and 21 px is an easy miss. The dialog’s only exit is a
40 px Close in a scrollable 2,329 px reference; a missed Close leaves the user
in the help panel. Two targets are below 44, including the smallest remaining
standalone button.  
**Change:** In the iPhone build only, give `#help-button` and
`#help-dialog [data-close="help-dialog"]` a 44 px minimum. Make the help button
a flex row so its label stays centered in the taller target. Do not change the
daily Undo, the restore Cancel, the three links, any work-screen root or the
desktop layout. No copy, colors, order, pattern output or engine behavior
changes. Q20 heading 517–747, primary control 670–720 and Gauge 843; Q21’s 60
workspace controls; Q22’s 6-closed / 8-expanded library; Q23’s 16/3/6/0
notebook; Q24’s 31/31/31/35/31/64/0 work screen; Q25’s 13 dialog targets, 13
contextual targets and 1 entry remain, with its 13/13/13/0 dialog states.  
**Check:** The Studio browser suite opens a fresh first-load iPhone page at
390×844, scrolls to 0 and measures the help button and only the `#help-dialog`
root. The help button is exactly 44 px; the closed dialog has 0 controls; the
open dialog has exactly 2 controls: Close at exactly 44 px and the abbreviation
link at 47 px, both at least 44. It stays at 352×820, y 12–832, x 19–371, with
no under-44 target, out-of-width control, overlap or sideways scroll;
`rootOverflow` is 0 and its content scrolls (2,329 > 818). Close gives 0
controls and the help button remains 44 px. The check also measures the fresh
first screen at scrollY 0: heading 517–747, primary control 670–720 and Gauge
row 843. It runs as “iPhone help button and dialog Close are at least 44 px in
every state” in `tests/studio.cjs`; the suite then had 125 checks. The Q20–Q25
checks, the shared desktop file and the frozen output stay unchanged.  
**Still open:** Q27 now raises the brand, setup and install links; Q28 now
raises the daily Undo and restore review Cancel; the two 40 px backup-reminder
buttons are Q28 sweep findings; Q29 now raises them; the import-review builder
label is 26 around its 20 px glyph, and Q29 raises the label to 44; the three
native radio glyphs are 16 inside 62 px labels and are out of scope because the
label is the hit target; the physical iPhone test remains a test gap; the
desktop has 33 px controls. The help set is closed. Q27 now raises the links;
Q28 now raises Undo and Cancel; Q29 closes the reminder buttons and builder
label. No under-44 iPhone tap target remains; the final cleanup pass waits.

### Q27 — Raise the brand, setup and install links

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`  
**Problem:** At 390×844 the three remaining link targets were under 44 px. The
brand link was 36 px (152×36); the footer setup link was 16 px (157×16); the
install-panel guide link was 19 px (295×19). All three were under. The surrounding boxes were stable: topbar
77, footer 103 and the open install panel 493; the first screen was 517–747,
primary control 670–720 and Gauge row 843. The font sizes were 22.4, 12 and 14
px; there was no overlap or sideways scroll. The three links have more targets
than the daily Undo or restore Cancel (one each), and they are the only route to
the brand home and the setup/backup guide from the page and install panel. Q26
ranked the links next; the audit confirms them. The install-panel link is the
smallest at 19 px, and the footer setup link at 16 px is the only setup entry
visible outside the panel.  
**Why it matters on iPhone:** The setup and install links open the guide that
explains Home Screen install, offline updates and backup restore. The brand is
the home target. A 16 or 19 px text link is hard to hit while holding a phone.
Three targets were below 44, including the 16 px footer setup link.  
**Change:** In the iPhone build only, use one scoped rule for `a.brand`,
`footer a[href="./setup.html"]` and `#phone-install a[href="./setup.html"]`:
inline-flex, centered content, 44 px minimum, with a negative 14 px block
margin. The negative margin keeps each link's outer line height at 16 px, so
the topbar stays 77, the footer stays 103 and the open install panel stays 493.
Do not change any font size, any other link, any help or work-screen control,
or the desktop layout. No copy, colors, order, pattern output or engine
behavior changes. Q20 heading 517–747, primary control 670–720 and Gauge 843;
Q21’s 60 workspace controls; Q22’s 6-closed / 8-expanded library; Q23’s
16/3/6/0 notebook; Q24’s 31/31/31/35/31/64/0 work screen; Q25’s 13 dialog, 13
contextual and 1 entry targets; Q26’s 2 help controls and 352×820 box remain.
The after boxes are brand 44 (152×44), setup 44 (157×44) and install 44
(295×44); the widths and font sizes are unchanged.  
**Check:** The Studio browser suite opens a fresh first-load iPhone page at
390×844, scrolls to 0, opens the install panel and measures exactly three links:
`a.brand`, the footer setup link and the install-panel setup link. All three are
exactly 44 px; the brand is 152 wide, setup 157 and install 295. The font sizes
are exactly 22.4, 12 and 14 px. The topbar is exactly 77, the footer 103 and the open panel
493, with the panel bottom at 770. No link is under 44, out of width or over
another link; the page has no sideways scroll. The check also asserts the fresh
first screen: heading 517–747, primary control 670–720 and Gauge row 843. It
runs as “iPhone brand, setup and install links are 44 px with unchanged text”
in `tests/studio.cjs`; the suite then had 126 checks. The Q20–Q26 checks, the
shared desktop file and the frozen output stay unchanged.  
**Still open:** Q28 now raises the daily Undo and restore review Cancel; the two
40 px backup-reminder buttons are Q28 sweep findings and Q29 raises them; the
import-review builder label is 26 around its 20 px glyph, and Q29 raises the
label to 44; the three native radio glyphs are 16 inside 62 px labels and are
out of scope because the label is the hit target; the physical iPhone test
remains a test gap; the desktop has 33 px controls. The link set is closed. Q28
now raises Undo and Cancel; Q29 closes the reminder buttons and builder label.
No under-44 iPhone tap target remains; the final cleanup pass waits.

### Q28 — Raise Daily Undo and restore Cancel and sweep the shell

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`, docs  
**Problem:** At 390×844 the Daily Undo was 62×40 px and the restore-review
Cancel was 69×40 px. Both were under 44. The frozen containers were topbar 77,
footer 103 and open install panel 493; the first screen was 517–747, primary
control 670–720 and Gauge row 843. The pre-change sweep covered first load,
install open, library and backup review, notebook, Technique, help, restore
review and the crochet work screen. It found the two named controls plus these
other under-44 boxes: the 1 px sr-only “Describe your amigurumi” label; three
radio glyphs 16 inside 62 px labels; a work-check checkbox 24 inside a 44 px
label; a Technique checkbox 20 inside a 44 px label; the optional restore
builder label 26 around its 20 px glyph; and two 40 px backup-reminder buttons,
`Export JSON backup` and `Remind me tomorrow`. Install, library, notebook and
help had no other under-44 target. There was no sideways scroll.  
**Why it matters on iPhone:** Daily Undo is the quick reversal on the working
screen, and restore Cancel is the exit from a backup import. Both are used
under time pressure. The Daily Undo was the only under-44 button on the first
screen; the restore Cancel was the only under-44 control in the review dialog
after Q26. The sweep found the backup-reminder buttons and the optional builder
label as the only remaining real under-44 targets; the native glyphs sit inside
larger labels and the sr-only label is visually hidden.  
**Change:** In the iPhone build only, add two scoped rules:
`#daily-tools [data-daily-undo]{min-height:44px}` and
`#restore-preview #restore-cancel{min-height:44px}`. No font size, width, copy,
color, order, frozen container or desktop change. Q20 heading 517–747, primary
control 670–720 and Gauge 843; Q21’s 60 workspace controls; Q22’s 6/8 library;
Q23’s 16/3/6/0 notebook; Q24’s 31/31/31/35/31/64/0; Q25’s 13 dialog, 13
contextual and 1 entry; Q26’s 2 help controls and 352×820 box; Q27’s three links
152/157/295 wide, topbar 77, footer 103 and panel 493 remain. The after boxes
are Daily Undo 62×44 and restore Cancel 69×44.  
**Sweep after Q28:** the two named controls are 44. The same sweep recorded the
two 40 px backup-reminder buttons, the 26 px builder label with its 20 px glyph,
the native glyphs inside 44/62 px labels, and the 1 px sr-only label. Q29 later
raises the reminder buttons and builder label. The native glyphs are out of scope
because the label is the tap target; the sr-only label is visually hidden and not
a tap target. No other under-44 interactive element, no overlap and no sideways
scroll were found beyond these documented exceptions.  
**Check:** The Studio browser suite opens a fresh 390×844 iPhone page, scrolls
to 0 and measures the first screen, topbar and footer. It opens the install
panel and measures 493 height, bottom 770 and no overflow; it then generates a
pattern, enters the work screen and measures the Daily Undo at 62×44. It opens
My patterns, expands backups, exports and imports a backup, and measures the
restore-review Cancel at 69×44. Heading 517–747, primary control 670–720 and
Gauge row 843 stay exact. It runs as “iPhone Daily Undo and restore Cancel are
44 px with unchanged containers” in `tests/studio.cjs`; the suite then had 127
checks. The Q20–Q27 checks, the shared desktop file and the frozen output stay
unchanged.  
**Still open:** Q29 now raises the two reminder buttons and the builder label;
the physical iPhone test remains a test gap; the desktop has 33 px controls.
The Daily Undo, restore Cancel, reminder and builder sets are closed. The native
glyphs inside 44/62 px labels and the sr-only label are documented as out of
scope. No under-44 iPhone tap target remains; the final cleanup pass waits.

### Q29 — Raise the reminder buttons and restore-builder label and close the shell sweep

**Priority:** High  
**Where:** `src/iphone/iphone.css`, `tests/studio.cjs`, docs  
**Problem:** At 390×844 the Q28 build had three real under-44 targets left:
`#reminder-export` was 154×40, `#reminder-later` was 163×40, and the restore
review label “Also restore builder settings” was 304×26 around its 20×20
checkbox glyph. All three used 14 px text. The frozen containers were topbar 77,
footer 103 and open install panel 493; the first screen was 517–747, primary
control 670–720 and Gauge row 843. The pre-change full sweep covered first load,
install open, library and backup review, notebook, Technique, help, restore
review and the crochet work screen. It found the three named targets plus only
the allowed native glyphs: three radio glyphs 16 inside 62 px labels, a work
check 24 inside a 44 px label, a Technique checkbox 20 inside a 44 px label and
the restore checkbox 20 inside its 26 px label; the 1 px sr-only “Describe
your amigurumi” label was visually hidden. Install, library, notebook and help had
no under-44 target. There was no overlap and no sideways scroll; the document
width was 390.  
**Why it matters on iPhone:** The two reminder buttons are the actions in the
backup prompt after a saved pattern: export a backup now or defer it. At 40 px
they were easy to miss. The builder label is the optional choice to restore
builder settings during an import; at 26 px the label, not its 20 px checkbox,
was the hit area. These were the last real under-44 targets in the shipped
iPhone shell.  
**Change:** In the iPhone build only, add one scoped rule per control:
`#reminder-export{min-height:44px}`,
`#reminder-later{min-height:44px}` and
`#restore-preview label{min-height:44px}`. The existing flex label keeps its
checkbox in the label; the button text stays 14 px and the widths stay 154/163.
No font size, width, copy, color, order, frozen container or desktop change. Q20 heading 517–747, primary control 670–720 and Gauge 843; Q21’s 60
workspace controls; Q22’s 6/8 library; Q23’s 16/3/6/0 notebook; Q24’s
31/31/31/35/31/64/0; Q25’s 13 dialog, 13 contextual and 1 entry; Q26’s 2 help
controls and 352×820 box; Q27’s three links 152/157/295 wide, topbar 77, footer
103 and panel 493; Q28’s Daily Undo 62×44 and Cancel 69×44 remain. The after
boxes are `reminder-export` 154×44, `reminder-later` 163×44 and the builder
label 304×44 around its 20×20 glyph.  
**Sweep after Q29:** every real hit area is at least 44 px. First load: radio
glyphs 16 inside 62 px labels and the 1 px sr-only label only. Install, library,
notebook and help: none. Work screen: the work-check glyph 24 inside its 44 px
label only. Restore review: the builder glyph 20 inside its 44 px label; Cancel
is 69×44. Technique: the left-handed glyph 20 inside its 44 px label only. The
two reminder buttons are 154×44 and 163×44; the builder label is 304×44. No
other under-44 hit area, overlap or sideways scroll was found; document width is
390 and there are no page errors.  
**Allowed out of scope:** desktop-only controls are 33 px on the desktop build,
not the shipped iPhone shell; native form glyphs are 16–24 px inside 44 or 62 px
labels that are the actual tap targets; the sr-only label is 1 px, visually
hidden and not a tap target. Each has its measured box above.  
**Check:** The Studio browser suite opens a fresh 390×844 iPhone page, scrolls
to 0 and measures the first screen, topbar and footer. It opens the install
panel and measures 493 height, bottom 770 and no overflow. It generates a
pattern, enters the work screen and measures `reminder-export` at 154×44 and
`reminder-later` at 163×44, both with 14 px text. It opens My patterns, expands
backups, exports and imports a backup, and measures the restore builder label at
304×44 with 14 px text around its 20×20 glyph. Heading 517–747, primary control
670–720 and Gauge row 843 stay exact. It runs as “iPhone reminder buttons and
restore builder label are 44 px with unchanged containers” in `tests/studio.cjs`;
the suite now has 128 checks. The Q20–Q28 checks, the shared desktop file and the
frozen output stay unchanged.  
**Still open:** the physical iPhone test remains a test gap. Desktop-only 33 px
controls are out of the iPhone shell; native glyphs inside 44/62 px labels and
the sr-only label are documented out of scope. No under-44 iPhone tap target
remains. The final cleanup pass waits.

## Cleanup

### Q14 — Remove small redundancies and stale counts

**Priority:** Low  
**Where:** `README.md`, `src/ui/18-guided-companion.js`  
**Problem:** README says 110 Studio checks but the suite has 111. The size lookup
uses an identity map, and two finishing-index rewriters duplicate logic.  
**Change:** Update the count, use the existing size check, and merge the index
rewriters.  
**Check:** Studio browser suite and `npm test`. The current Studio suite has 128
checks and the full suite also runs `tests/iphone.cjs`.
