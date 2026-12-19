# Implementation status

## Verified implemented

- Conventional web interface; circular FileDock is desktop-only.
- Desktop FileDock category selection, file selection and drag/drop.
- Native desktop PDF inspection and structural stream optimization are implemented in Rust with `lopdf`; desktop UI invokes Rust for inspection and the Optimize action. Most other desktop editing operations still use the shared TypeScript/pdf-lib engine.
- Shared local file detection for PDF, images, Word, spreadsheets, presentations, text, archives and other files.
- PDF merge, split (including multiple PDFs in one batch), extract selected pages, remove selected pages, reorder pages by validated full sequence, rotate all or selected pages by custom 90° increments, page numbering, text watermark and standard PDF Info metadata cleanup.
- Structural PDF rewrite/optimization with a before/after size guard in web; desktop Optimize now routes through a native Rust `lopdf` stream rewrite/compression command. This does not downsample embedded images or recompress image pixels, and is not full advanced image/font compression.
- JPG/PNG to PDF, plus browser-decoded WebP/GIF/BMP/AVIF/TIFF conversion where supported; JPEG recompression with quality control.
- Image OCR and scanned-PDF OCR to a separate text file using Tesseract.js (English/Hindi); OCR assets may be fetched from a CDN. This does not create a searchable PDF text layer.
- PDF page-to-PNG export using PDF.js; web and desktop page-order editors render local thumbnail previews for the first 100 pages, with page-number controls retained for keyboard operation.
- Fill existing AcroForm text fields; typed signature placement as plain page content (not cryptographic); PDF detail comparison of size, page count, title and author (not page-content comparison).
- Browser PDF preview; ZIP packaging for multi-file outputs with duplicate filename handling.
- Input safeguards: 100 MB per file, 250 MB combined batch, 500 pages per PDF. Standard PDF trailer `/Encrypt` entries are detected before PDF-lib/PDF.js parsing and receive a clear unsupported-operation message; password workflows remain unsupported.
- Web and desktop source-level accessibility improvements: labelled file pickers, named page-order groups, FileDock expanded/pressed states, keyboard activation, visible focus, 44px targets, narrow-screen safeguards, reduced-motion handling and keyboard page-reordering controls. Manual WCAG/screen-reader and real-device testing remain pending.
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
- qpdf native backend, including encryption/linearization/repair workflows.
- Manual WCAG/screen-reader and real-device accessibility audit; independent security review, dependency-advisory triage and network/privacy verification; cross-browser/platform validation, signed installers, macOS packaging and clean-machine installer testing.

## P0 audit record

- Source-level P0 findings and residual manual checks are tracked in `docs/P0_AUDIT.md`.
- Encrypted PDF regression tests cover the explicit standard-trailer `/Encrypt` rejection path. This is not a password-entry/decryption feature and is not a substitute for a corpus of encrypted PDFs from multiple producers.

## Verification

- Latest verified workflow: [GitHub Actions run #146](https://github.com/rayyan-anwar/universal-pdf-studio/actions/runs/49946738336), successful for commit `ed176b752436d542d3a42d7dc2343f8bbb9bcbad`. Both `checks` and `windows-installer` jobs passed, including PDF-core tests, web/desktop typechecks and builds, Rust tests, Windows Tauri bundling, and artifact upload.
- CI success does not replace real install/launch testing on a clean Windows machine or validation on macOS/Linux.
- A build is not a release until installer packaging, artifact upload, and real install/launch smoke tests succeed.


## AcroForm text-field creation

The web and desktop PDF toolsets now support adding a named fillable text field to page 1 of a PDF, with an optional initial value. Field names are validated and duplicates are rejected. This does not create checkbox, radio, dropdown, signature or other widget types.


## Text document conversion

TXT, Markdown and CSV files can now be converted to paginated PDFs in both the web and desktop workspaces. This renders the source as plain text, not a formatted spreadsheet or native Office document. Characters outside the supported standard-font range are replaced with question marks.
