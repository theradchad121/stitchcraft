Yes. After reviewing the current file, I would change the direction slightly from the first master prompt: **StitchCraft 2.0 should be an expansion of the existing application, not a replacement for it.**

Your current version already has useful systems that should survive the rebuild, including automatic project saving, backup/import, recovery of older storage formats, builder-state persistence, project search/status filtering, revision history, and read-only protection when multiple tabs could conflict. StitchCraft StitchCraft It also already has the combination/catalog concept we want to build upon rather than discard. StitchCraft

Here is the revised prompt I recommend giving Codex **together with the attached current `StitchCraft.html`**.

# STITCHCRAFT 2.0
## Master Rebuild, Preservation, Migration, and Expansion Specification

You are developing **StitchCraft 2.0**, a major evolution of the existing StitchCraft amigurumi application.

An existing working version of StitchCraft is provided with this project as `StitchCraft.html`.

**READ AND ANALYZE THE ENTIRE EXISTING FILE BEFORE MAKING MAJOR CHANGES.**

The current application is not a disposable prototype.

It contains substantial functionality, pattern-generation logic, a large built-in character/component catalog, combination logic, compatibility systems, project management, crochet-working tools, visualization, local persistence, backups, and other useful features.

StitchCraft 2.0 must therefore be developed according to this fundamental rule:

# PRESERVE FIRST. IMPROVE SECOND. EXPAND THIRD.

Do not replace working StitchCraft functionality with a smaller or simpler application.

The goal is:

> Everything useful StitchCraft can do now, plus a much more powerful reusable pattern/component library, PDF importer, visual plush builder, pattern-combination system, and improved architecture.

---

# 1. NON-NEGOTIABLE RULE

## StitchCraft 2.0 must be a superset of the current StitchCraft.

A feature present in the current application must fall into one of these categories:

### A. Preserved

The feature behaves essentially as it does now.

### B. Improved

The feature exists in 2.0 with equal or greater functionality.

### C. Replaced by a demonstrably better system

The old feature may only disappear when the replacement provides all meaningful capabilities of the old feature and improves usability, reliability, or flexibility.

Do NOT silently remove features.

If unsure whether something should remain, preserve it.

---

# 2. FIRST TASK — AUDIT THE CURRENT APPLICATION

Before rewriting StitchCraft, inspect the COMPLETE supplied `StitchCraft.html`.

Do not judge it only from the visible interface.

Inspect:

- HTML
- CSS
- JavaScript
- embedded data
- catalog definitions
- pattern templates
- recipe/component definitions
- compatibility rules
- construction rules
- visualizer logic
- storage formats
- migration logic
- project records
- backup format
- user preferences
- crochet-working tools
- notebook/workspace data
- print/export functionality
- accessibility tools
- recovery systems

Create:

```text
docs/CURRENT_STITCHCRAFT_AUDIT.md
```

For every significant current feature document:

```text
Feature
Current implementation
Current data used
Current storage behavior
Working correctly?
Known limitations
2.0 treatment:
  PRESERVE
  IMPROVE
  REPLACE
Migration requirements
Tests required
```

Do not begin destructive restructuring until this audit exists.

---

# 3. CREATE A FEATURE PARITY MATRIX

Create:

```text
docs/FEATURE_PARITY_MATRIX.md
```

It must contain three columns:

```text
Current StitchCraft
StitchCraft 2.0 replacement
Status
```

Possible statuses:

```text
NOT STARTED
IMPLEMENTING
PARITY REACHED
IMPROVED
TESTED
```

Examples:

```text
Current manual combination builder
→ 2.0 combination builder
→ TESTED

Current saved project library
→ 2.0 unified project library
→ TESTED

Current visualizer
→ 2.0 visual builder
→ IMPROVED
```

A current feature cannot be considered safely replaced until its row reaches at least:

```text
PARITY REACHED
```

Do not declare StitchCraft 2.0 finished while important rows remain incomplete.

---

# 4. PRESERVE THE EXISTING BUILT-IN CATALOG

The current StitchCraft contains a substantial catalog.

The current interface reports:

- 99 selectable base characters
- 11 mythical traits
- 26 outfits/classes
- 18 accessories

Treat the code itself as authoritative if counts have changed.

## ALL usable existing catalog entries must survive.

Do NOT rebuild 2.0 with an empty catalog.

Do NOT replace the current catalog with only imported PDF parts.

The existing library should become part of the new expanded library.

Existing categories include concepts such as:

- animals
- fantasy folk
- creatures
- constructs
- mythical features
- outfits/classes
- face accessories
- head accessories
- neck accessories
- body prototypes
- standalone shapes

Preserve their relevant:

- names
- aliases
- descriptions
- pattern generation rules
- visual representation
- compatibility
- colors
- construction behavior
- metadata
- attachment information

---

# 5. PRESERVE EXISTING COMBINATIONS

The existing StitchCraft combination system is important.

It currently allows combinations conceptually based on:

```text
BASE
+
MYTHICAL TRAIT
+
OUTFIT / CLASS
+
ACCESSORIES
+
COLORS
+
CONSTRUCTION OPTIONS
```

StitchCraft 2.0 must retain this functionality.

Examples should remain possible:

```text
Cat + Mermaid + Pirate

Corgi + Dragon + Wizard

Emu + Fairy + Explorer

Oni + Demon Hunter

Kappa + Shrine Guardian
```

Do not downgrade the system into a simple PDF viewer.

Instead, the combination system should become substantially more flexible.

---

# 6. REMOVE THE OLD ONE-PER-CATEGORY LIMITATION WHERE APPROPRIATE

