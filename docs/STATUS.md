# Implementation status

## Verified implemented
- Conventional web interface; circular FileDock is desktop-only.
- Desktop FileDock category selection, file selection and drag/drop.
- Native desktop PDF inspection is implemented in Rust with `lopdf`; the desktop UI invokes the Rust command to validate selected PDFs and report page count and file size.
- Shared local file detection for PDF, images, Word, spreadsheets, presentations, text, archives and other files.
- PDF merge, split (including multiple PDFs in one batch), extract selected pages, remove selected pages, reorder pages by a validated full sequence, rotate all or selected pages, page numbering, text watermark and standard PDF info-metadata cleanup.
- Structural PDF rewrite/optimization with a before/after size guard. This is not advanced embedded image/font compression.
- JPG/PNG to PDF, JPEG recompression with quality control, and image-to-text OCR using Tesseract.js.
- Browser PDF preview.
- PDF processor integrity tests for merge, single/batch split, extract, remove, reorder (including invalid-order rejection), all/selected-page rotation, metadata cleanup, page numbering and watermark.
- Invalid page numbers and duplicate selections are rejected rather than silently ignored; watermark input is capped at 120 characters. Metadata cleanup clears user-set title, author, subject and keywords from the PDF Info dictionary; the PDF library may add its own producer/creator/date fields. It does not remove XMP metadata or embedded file attachments.
- Multi-file outputs are packaged into a ZIP archive in both web and desktop apps, with duplicate filename handling and ZIP integrity tests.
- Rust native command tests reject empty and malformed PDF input; Windows CI runs `cargo test`.
- CI checks dependency installation, PDF-core typecheck/tests, web typecheck/production build and desktop frontend build.
- Web UI now includes visible keyboard focus styles, 44px button targets, narrow-screen layout safeguards and reduced-motion handling. This is an initial accessibility improvement, not a completed WCAG audit.
- Image classification accepts common image extensions even when the browser supplies no MIME type; OCR language input is restricted to English (`eng`) and Hindi (`hin`), and JPEG quality rejects non-finite values.

## Not implemented yet
- Scanned-PDF OCR and searchable PDF output (image OCR currently uses Tesseract.js; no Python runtime is used).
- Advanced PDF compression (embedded images/fonts) and PDF-to-image export.
- Word, Excel and PowerPoint conversion.
- Visual page thumbnails/drag-reordering, annotations, signatures, form editing, true irreversible redaction, encryption, comparison and repair.
- Mixed-category queued batch workflows, accessibility/security audit, offline OCR asset packaging, release signing and end-user installer testing.
- Windows installer artifact is now built and uploaded by run #45. A real install/launch smoke test and signed public release are still pending.

## Implementation language
- No Python runtime or Python processing scripts are used by this project.
- Web interface and browser-local processing remain TypeScript because they execute in the browser; native desktop PDF inspection is Rust. Future native PDF processing should be added to the Rust backend rather than introducing Python.

## Verification
- Run #58 (49544992704): frontend/core checks and Rust tests passed; Windows native packaging completed and uploaded a 5.26 MB artifact (artifact ID 16881962950). This run predates the latest ZIP packaging and page-validation changes, which still require fresh CI verification.
- Run #45 (49482959561): all core checks and Windows installer packaging passed; the workflow uploaded one Windows installer artifact (about 4.97 MB). Artifact expires 2027-03-15.
- Run #45 commit: `ef195a17fe56dd387157d84bb5ac86bfa69c80a3`.
- The CI build does not replace an end-user install/launch test on a clean Windows machine.
- The icon generation step creates platform assets from apps/desktop/src-tauri/icons/app-icon.svg.

A build is not a release until installer packaging, artifact upload, and a real install/launch smoke test all succeed.
