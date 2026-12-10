# PDF, OCR and parser

PDF.js 5.6.205 is embedded with its worker. getTextContent items are grouped using their vertical positions and hasEOL hints. Text extraction preserves the page array and combined original text. Original PDF bytes are stored first, before component review.

The conservative heading recognizer supports HEAD, Head, MAKE THE HEAD, Head – Make 1, ARMS, Arms x2, LEFT ARM, Right Arm, TAIL and other default component names. Round/row prose is preserved verbatim; Rnd 1, Round 1, R1, R 1, Row 1 and numbered lines do not need rewriting. Unclassified text becomes a reviewable Other component. Cross-page spans retain page and line references.

Confidence measures heading/round detection only. Simple known stitch expressions can produce a possible mismatch warning. Unknown expressions are not calculated or certified. Review supports rename, quantity/category changes, editable text, splitting at cursor, merging with next, removing suggestions and adding manual components.

OCR uses Tesseract.js 7.0.0, the bundled LSTM core and tessdata_fast English model. A worker serves the embedded language bytes; unexpected network requests are rejected. It runs only when requested, up to 20 pages/pass, and retains confidence/text per page in a separate OCR pass. Review and manual correction are mandatory for trusting stitch counts. OCR is English-only in this release.

Cropping renders the selected source page, supports drawing/moving and numeric resizing, and saves an image, a 320-pixel thumbnail, normalized rectangle and source page. Originals and prior assets remain available. No arbitrary image-to-part match is guessed.