The old system sometimes assumes:

- one base
- one mythical trait
- one outfit
- limited accessories by slot

Maintain compatibility with those existing recipes, but design 2.0 so the user can ultimately combine many independent components.

For example:

```text
Corgi body
Batman-style ears from an imported personal pattern
Balrog-style wings from another imported pattern
Dragon tail
Wizard hat
Scarf
Glasses
Backpack
```

All can coexist.

The old combination system becomes one convenient **guided builder mode**.

The new freeform component builder becomes an additional advanced mode.

Both should exist.

---

# 7. PRESERVE THE EXISTING PATTERN GENERATOR

Current StitchCraft can generate original amigurumi patterns from:

- prompt-like descriptions
- manual catalog choices
- yarn settings
- hook size
- size
- terminology
- body style
- construction style
- color customization

That functionality must remain.

StitchCraft 2.0 must continue to support:

### Generate New Pattern

AND add:

### Import Existing Pattern

AND add:

### Build From Library Components

These should be complementary workflows.

---

# 8. THREE PRIMARY CREATION WORKFLOWS

The finished application should provide three obvious ways to work.

## Workflow A — Create

Generate an original StitchCraft design using the existing catalog/generator.

## Workflow B — Import

Import a personal crochet/amigurumi PDF and break it into reusable pieces.

## Workflow C — Mix & Build

Combine components from:

- built-in StitchCraft patterns
- previously generated StitchCraft patterns
- imported personal patterns

This distinction should be reflected clearly in the interface.

---

# 9. PRESERVE EXISTING PATTERN GENERATION DATA

When restructuring the application, identify all existing internal definitions responsible for pattern generation.

Do NOT accidentally discard pattern recipes merely because they are embedded in JavaScript.

Extract them into maintainable data modules where appropriate.

For example:

```text
data/
    bases/
    traits/
    outfits/
    accessories/
    recipes/
    compatibility/
    techniques/
```

Exact structure is flexible.

The important requirement is:

**Existing generated designs must remain available after the restructure.**

---

# 10. EXISTING VISUALIZER MUST BE IMPROVED, NOT REMOVED

Current StitchCraft includes a live concept preview.

Preserve the ability to:

- preview the selected character
- preview base shape
- preview traits
- preview outfit
- preview accessories
- customize colors
- reset colors

The 2.0 visual system should improve upon this.

Eventually there should be two visual experiences:

## Guided Preview

Equivalent to or better than the current visualizer.

## Freeform Builder Canvas

For manually arranging reusable imported/generated parts.

Do not remove the simple guided preview just because the advanced canvas exists.

---

# 11. PRESERVE COLOR CUSTOMIZATION

Existing part-specific yarn color functionality must remain.

Maintain the concept that colors chosen visually carry into:

- pattern instructions
- component information
- yarn/material planning

Improve it where possible.

Imported components should eventually be able to store:

```text
Original color
User color override
Yarn name
Yarn brand
Yarn weight
Color notes
```

---

# 12. PRESERVE YARN PALETTES

The existing yarn palette system must survive.

Users should continue to be able to:

- save palettes
- name palettes
- identify yarn brand/range
- name individual shades
- apply saved palettes
- delete palettes

Improve palette organization if appropriate.

Do not delete saved palette compatibility.

---

# 13. PRESERVE CONSTRUCTION OPTIONS

Current StitchCraft distinguishes construction methods including:

```text
Standard sew
Limited sew
No-sew / crochet joins
```

Preserve and improve this system.

Existing logic involving:

- attachment points
- matching rings
- joining rounds
- accessible host pieces
- chain openings
- reinforcement
- fitted accessories

should be reviewed and retained where useful.

---

# 14. PRESERVE COMPATIBILITY LOGIC

Current StitchCraft provides compatibility information such as:

```text
Fits
Adjusted
Unavailable
```

It also explains why certain combinations may require modification.

This is valuable.

Do not remove it.

In 2.0, compatibility should become a more general system capable of evaluating:

```text
Component + host
Component + body scale
Accessory + anatomy
Component + construction mode
Imported piece + generated piece
```

Compatibility warnings should advise rather than arbitrarily block the user wherever possible.

---

# 15. PRESERVE BODY TEMPLATES

Existing alternate body/prototype options should remain available.

If the current application supports concepts such as:

```text
Default
Round / chubby
Upright doll
Long-bodied
```

preserve them.

Design the architecture so more body templates can be added later.

---

# 16. PRESERVE PATTERN OUTPUT

Generated patterns should continue to include useful information such as:

- title
- description
- size
- terminology
- materials
- yarn
- hook
- gauge
- pieces
- rounds
- stitch counts
- finishing
- assembly
- warnings
- connection information

Improve formatting but do not reduce information.

---

# 17. PRESERVE STITCH ARITHMETIC CHECKING

Current StitchCraft attempts to check stitch arithmetic.

Keep this capability for generated patterns.

Extend lightweight validation to imported patterns where feasible.

Do not silently "fix" imported patterns.

Instead report:

```text
Possible stitch count mismatch
```

and let the user decide.

---

# 18. PRESERVE CURRENT PROJECT LIBRARY

Existing StitchCraft automatically saves created patterns/projects.

This behavior is essential.

The 2.0 library must preserve and improve:

- project names
- generated pattern
- design choices
- personal edits
- progress
- builder configuration
- project notes
- project status
- yarn/hook adjustments
- current working position

Existing projects must not disappear during migration.

---

# 19. PRESERVE PROJECT STATUSES

Continue supporting:

```text
Planned
In progress
Finished
Archived
```

Allow filtering by status.

