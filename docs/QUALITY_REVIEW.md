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
or clipping” in `tests/studio.cjs`; the suite now has 116 checks. The audit
measured the old
controls at 33 px and the summary at 21 px.

## Cleanup

### Q14 — Remove small redundancies and stale counts

**Priority:** Low  
**Where:** `README.md`, `src/ui/18-guided-companion.js`  
**Problem:** README says 110 Studio checks but the suite has 111. The size lookup
uses an identity map, and two finishing-index rewriters duplicate logic.  
**Change:** Update the count, use the existing size check, and merge the index
rewriters.  
**Check:** Studio browser suite and `npm test`. The current Studio suite has 116
checks and the full suite also runs `tests/iphone.cjs`.
