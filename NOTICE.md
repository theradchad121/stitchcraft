# Bundled third-party software

The HTML embeds these local dependencies so PDF viewing and English OCR work without runtime downloads:

- Mozilla PDF.js / pdfjs-dist 5.6.205, Apache-2.0. Source: https://github.com/mozilla/pdf.js . License: vendor/pdfjs/LICENSE.
- Tesseract.js 7.0.0, Apache-2.0. Source: https://github.com/naptha/tesseract.js . License: vendor/ocr/LICENSE-tesseractjs.
- Tesseract.js-core LSTM WebAssembly build, Apache-2.0. Source: https://github.com/naptha/tesseract.js-core . License: vendor/ocr/LICENSE-core. The vendored core includes its compiled dependencies and upstream notices.
- Tesseract tessdata_fast English model, Apache-2.0. Retrieved from https://github.com/tesseract-ocr/tessdata_fast on October 17, 2026. License: vendor/ocr/LICENSE-tessdata. SHA-256: 7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2.

The exact vendored files are part of this release. User-imported pattern PDFs/images are local user data and are not bundled with the application.
