# Implementation status

## Verified implemented

- Conventional web interface; circular FileDock is desktop-only.
- Desktop FileDock category selection, file selection and drag/drop.
- Native desktop PDF inspection is implemented in Rust with `lopdf`; desktop UI invokes the Rust command to validate selected PDFs and report page count and file size. This is not yet the desktop editing engine.
- Shared local file detection for PDF, images, Word, spreadsheets, presentations, text, archives and other files.
- PDF merge, split (including multiple PDFs in one batch), extract selected pages, remove selected pages, reorder pages by validated full sequence, rotate all or selected pages by custom 90° increments, page numbering, text watermark and standard PDF Info metadata cleanup.
- Structural PDF rewrite/optimization with a before/after size guard. This is not advanced embedded image/font compression.
- JPG/PNG to PDF, plus browser-decoded WebP/GIF/BMP/AVIF/TIFF conversion where supported; JPEG recompression with quality control.
- Image OCR and scanned-PDF OCR to a separate text file using Tesseract.js (English/Hindi); OCR assets may be fetched from a CDN. This does not create a searchable PDF text layer.
- PDF page-to-PNG export using PDF.js; rendered page thumbnail helper exists but is not yet wired into the page-order UI.
- Fill existing AcroForm text fields; typed signature placement as plain page content (not cryptographic); PDF detail comparison of size, page count, title and author (not page-content comparison).
- Browser PDF preview; ZIP packaging for multi-file outputs with duplicate filename handling.
- Input safeguards: 100 MB per file, 250 MB combined batch, 500 pages per PDF. Password-protected PDFs receive a clear unsupported-operation message.
- Web and desktop initial accessibility improvements: keyboard focus, 44px button targets, narrow-screen layout safeguards, reduced-motion handling and keyboard page-reordering controls. A complete WCAG audit remains pending.
- Rust native command tests reject empty and malformed PDF input; CI runs Rust tests and Windows packaging.
- No Python runtime or Python processing scripts are used. Browser processing is TypeScript; native desktop PDF inspection is Rust.

## Open-source integration audit

- Existing direct dependencies and upstream licence references are recorded in `docs/THIRD_PARTY_NOTICES.md`.
- Reuse decisions and candidate projects are recorded in `docs/OPEN_SOURCE_INTEGRATION.md`.
- qpdf is approved for a native-backend proof of concept because it is Apache-2.0; it is not yet bundled or integrated.
- No third-party application source has been copied into the repository in this audit. Existing libraries are reused through their package dependencies and APIs.

## Not implemented or not verified

- Advanced PDF compression by recompressing embedded images/fonts.
- Office document conversion (Word/Excel/PowerPoint).
- PDF-native annotations; full form creation/editing; encryption/password operations; verified irreversible redaction.
- Searchable PDF OCR output, offline OCR assets, progress and cancellation.
- PDF repair and visual/content comparison.
- Mixed-category queued batch workflows.
- Rendered page thumbnails integrated into web and desktop page-order editors.
- qpdf native backend, including encryption/linearization/repair workflows.
- Full accessibility audit, formal security review, cross-browser/platform validation, signed installers, macOS packaging and clean-machine installer testing.

## Verification

- Latest verified workflow at the time of this status update: [GitHub Actions run #131](https://github.com/rayyan-anwar/universal-pdf-studio/actions/runs/49799068751). The `checks` and `windows-installer` jobs passed for commit `a8a0bc9d121b0c4ac2ad01a5faa1a3094372f98e`.
- CI success does not replace real install/launch testing on a clean Windows machine or validation on macOS/Linux.
- A build is not a release until installer packaging, artifact upload, and real install/launch smoke tests succeed.