Consider expanding later, but do not remove the existing states during migration.

---

# 20. PRESERVE PROJECT SEARCH

Current project/library search must survive.

2.0 search should search more information, including:

- project names
- notes
- component names
- source patterns
- tags
- design traits
- pattern instructions
- imported PDF names

---

# 21. PRESERVE PROJECT DUPLICATION

Continue supporting duplicate/copy project behavior.

This is especially important for experimentation.

Users should be able to duplicate an existing design and modify the duplicate without changing the original.

---

# 22. PRESERVE REVISION HISTORY

Current StitchCraft retains recent project revisions.

Do not remove this functionality.

2.0 should preserve or improve:

- recent revisions
- restoration
- grouping rapid typing changes
- project metadata recovery
- edits
- progress

Consider extending history beyond the current limit if storage design allows it.

---

# 23. PRESERVE ROUND-BY-ROUND PROGRESS

Existing crochet project progress is valuable.

Keep:

- completed rounds
- current round
- component progress
- resume behavior

Imported patterns should eventually support this same crochet-working workflow.

---

# 24. PRESERVE CROCHET WORKING MODE

The existing focused crochet/working mode should survive.

Improve it rather than removing it.

It should provide:

- current instruction prominently
- previous/next navigation
- completion toggle
- current component
- current round
- large usable controls

This is different from editing/designing and deserves its own focused experience.

---

# 25. PRESERVE STITCH COUNTERS AND DAILY TOOLS

Audit current helper tools and retain useful ones.

This includes existing systems related to:

- stitch counters
- readiness/preparation
- round notes
- finishing checks
- paired pieces
- work steps
- progress notes

Do not discard them merely because they are secondary features.

---

# 26. PRESERVE NOTEBOOK / PROJECT NOTES

Existing notes and notebook-style data should survive migration.

Provide clear distinctions between:

```text
Pattern notes
Project notes
Round notes
Assembly notes
Yarn notes
Modification notes
```

Do not merge everything into one giant text field.

---

# 27. PRESERVE ASSEMBLY / CONNECTION INFORMATION

The current application contains assembly and attachment concepts.

Retain useful systems involving:

- component checklist
- connection list
- assembly order
- attachment diagrams
- anatomy/landmark information
- placement guidance

Improve these systems for imported components.

---

# 28. PRESERVE PRINTING

Current users can print patterns or create PDFs through browser printing.

Keep this.

Improve print layouts.

Allow selective printing of:

- preparation
- components
- assembly
- notes
- diagrams
- selected pieces

---

# 29. PRESERVE EXPORT

Keep existing instruction-export functionality.

Expand export options to include:

```text
Pattern document
Builder preview PNG
Portable project file
Library backup
Component pack
```

where practical.

---

# 30. PRESERVE BACKUPS

The current JSON backup system is valuable and MUST remain compatible.

Current backups contain important project/workspace information.

Do NOT make old backups unusable.

StitchCraft 2.0 must be capable of importing old supported StitchCraft backups.

Create explicit versioned migration functions.

For example:

```text
migrateBackupV1()
migrateBackupV2()
migrateProjectV2ToV3()
```

Do not spread migration logic randomly throughout the application.

---

# 31. PRESERVE BACKUP MERGE BEHAVIOR

Backup import must not casually overwrite the current library.

Use a review/merge workflow.

When importing, clearly show:

```text
New project
Possible duplicate
Imported as copy
Existing project
Conflict
```

Default toward preserving both when uncertain.

---

# 32. PRESERVE LEGACY STORAGE RECOVERY

The current application already contains code intended to recover older StitchCraft stores.

Retain this philosophy.

2.0 must attempt migration from all storage formats discovered in the existing file, including keys such as older:

```text
stitchcraft.library.*
stitchcraft.current.*
```

and the currently active store.

Determine the exact keys by inspecting the source.

Do not assume only these examples exist.

---

# 33. EXISTING USER DATA IS SACRED

Before any migration:

1. Read existing data.
2. Validate it.
3. Make a snapshot.
4. Preserve the original.
5. Convert into the new schema.
6. Validate converted data.
7. Only then begin using the converted store.

Never destructively transform the only copy.

---

# 34. PROVIDE A MIGRATION REPORT

After migration show something similar to:

```text
StitchCraft 2.0 Migration

42 projects migrated
8 palettes migrated
37 completed-project progress records migrated
12 revision histories migrated
1 legacy record needs review

No original data was deleted.
```

If something could not be migrated, identify it.

Do not silently discard malformed fields.

---

# 35. MAINTAIN OLD BACKUP IMPORT FOREVER WHERE REASONABLE

Once 2.0 supports importing the current StitchCraft backup format, add automated regression fixtures.

Old backups should remain importable even as 2.x evolves.

---

# 36. NEW UNIFIED LIBRARY CONCEPT

2.0 should evolve the library into multiple related collections.

## Pattern Library

Whole patterns/projects.

## Component Library

Reusable body parts and accessories.

## Built-In Catalog

Original StitchCraft generator components and recipes.

## Imported Sources

PDFs and other user-imported patterns.

## Saved Builds

Custom combinations assembled from multiple sources.

These can share one storage architecture but should make conceptual sense to the user.

---

# 37. DO NOT CONFUSE PATTERNS WITH COMPONENTS

Define distinct data models.

Example:

```text
PatternSource
Component
Project
Build
CatalogDefinition
Palette
```

A PDF may be a `PatternSource`.

Its wing may be a `Component`.

A combination of several components may be a `Build`.

Actually crocheting that build becomes a `Project`.

Keep these concepts separate.

---

