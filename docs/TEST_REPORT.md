# Current release

See TESTING.md and studio-test-results.json for the Studio release. The historical preservation report below describes the retained compatibility layer. The current preservation gate also removes explicitly delimited additive Studio blocks.

# Preservation test report

Executed October 17, 2026. Tests used only synthetic data and fresh isolated Edge contexts. Your existing browser library was not inspected or changed.

| Check | Result |
|---|---|
| Supplied reference SHA-256 | 4e608b32dc0a5047b7d4682bccb159127930d2dd6a79f80013332658361e0385 |
| Frozen reference | 467,601 bytes; hash unchanged |
| Initial extraction | Byte-for-byte equivalent to reference |
| Current increment preservation | Exact equivalence after reversing only the reviewed runtime substitutions, codec extraction, Pig addition and 2.3 catalog additions |
| Both assembled JavaScript scopes | Compile successfully |
| Engine corpus | 5,532 preserved successful cases; zero legacy rejections in this corpus; 64 focused Pig checks and 431 catalog-gap checks |
| Engine parity | Complete pattern JSON and text output match checked-in reference hashes |
| Independent engine assertions | Counts, arithmetic rejection, conflicting inputs, invalid colors/gauge, damaged pattern rejection, US/UK count consistency pass |
| Runtime boundary | 13 isolated checks pass: lazy storage, errors/quota, unchanged keys, clock/UUID injection, fallback identity and no direct UI access |
| Legacy codec | 30 isolated checks pass: input immutability, unknown project fields, invalid data recovery, guidance history, progress pruning, notebook validation/merge and overflow |
| Project service | 19 isolated checks pass: upsert, duplication reset/isolation, partial snapshots, 30-second revision coalescing, 10-revision cap, import collisions, active selection, failure propagation and single-write envelope |
| Browser reference version | 38 legacy checks pass |
| Browser modular build | 38 legacy checks and 45 app checks pass |
| Browser catalog round trip | 16 checks pass: retired goliath and hidden owl/pegasus reload with identical pattern JSON, retired wording, a disabled retired option, a forced retired manual rejection, a selected disabled hidden trait, and a changed builder draft that is not overwritten |
| Uncaught browser errors | Zero in both runs |
| Initial visualizer screenshot | Exact image hash match |
| Mobile layout | 390 px viewport checked for overflow; screenshot inspected |
| Standalone file launch | Initializes editable in Edge in isolated contexts |
| Selective printing | Print output built and sample PDF produced |

Engine coverage: every base at three sizes, three construction modes and two terminology settings; individually allowed base/trait, base/outfit and base/accessory combinations; supported prototype body styles; representative multi-part prompts. This does **not** exhaust every simultaneous trait/outfit/accessory/color/gauge cross-product.

Browser coverage: prompt and manual generation, automatic saving, named palette save/apply, 17 project fields through reload, workspace notebook/palette/comfort retention, counters, round notes, guided navigation and undo, duplicate isolation, personal text/restore, revision restore, search/status filtering, actual JSON export and import preview/cancel/merge, duplicate ID copies, notebook deduplication, failed-import rollback under simulated quota exhaustion, deletion/recovery, selective print, secondary-tab read-only protection, prior guidance retention, future-record recovery, malformed-store raw preservation, v1 recovery without deleting old keys, and actual synthetic photo upload.

Known behavior reproduced: normalizeWorkspace drops unknown workspace fields; the audit and migration plan call this out. Project-level unknown fields survive the tested round trip. No app changes were made to conceal baseline limitations. The current refactor intentionally preserves this legacy codec behavior; a future migration must archive raw envelopes and retain unknown workspace fields independently.

Limits: no physical crochet tests, full assistive-technology audit, real printer checks, Firefox/WebKit coverage, hardware wake-lock verification, exhaustive disk/quota failure timing, or load testing at maximum library/photo sizes. Tests do not certify visual fit or estimate accuracy. UI source is unchanged, but preserving an existing bug does not make it correct.

Reproducible evidence: tests/fixtures/engine-golden.json, tests/fixtures/codec-extraction.json, docs/engine-test-results.json, docs/browser-test-results.json, docs/runtime-test-results.json, docs/codec-test-results.json, and the test scripts. Ignored test-artifacts/ contains the synthetic test data, two mobile screenshots and print PDFs from the browser run.
