# Implementation status

## Implemented in the repository

- Conventional web workspace; circular FileDock is desktop-only.
- Desktop FileDock categories, file selection, drag/drop and category-specific operation lists.
- Shared local file detection for PDF, images, Word, spreadsheets, presentations, text, archives and other files.
- PDF merge, split (including multiple PDFs), extract selected pages, remove selected pages, reorder pages, rotate all or selected pages, page numbering, text watermark and selected Info dictionary metadata cleanup.
- Existing AcroForm text-field filling and creation of a named text field on page 1.
- Typed signature placement as page content; this is not a cryptographic signature or identity verification.
- PDF detail comparison (file size, page count, title and author only); it does not compare rendered page contents.
- Structural PDF rewrite with a measured size guard. Desktop Optimize routes through native Rust/lopdf stream rewrite. Neither path performs deep embedded-image/font recompression.
- JPG/PNG to PDF, plus browser-decodable WebP/GIF/BMP/AVIF/TIFF conversion where supported; JPEG recompression with quality control.
- PDF page-to-PNG export using PDF.js.
- TXT, Markdown and CSV to paginated PDF as plain text, not native Office/spreadsheet layout. Characters outside the supported printable ASCII standard-font range are replaced with question marks.
- Image OCR and scanned-PDF OCR to a separate text file using Tesseract.js (English/Hindi); language/worker assets may be fetched from a CDN.
- English searchable-PDF OCR export: rasterized source pages plus a low-opacity selectable OCR text layer. It does not preserve original vector/text content; recognition must be reviewed. Hindi searchable-PDF output is not implemented.
- ZIP packaging for multi-file outputs with duplicate-filename handling.
- Input safeguards: 100 MB per file, 250 MB combined batch and 500 pages per PDF. Standard trailer encryption entries are detected and rejected; password entry/decryption is not implemented.
- Web and desktop source-level accessibility improvements: labelled file pickers, keyboard activation, visible focus, 44px targets, narrow-screen safeguards, reduced-motion handling and keyboard page reordering.
- Native Rust PDF inspection and stream optimization commands; most editing operations still use the shared TypeScript/pdf-lib engine.
- Rust tests and Windows Tauri packaging run in CI. A successful package build is not equivalent to clean-machine installation testing.
- No Python runtime or processing scripts are used.

## Open-source integration

- Direct dependency licence references are recorded in `docs/THIRD_PARTY_NOTICES.md`.
- Reuse decisions and candidates are recorded in `docs/OPEN_SOURCE_INTEGRATION.md`.
- qpdf is a candidate for a native-backend proof of concept; it is not bundled or integrated.
- No third-party application source was copied as part of the integration audit.

## Not implemented or not independently verified

- Advanced PDF compression by recompressing embedded images/fonts.
- Word, Excel and PowerPoint conversion.
- PDF-native annotation editor; additional form field types; encryption/password operations; verified irreversible redaction.
- Offline OCR asset packaging, progress and cancellation.
- Mixed-format queued batch workflows.
- PDF repair and visual/content comparison.
- qpdf backend and full Rust editing engine.
- Full manual WCAG 2.2 AA/screen-reader/real-device audit, independent security review, dependency-advisory remediation, real-device network/privacy verification and cross-browser/platform validation.
- Signed Windows release, macOS/Linux packaging and clean-machine installer testing.

## Verification

The latest CI run is linked from the repository Actions page. The dependency audit currently reports an advisory failure; it is configured as a non-blocking step so that typechecks, tests and builds still run and report their own results. The advisory itself remains a security follow-up and must not be treated as resolved.

The Windows installer job has successfully built and uploaded an artifact in the latest recorded run. This does not replace installation and launch testing on a clean Windows machine or validation on macOS/Linux.