# 38. BUILT-IN COMPONENTS SHOULD JOIN THE NEW COMPONENT LIBRARY

Where reasonable, represent existing StitchCraft catalog elements using the same or compatible component architecture as imported parts.

For example:

```text
Built-In
  Cat ears
  Dragon wings
  Mermaid tail
  Wizard hat

Imported
  Batman-inspired ears
  Balrog-inspired wings
  Personal dragon tail
```

The user should ultimately be able to mix built-in and imported components.

Do not duplicate underlying concepts unnecessarily.

---

# 39. NEW PDF IMPORTER

Add the ability to import crochet/amigurumi PDFs.

Support:

### Text PDFs

Selectable text.

### Image-only PDFs

Scanned or rasterized pages.

Image-only PDFs must not simply be rejected.

Use local OCR where technically reasonable.

Avoid paid external services.

Avoid requiring API keys.

Keep user patterns local by default.

---

# 40. MULTIPLE PDF IMPORT

Importing another PDF must NEVER erase existing data.

Example:

```text
Batman Pattern
Balrog Pattern
Corgi Pattern
Dragon Pattern
```

All remain available.

This requirement deserves automated regression tests.

---

# 41. SOURCE ATTRIBUTION

Every imported component must retain its origin.

Display names like:

```text
Batman — Ears
Balrog — Wings
Corgi — Legs
Dragon — Tail
```

Store:

- source name
- original filename
- component name
- page numbers
- image/crop
- pattern instructions
- notes
- tags
- date imported

---

# 42. FLEXIBLE PATTERN PARSER

Do not build a parser that expects one exact PDF format.

Support variations like:

```text
Rnd 1:
Round 1:
R1:
R 1:
Row 1:
1.
```

Possible examples:

```text
Rnd 1: 6 sc in MR [6]

Round 2 — inc x6 (12)

R3: (sc, inc) x6 = 18

4. 18 sc
```

Unknown content must be preserved.

---

# 43. COMPONENT HEADING DETECTION

Support headings such as:

```text
HEAD
Head
Head – Make 1
MAKE THE HEAD
ARMS
Arms x2
LEFT ARM
Right Arm
TAIL
```

Do not require a rigid header grammar.

---

# 44. PARSER CONFIDENCE

Automatic parsing must produce confidence estimates such as:

```text
High
Medium
Low
```

Low-confidence imports go through user review.

Do not pretend uncertain parsing is correct.

---

# 45. NEVER DISCARD UNKNOWN TEXT

This is critical.

If the parser does not understand a line, retain it.

Pattern import should be loss-minimizing.

Unknown data can be:

```text
unclassifiedText
```

or equivalent.

Preserving the original is better than guessing incorrectly.

---

# 46. IMPORT REVIEW

After parsing, show:

```text
Detected components

✓ Head — high confidence
✓ Body — high confidence
? Wings — medium confidence
? Assembly — low confidence
```

Allow:

- rename
- split
- merge
- delete
- add missing component
- change category

before committing.

---

# 47. MANUAL COMPONENT CREATION

Automatic parsing must never be the only route.

Provide:

```text
Add Component Manually
```

Workflow:

```text
Choose source
→ Name part
→ Choose category
→ Select/crop image
→ Paste/edit instructions
→ Add notes/tags
→ Save
```

Thus even an unrecognized PDF remains useful.

---

# 48. FIRST-PAGE IMAGE SUPPORT

Many amigurumi patterns show the completed plush on page 1.

Render/extract the page so the user can use it for reference.

Associate the preview image with the imported pattern.

---

# 49. MANUAL CROP TOOL

This is mandatory.

User should be able to:

1. Open source page/image.
2. Draw crop.
3. Resize crop rectangle.
4. Move crop rectangle.
5. Preview result.
6. Save.
7. Assign crop to component.
8. Replace crop later.

Example:

```text
Finished character image
→ crop ears
→ assign to Ears
→ crop wings
→ assign to Wings
```

---

# 50. AUTOMATIC IMAGE MATCHING IS OPTIONAL ASSISTANCE

Attempt image matching or segmentation where practical.

But manual correction is the authoritative fallback.

Never make successful use of StitchCraft dependent on perfect computer vision.

---

# 51. COMPONENT LIBRARY

Create a visual reusable component library.

Cards should show:

```text
[thumbnail]

Balrog — Wings
Wing
Source: Balrog
```

Support:

- search
- filtering
- tags
- categories
- favorites
- source filter
- sort
- edit

---

# 52. COMPONENT CATEGORIES

Suggested defaults:

```text
Head
Body
Arm
Leg
Hand
Foot
Ear
Horn
Wing
Tail
Hair
Eye
Face
Mouth
Hat
Clothing
Accessory
Weapon / Prop
Decoration
Other
```

Allow custom categories.

---

# 53. COMPONENT SEARCH

Search across:

- component name
- source
- category
- tags
- instructions
- notes

Examples:

```text
wing
```

returns all wings.

```text
Batman
```

returns everything from that source.

---

# 54. FAVORITES

Allow favorite components.

Provide a favorites filter.

---

# 55. TAGS

Allow flexible tags such as:

```text
animal
fantasy
cute
monster
large
small
wing
clothing
no-sew
beginner
```

---

# 56. FREEFORM VISUAL BUILDER

Create an advanced visual builder alongside the guided combination builder.

Most important rule:

# ADDING A COMPONENT MUST NEVER REPLACE AN EXISTING COMPONENT.

If the user adds:

```text
Corgi body
Batman ears
Balrog wings
Dragon tail
Wizard hat
Glasses
```

all six remain.

---

# 57. CANVAS TOOLS

