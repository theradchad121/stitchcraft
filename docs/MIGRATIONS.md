# Migration and recovery

1. Before classic initialization, copy all stitchcraft.* localStorage strings without parsing or changing them.
2. Hash the complete raw envelope and use its digest as an idempotent migration archive ID.
3. Parse entries into separate converted inspection values where possible. Preserve raw strings even if parsing fails; report malformed keys.
4. Commit the archive to IndexedDB, read it back, and verify raw equality. Report project, palette, checked-step and revision counts.
5. Keep the original storage operational and untouched by this archival operation.

A legacy JSON backup imported through Studio is archived exactly before the existing preview/normalization/merge flow runs. Unknown envelope/workspace fields lost by the legacy normalizer remain recoverable in the raw archive. This is a non-destructive hybrid migration, not a claim that every legacy object has been rewritten into a new schema.

Full Studio backup imports save active Studio copies atomically and retain archived classic data. The user then explicitly reviews Restore guided projects. Version 1 arrays/current records and version 2 envelopes have recovery paths; malformed/unrecognized raw data can be exported unchanged. No imported full backup silently overwrites the current classic database.

Never rewrite user instructions by regenerating a pattern during migration. Never derive checked-round mappings from new text. New combined projects snapshot stable per-instance instruction IDs.
