# Storage

Classic generated projects continue using the documented stitchcraft.projects.v2 localStorage envelope and original builder/UI keys. No old keys are deleted. Changing that proven synchronous write path would alter its quota-failure semantics; it remains operational alongside Studio.

Studio IndexedDB database: stitchcraft.studio.v1, database version 2. Three object stores: records (keyPath id, kind index), assets (keyPath id) and meta (keyPath id). Version 1 databases upgrade in place; no legacy data is deleted. A commit uses one readwrite transaction over both stores and resolves only on transaction completion. Failed requests/abort roll back the transaction. The in-memory record cache is updated from the committed records instead of rereading the whole library on every save.

Metadata is loaded separately from blobs. Library cards paginate 24 per page; full original PDFs and crop images load on demand. Asset object URLs are reused per session. Old asset versions remain available in backups instead of being garbage-collected during edits.

Backups use stitchcraft-studio/schemaVersion 1. Binary assets become base64 with byte length, MIME and SHA-256. Hashes and structures are checked before import **and before export**. Imported records and declared references receive new IDs. Unknown record fields travel with records. Unknown record kinds are retained but not rendered as active projects.

Automatic metadata backups use a separate format (`stitchcraft-studio-auto`) with records, asset IDs and legacy raw values, but no asset bytes. They are written to a user-chosen File System Access folder after a quiet period following a successful save. The folder handle and last-run time live in the `meta` store; permission remains browser-controlled. Metadata snapshots are not full backups.

The single-editor Web Lock from the preserved application applies to Studio writes. Read-only tabs cannot commit. Project progress operations serialize their read/modify/write work to avoid losing rapid increments.

Limits: 100 MB per source, 500 extracted PDF pages, 20 OCR pages/pass, 350 MB Studio JSON import, original 30 MB classic import. Browser quota can be smaller. No claim of unlimited storage. Exports/JSON serialization require memory proportional to the selected data; use smaller portable packs for large libraries. Unreferenced assets are never removed automatically; the explicit health cleanup requests confirmation and does not change records.