Each component should support:

- move
- resize
- rotate
- horizontal flip
- vertical flip
- duplicate
- delete
- lock
- hide
- bring forward
- send backward
- bring to front
- send to back

---

# 58. LAYER PANEL

Show a layer list.

Example:

```text
Wizard Hat
Batman Ears
Glasses
Corgi Head
Balrog Wings
Corgi Body
Dragon Tail
```

Reordering layers changes visual stacking.

---

# 59. BUILDER UNDO / REDO

Support undo/redo for at least:

- add
- remove
- move
- resize
- rotate
- flip
- reorder
- recolor

---

# 60. SAVED BUILDS

Users should save combinations independently of active crochet projects.

Example:

```text
Corgi Dragon
Bat Wizard
Flying Axolotl
```

Save:

- component list
- position
- scale
- rotation
- flip
- layer
- colors
- notes
- source references

---

# 61. BUILD VERSIONING

A saved build should support:

```text
Duplicate
Rename
Save As
```

Changing one should not destroy another.

---

# 62. COMBINED PATTERN GENERATOR

For a freeform build, collect selected component instructions into a combined working document.

Example:

```text
CUSTOM BUILD
Corgi Dragon Wizard

BODY
Source: Corgi
...

EARS
Source: Batman
...

WINGS
Source: Balrog
...

TAIL
Source: Dragon
...

HAT
Source: Wizard
...
```

Preserve source attribution.

---

# 63. ORDERING

Default construction ordering may be:

```text
Body
Head
Arms
Legs
Ears / Horns
Wings
Tail
Clothing
Accessories
Assembly
```

But user can reorder it.

---

# 64. ASSEMBLY NOTES

Allow notes such as:

```text
Attach ears between rounds 8–10.

Position wings four stitches apart.

Center tail between rounds 18–19.
```

Include these in exported pattern/project data.

---

# 65. LIGHTWEIGHT STITCH VALIDATION

Where possible parse:

```text
round number
instruction
expected count
```

Example internal representation:

```json
{
  "round": 3,
  "instruction": "(sc, inc) x6",
  "stitchCount": 18
}
```

Flag suspicious arithmetic.

Do NOT modify imported instructions automatically.

---

# 66. PATTERN EDITOR

Allow editing:

- component name
- quantity
- rounds
- instructions
- stitch counts
- yarn colors
- materials
- assembly
- notes
- source
- category
- tags

Edits should persist.

---

# 67. KEEP ORIGINAL EXTRACTION

For imported patterns preserve both:

```text
Original extracted content
Current edited content
```

The original should remain recoverable.

---

# 68. DUPLICATE PDF DETECTION

Use filename plus content hashing where practical.

Warn:

```text
This source appears to already exist.

Import anyway
Import as another version
Cancel
```

Never silently replace.

---

# 69. STORAGE ARCHITECTURE

The current single-file application relies heavily on browser persistence.

For 2.0, choose a robust local-first architecture.

Priorities:

1. Windows-friendly.
2. Easy for a non-programmer.
3. Browser-like interface.
4. Local data.
5. No paid service.
6. No mandatory API keys.
7. Reliable persistent storage.
8. Portable backups.

IndexedDB or a local desktop storage layer may be more appropriate for images/PDF-derived data than plain localStorage.

If storage architecture changes, create proper migrations from existing localStorage data.

---

# 70. DO NOT LOSE BROWSER DATA DURING UPGRADE

If converting from localStorage to IndexedDB or another store:

```text
DETECT OLD DATA
→ COPY
→ VERIFY
→ SAVE NEW
→ VERIFY NEW
→ LEAVE OLD DATA UNTOUCHED
```

Only offer cleanup of old storage later.

Never erase it automatically.

---

# 71. MIGRATION FROM CURRENT STITCHCRAFT HTML

Because the current application runs as a self-contained HTML file, determine precisely how user-specific data is stored.

Account for the possibility that:

- catalog data is embedded in HTML
- project data is localStorage
- preferences are localStorage
- backups are JSON
- some state is session-only

Document this.

The HTML alone may contain built-in catalog data but not necessarily a specific user's browser-stored projects.

Therefore provide migration methods from BOTH:

### Existing StitchCraft browser storage

and

### Existing StitchCraft JSON backup files

---

# 72. MIGRATION ASSISTANT

If technically practical, provide a small old-version export/migration utility.

For example:

```text
Prepare for StitchCraft 2.0
```

in the old application could export a comprehensive migration package.

Then 2.0 can offer:

```text
Import from StitchCraft Classic
```

This is preferable to telling a non-technical user to inspect developer tools.

---

# 73. MIGRATION MUST INCLUDE ALL RECOVERABLE DATA

Attempt to preserve:

- generated projects
- saved patterns
- builder selections
- prompts
- manual combination settings
- colors
- palettes
- hook/gauge settings
- construction type
- edits
- project notes
- status
- progress
- completed rounds
- component progress
- work position
- stitch counters
- readiness state
- finishing checks
- round notes
- revision history
- notebook/workspace records
- preferences
- deleted/recovery items where sensible

Use the actual current code to determine the complete list.

---

# 74. CURRENT BUILT-IN CATALOG MIGRATION

Built-in catalog definitions are not merely user data.

They are product data.

They should be directly carried into 2.0 source/data modules.

Do NOT require users to "migrate" the built-in StitchCraft catalog manually.

2.0 should ship with at least the full current built-in catalog automatically.

---

# 75. UI DIRECTION

Retain the warm StitchCraft identity unless there is a strong reason to change it.

The current design has a recognizable:

