# Developer guide

Use Node 20+ to run node scripts/build.cjs. No dependency install is needed to build: vendored PDF/OCR files and all source are included. The build gzip-compresses PDF and OCR resources before embedding them, keeping the current HTML near 6 MB; the browser expands them on demand with `DecompressionStream`. The service worker receives the same content-hash build id as the app so its offline cache is versioned, and an unchanged tree rebuilds byte-for-byte identically. The result is dist/StitchCraft.html with embedded resources. The user opens it directly, without a server or Node. `npm run build` also runs `scripts/build-iphone.cjs`, which regenerates the GitHub Pages iPhone bundle in `dist/iphone` from that same dist. Pass `--out <directory>` to generate the bundle elsewhere.

For optional local development preview, run node scripts/serve.cjs. Keep a stable origin/path when testing persistence. Never use a personal browser profile for automated tests.

Run the commands in TESTING.md before packaging. The preservation test requires the original SHA-256 and exact source recovery after reversing audited service extractions and removing explicit additive Studio blocks. Do not regenerate goldens to conceal a change in existing recipes.

Run `node scripts/write-audit.cjs` after a build to refresh all eight audit/planning documents. The script writes the two catalog-bearing documents and rewrites the six narrative documents unchanged after validating the catalog count and policy surfaces against the built engine, the shell copy, the iPhone bundle, the fixtures and the browser expectations.

Run `py -3 scripts/package.py` to make the portable ZIP next to the project, named from `package.json` (for example `StitchCraft-Studio-2.8.0.zip`). It excludes Git/agent metadata, `node_modules` and test artifacts. Keep `legacy/StitchCraft.html` immutable. The launcher resolves `dist` relative to its own directory.

Architecture/data references: ARCHITECTURE.md, DATA_MODEL.md, STORAGE.md, MIGRATIONS.md, PARSER.md and CATALOG.md. Historical phase audits and extraction maps remain useful for the compatibility layer. USER_SPECIFICATION.md is the supplied request.
