# Delivered data model

All Studio records have id, kind, version and creation/update timestamps. IDs are UUIDs except deterministic migration archive IDs and the preferences singleton. Unknown fields are retained by copy/save/export.

| Record | Important fields |
|---|---|
| source | name, filename, sourceType, hash, assetId, pages, rawText, textStats, extractionMethod, importedAt, versionOf, reviewState, manualText, ocrPasses, bookmarked; generated sources also keep originalPattern and legacyProjectId |
| component | name, category, quantity, sourceId/sourceName, pages/spans, instructions, originalInstructions, materials, originalColor, assembly, tags, notes, favorite, crop, imageId, thumbnailId, versions |
| build | name, layers, instructionOrder, customInstructionOrder, assembly, notes |
| layer | independent id, componentId/version, complete component snapshot, x/y/width/height/rotation, flipX/flipY, locked/hidden, quantity, color, yarn, notes, excludeInstructions |
| project | buildId and buildSnapshot; sections with frozen instructions and instance IDs; checked, counters, roundNotes, readiness, finishing, pairs, photos, revisions, step, status, size (Small/Medium/Large or blank), notes, assembly, gaugePlan; optional careLabel, timeCost, yarnMeasure and assemblyChecks |
| migration | exact raw key/string map, separately parsed inspection values, counts/report and fingerprint |
| preferences | working font size, preferred hand and larger controls |
| meta | singleton automation/configuration values such as the chosen auto-backup folder handle and last-run metadata |
| asset | id, Blob, optional filename; serialized backups add base64, bytes, MIME and SHA-256 |

Library edits do not mutate layer snapshots. Layer edits do not mutate project snapshots. Instruction keys combine instance ID and instruction ID. Component edits keep the previous version snapshot (most recent 10), including instructions and notes; restoring one keeps the replaced version too. Project revisions retain state without recursively copying prior revision lists; the most recent 20 are retained. Build undo/redo retains up to 100 in-memory states.

Legacy record/palette/notebook formats remain fully documented in LEGACY_STORAGE_SCHEMA.md. They are not silently remapped to incomplete Studio objects.