- purple/lilac palette
- paper/cream background
- craft-oriented presentation
- approachable tone

Modernize it but do not turn it into a sterile developer dashboard.

---

# 76. MAIN NAVIGATION

A possible organization is:

```text
HOME

CREATE
Generate
Guided Builder

LIBRARY
Patterns
Components
Sources

BUILD
Freeform Builder
Saved Builds

PROJECTS
My Projects
In Progress

CROCHET
Working Mode

TOOLS
Palettes
Notebook

SETTINGS
Backup
Import / Migration
Preferences
```

Use usability testing and judgment.

Do not create unnecessary navigation depth.

---

# 77. HOME DASHBOARD

Potential dashboard:

```text
StitchCraft

42 Patterns
327 Components
8 Active Projects
14 Saved Builds

[Create]
[Import Pattern]
[Build from Parts]

Continue Crocheting
Recent Projects
Recent Imports
Favorite Components
```

---

# 78. ACCESSIBILITY

Preserve and improve accessibility.

Use:

- semantic HTML
- keyboard navigation
- visible focus states
- real labels
- ARIA only where appropriate
- adequately sized controls
- readable contrast
- accessible dialogs
- screen-reader status messages

Audit existing accessibility-related features before replacing UI.

---

# 79. LARGE / COMFORT CONTROLS

If the current application contains alternate control sizing or comfort-oriented controls, preserve and document them.

Do not accidentally lose accessibility/comfort settings during refactoring.

---

# 80. PERFORMANCE

The application may eventually contain hundreds of PDFs and thousands of components.

Plan accordingly.

Use:

- image thumbnails
- lazy image loading
- indexed searching
- virtualized large lists where beneficial
- efficient persistence

Do not load every full-resolution image at startup.

---

# 81. PRIVACY

Keep the existing local-first philosophy.

Pattern files should remain on the user's device by default.

Do not upload PDF patterns to external services without explicit disclosure and consent.

Normal functionality should not require cloud processing.

---

# 82. COPYRIGHT-AWARE PRODUCT DESIGN

The importer is a personal organization and creative-remixing tool.

Do not implement a public repository for distributing copyrighted imported patterns.

Keep imported pattern instructions local by default.

Preserve source attribution.

---

# 83. PROJECT ARCHITECTURE

Do not continue growing one enormous HTML file indefinitely.

Refactor into a maintainable project.

Suggested conceptual structure:

```text
stitchcraft/
│
├── src/
│   ├── app/
│   ├── ui/
│   ├── catalog/
│   ├── generator/
│   ├── compatibility/
│   ├── parser/
│   ├── pdf/
│   ├── ocr/
│   ├── images/
│   ├── components/
│   ├── library/
│   ├── builder/
│   ├── projects/
│   ├── crochet-mode/
│   ├── storage/
│   ├── migrations/
│   ├── export/
│   └── utils/
│
├── tests/
│
├── fixtures/
│   ├── legacy-backups/
│   ├── parser/
│   └── storage/
│
├── docs/
└── README.md
```

Choose the exact framework/library based on technical suitability.

Avoid unnecessary complexity.

---

# 84. EASY DISTRIBUTION

Although 2.0 may use multiple source files internally, the finished application must remain easy for the user to launch.

The user is not a programmer.

Provide one of:

- simple packaged desktop application
- simple launcher
- easy local installer
- other low-friction method

Avoid requiring the user to run development commands each time.

---

# 85. DEVELOPMENT BUILD VS USER BUILD

It is acceptable for development to use:

```text
npm install
npm run dev
```

or similar.

But the final user experience should not require that.

Create clear build/package instructions.

---

# 86. TESTING — CURRENT FEATURES

Create regression tests for all important existing systems.

At minimum:

```text
existing catalog loads
existing base count is preserved
existing trait entries load
existing outfit entries load
existing accessory entries load
existing combinations generate
existing project backup imports
legacy storage migrates
palettes migrate
progress migrates
project statuses migrate
project duplication works
revision restore works
builder state persists
```

Use actual discovered current behaviors rather than only this list.

---

# 87. TESTING — NEW IMPORT SYSTEM

Test:

```text
multiple PDF imports
text PDF
image-only PDF
header variants
round variants
manual component creation
manual crop
component edits
source attribution
duplicate detection
library persistence
```

---

# 88. TESTING — BUILDER

Test:

```text
add one part
add second part
first part remains
add ten parts
all remain

move
resize
rotate
flip
duplicate
delete
undo
redo
layer reorder
save build
reload app
load build
exact layout restores
```

The previous bug where adding another part replaced the first is specifically forbidden.

---

# 89. TESTING — MIGRATION

Create fixture data representing current StitchCraft.

Test migration automatically.

Migration test should verify actual field values, not merely that the process did not throw an error.

Example:

```text
Before:
Project name = Purple Cat
Status = in-progress
Round 7 complete
Palette = Lavender
Construction = no-sew

After:
ALL values identical.
```

---

# 90. ACCEPTANCE TEST — CURRENT STITCHCRAFT PARITY

Before calling the new app usable, demonstrate:

1. Existing catalog data is present.
2. Existing manual combinations work.
3. Generated patterns work.
4. Color customization works.
5. Yarn palettes work.
6. Construction options work.
7. Compatibility guidance works.
8. Patterns save.
9. Projects load.
10. Progress saves.
11. Working mode works.
12. Pattern editing works.
13. Print works.
14. Export works.
15. Backup works.
16. Old backup import works.
17. No important current feature has silently disappeared.

---

# 91. ACCEPTANCE TEST — NEW IMPORTED COMPONENT WORKFLOW

Demonstrate:

