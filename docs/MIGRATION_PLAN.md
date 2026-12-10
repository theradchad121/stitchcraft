# Migration plan

Phase 1 does not introduce a storage migration. It ships the same schema-2 application and current recovery logic. Opening a different file path/browser may create a different storage area: move a portable JSON backup using the existing preview-and-merge import, not assumptions about file-origin storage. Do not run test fixtures against a personal browser profile.

Phase 2 design (not implemented):

1. Acquire the single-writer lock; read every legacy raw key without mutating it. Capture raw envelope and parse errors in a timestamped exportable snapshot with SHA-256.
2. Validate supported versions and reference integrity. Keep unknown fields at envelope, workspace, project, pattern and nested levels in an extension/raw payload. Quarantine unsupported data read-only with an export path.
3. Create versioned target records in a separate IndexedDB database. Preserve stable source IDs; record ID remapping for collisions. Import copies must remap all new cross-record links consistently.
4. Copy originals and photos to blobs with provenance; do not delete embedded originals until verified. Retain original filenames, MIME types, sizes and hashes for PDFs/images. Do not rerun generation to replace stored instructions.
5. In a transaction, write Project, Palette, Component, Build and migration journal records. Check counts, checksums, progress-key identity, all references, historical instructions and unknown-field round trips. Abort on quota/write failures.
6. Reopen and validate the target before switching a pointer. Mark migration committed only after successful validation. Keep the original keys and snapshot; implement idempotency by source hash + migration version. A reload can resume or roll back without duplicate imports.
7. Offer readable results and export before/after backups. Never silently replace a library. Require explicit user intent for deletion; migration itself never clears the source.

Required fixtures: v1 library/current overlap; v2 full project; unknown nested fields; malformed JSON; unsupported future schema; invalid pattern; old guidance; duplicate IDs within and across imports; missing links; photo blobs; quota failures at each write; interrupted transaction/restart; repeated import; second tab; Unicode notes. Existing baseline tests cover a subset and must grow before Phase 2 ships.