1. Import Corgi PDF.
2. Import Dragon PDF.
3. Import Wizard PDF.
4. Confirm all remain.
5. Extract or manually create components.
6. Crop images.
7. Search components.
8. Add Corgi body.
9. Add Dragon wings.
10. Add Wizard hat.
11. Confirm all three remain.
12. Arrange visually.
13. Save build.
14. Close app.
15. Reopen app.
16. Build restores exactly.
17. Generate combined instructions.
18. Add assembly notes.
19. Start crochet project.
20. Track rounds/progress.
21. Export project.

---

# 92. ACCEPTANCE TEST — MIX OLD AND NEW

This is one of the most important tests.

Combine:

```text
one CURRENT built-in StitchCraft component

+

one component from a CURRENT generated StitchCraft project

+

one IMPORTED PDF component
```

All three should coexist in one build.

This proves StitchCraft 2.0 truly expands the current ecosystem rather than replacing it.

---

# 93. PHASED DEVELOPMENT

## PHASE 0 — Audit and preservation

Create:

```text
CURRENT_STITCHCRAFT_AUDIT.md
FEATURE_PARITY_MATRIX.md
LEGACY_STORAGE_SCHEMA.md
LEGACY_CATALOG_INVENTORY.md
MIGRATION_PLAN.md
```

No destructive changes yet.

---

## PHASE 1 — New architecture

Create modular architecture.

Move existing behavior carefully.

Build regression tests alongside refactoring.

Goal:

```text
Current StitchCraft functionality still works.
```

---

## PHASE 2 — Storage and migration

Implement new persistence.

Implement legacy import/migration.

Goal:

```text
Current user data survives.
```

---

## PHASE 3 — Unified library

Create:

- Pattern Library
- Component Library
- Sources
- Projects
- Saved Builds

Goal:

```text
Existing catalog and projects already appear here.
```

---

## PHASE 4 — PDF importer

Implement:

- PDF storage
- text extraction
- page rendering
- image-only handling
- OCR fallback

---

## PHASE 5 — parser

Implement:

- headings
- rounds
- stitch counts
- confidence
- review workflow
- manual fallback

---

## PHASE 6 — image tools

Implement:

- page viewer
- manual cropping
- thumbnail generation
- component image assignment

---

## PHASE 7 — freeform builder

Implement:

- unlimited practical parts
- transforms
- layers
- undo/redo
- saved builds

---

## PHASE 8 — mixed-source builds

Allow components from:

```text
Built-in StitchCraft
Generated StitchCraft project
Imported source
```

to work together.

---

## PHASE 9 — combined pattern / project

Integrate freeform builds with the existing project and crochet-working systems.

---

## PHASE 10 — polish

Improve:

- UX
- search
- filtering
- performance
- accessibility
- print
- export
- backup
- documentation

---

# 94. DO NOT DEVELOP ALL PHASES AT ONCE

Work methodically.

At the end of each phase:

1. run automated tests
2. run regression tests
3. inspect parity matrix
4. fix regressions
5. commit a stable checkpoint if version control is available
6. continue

Do not sacrifice existing functionality merely to reach later phases faster.

---

# 95. USE VERSION CONTROL

If this project is in a Git-capable environment, initialize/use Git.

Before major architectural changes create a stable baseline.

Use meaningful commits such as:

```text
baseline current StitchCraft
extract catalog data
add legacy migration tests
complete storage migration
add component library
add PDF importer
add builder layers
```

Never leave the only working version unrecoverable.

---

# 96. DO NOT MODIFY THE ONLY COPY OF THE ORIGINAL

Keep the supplied current `StitchCraft.html` intact as a legacy reference.

Copy/reference it appropriately.

For example:

```text
legacy/
    StitchCraft-2.8.0.html
```

Do not overwrite it during early development.

---

# 97. ERROR HANDLING

Normal users should not see raw stack traces.

Provide useful errors.

Bad:

```text
TypeError: x.map is not a function
```

Good:

```text
StitchCraft could not identify the component sections in this pattern.

You can review the detected text or create the components manually.
```

Keep technical details in developer logs.

---

# 98. DATA LOSS IS A SEVERITY-ONE BUG

Treat these as release-blocking:

```text
import deletes existing patterns
migration loses projects
new component replaces old component
backup import overwrites library unexpectedly
saving build loses components
progress disappears after restart
palette disappears
legacy backup no longer imports
```

Do not proceed past a discovered data-loss bug without fixing it.

---

# 99. UNKNOWN DATA SHOULD SURVIVE MIGRATION

If old project records contain fields not understood by the new schema, preserve them in a legacy metadata object where practical.

Example:

```json
{
  "legacyData": {
    "...": "..."
  }
}
```

Do not throw data away merely because it is no longer actively used.

---

# 100. DOCUMENTATION FOR THE USER

Create a README written for someone with no programming experience.

Include:

```text
Installing StitchCraft
Opening StitchCraft
Creating a pattern
Using the guided builder
Importing PDFs
Correcting an import
Cropping component images
Using the component library
Building a custom character
Saving builds
Starting a crochet project
Tracking rounds
Backing up StitchCraft
Restoring StitchCraft
Migrating from old StitchCraft
```

---

# 101. DOCUMENTATION FOR DEVELOPERS

Create:

```text
docs/ARCHITECTURE.md
docs/DATA_MODEL.md
docs/STORAGE.md
docs/MIGRATIONS.md
docs/PARSER.md
docs/CATALOG.md
docs/TESTING.md
```

---

# 102. CODING STANDARDS

Prefer:

- modular code
- explicit data models
- typed code where appropriate
- small functions
- testable services
- centralized storage access
- centralized migration logic
- reusable UI components
- clear naming

Avoid:

- massive files
- global mutable state
- duplicated parsing logic
- unexplained regex chains
- silent exceptions
- arbitrary data destruction
- UI code directly manipulating persistence everywhere

---

# 103. WORK AUTONOMOUSLY

Do not respond only with suggestions about how the project could be built.

Actually work on the codebase.

When encountering an error:

1. reproduce it
2. investigate root cause
3. implement fix
4. rerun tests
5. verify actual behavior

Do not stop at the first failing test if the failure can reasonably be diagnosed.

---

# 104. DO NOT ASK THE USER TO MAKE TECHNICAL DECISIONS UNNECESSARILY

The user is not a programmer.

When choosing between implementation details such as:

```text
IndexedDB library
component architecture
state management
PDF rendering library
test runner
build tooling
```

make a technically sound choice and document why.

Ask the user only when the decision materially changes the product experience.

---

# 105. PRIORITY ORDER

When requirements conflict, use:

```text
1. Prevent data loss
2. Preserve current features and data
3. Reliability
4. Ease of use
5. Correct pattern information
6. Manual recovery/correction
7. Performance
8. New automation
9. Cosmetic polish
```

---

# 106. DEFINITION OF STITCHCRAFT 2.0

StitchCraft 2.0 is NOT:

> A new PDF parser with the old application discarded.

It IS:

> The existing StitchCraft amigurumi studio evolved into a full crochet design, pattern-library, reusable-component, visual-building, project-management, and crochet-working application.

A successful result should allow a user to:

### CREATE

Generate an original StitchCraft amigurumi using the large existing catalog.

### CUSTOMIZE

Combine bases, traits, outfits, accessories, colors, yarn, and construction options.

### IMPORT

Bring personal pattern PDFs into their local library.

### EXTRACT

Turn imported patterns into reusable components.

### ORGANIZE

Search and manage patterns, sources, components, projects, palettes, and builds.

### MIX

Combine built-in StitchCraft components with imported components.

### VISUALIZE

Arrange the result visually.

### GENERATE

Produce a combined working pattern.

### CROCHET

Use focused round-by-round working tools.

### TRACK

Save progress, notes, changes, and finishing information.

### PRESERVE

Keep projects and library data between sessions.

### BACK UP

Export portable copies.

### MIGRATE

Bring the existing StitchCraft library and projects forward without losing them.

---

# 107. ABSOLUTE SUCCESS CRITERION

When StitchCraft 2.0 launches for an existing StitchCraft user, the reaction should be:

> "Everything I had is still here, but now I can do much more."

It should NEVER be:

> "The new version looks nice, but where did my old patterns, combinations, catalog, palettes, or project tools go?"

That distinction is the central requirement of this project.

---

# 108. YOUR FIRST ACTIONS NOW

Do the following in this order:

### 1.
Read the entire provided `StitchCraft.html`.

### 2.
Inventory all functionality and embedded data.

### 3.
Identify every persistent storage key and schema.

### 4.
Identify every built-in catalog collection and recipe system.

### 5.
Identify every current user-facing feature.

### 6.
Identify all project/workspace fields stored today.

### 7.
Create:

```text
docs/CURRENT_STITCHCRAFT_AUDIT.md
docs/FEATURE_PARITY_MATRIX.md
docs/LEGACY_STORAGE_SCHEMA.md
docs/LEGACY_CATALOG_INVENTORY.md
docs/MIGRATION_PLAN.md
docs/ARCHITECTURE_PLAN.md
docs/DATA_MODEL.md
docs/IMPLEMENTATION_ROADMAP.md
```

### 8.
Create automated baseline tests for the most important current behaviors.

### 9.
Preserve the supplied old application unchanged as a reference.

### 10.
Begin Phase 1 of StitchCraft 2.0.

Do not jump directly to the PDF importer.

First establish that the functionality, catalog, combinations, and user data of current StitchCraft have a safe path into the new architecture.

From that point forward, every major change must answer two questions:

> What new capability does this give StitchCraft?

and

> What existing StitchCraft functionality could this accidentally break?

Build accordingly.

### A couple of important things I changed

The biggest difference is that **Codex is no longer being told to rebuild from scratch and merely “look at” the old application**. It is being told that your current StitchCraft is the baseline product and that 2.0 must be a **superset**.

That matters because your current version already has quite a sophisticated persistence/recovery system. For example, it can import a backup by merging projects while retaining the existing library rather than overwriting it, and it explicitly imports matching IDs as separate copies. StitchCraft I want Codex to preserve that philosophy instead of accidentally replacing it with a simplistic “Import JSON → replace database” function.

I've also explicitly protected your current project-management side: project notes, planned/in-progress/finished/archived status, duplication, revision restoration, print options, and crochet working mode are already part of the existing application. StitchCraft

### How I would start the Codex project

Give Codex **both**:

1. This master prompt.
2. The current `StitchCraft.html` you uploaded here.

Then tell it:

> **The attached StitchCraft.html is the current production/reference version mentioned in the master specification. Treat everything functional inside it as existing functionality that must be inventoried before refactoring. Do not create an empty replacement application. Begin with Phase 0 and the requested audit documents and tests, then proceed into Phase 1.**

One thing I'd also recommend: **keep this exact copy of `StitchCraft.html` somewhere safe outside the Codex project.** Your current version identifies itself internally as version `2.8.0`, and it already contains migration/recovery code for older data, so it is an especially useful reference point for the 2.0/next-generation rebuild. StitchCraft

This revised prompt is the one I would use.