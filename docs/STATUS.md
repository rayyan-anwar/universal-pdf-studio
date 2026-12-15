# Implementation status

## Verified implemented
- Conventional web interface; circular FileDock is desktop-only.
- Desktop FileDock category selection, file selection and drag/drop.
- Shared local file detection for PDF, images, Word, spreadsheets, presentations, text, archives and other files.
- PDF merge, split, extract selected pages, remove selected pages, rotate, page numbering and text watermark.
- Structural PDF rewrite/optimization with a before/after size guard. This is not advanced embedded image/font compression.
- JPG/PNG to PDF, JPEG recompression with quality control, and image-to-text OCR using Tesseract.js.
- Browser PDF preview.
- PDF processor integrity tests for merge, split, extract, remove, rotate, page numbering and watermark.
- CI checks dependency installation, PDF-core typecheck/tests, web typecheck/production build and desktop frontend build.

## Not implemented yet
- Scanned-PDF OCR and searchable PDF output.
- Advanced PDF compression (embedded images/fonts) and PDF-to-image export.
- Word, Excel and PowerPoint conversion.
- Page thumbnails/reordering, annotations, signatures, form editing, true irreversible redaction, encryption, comparison and repair.
- Batch ZIP workflows, accessibility/security audit, offline OCR asset packaging, release signing and end-user installer testing.
- Windows installer is not yet verified. The Windows native executable compiled in run #42, but MSI packaging failed to locate its ICO icon. Run #43 includes an explicit icon list in Tauri configuration and is the current verification attempt.

## Verification
- Run #42 (49482265864): all cross-platform checks passed; Windows native executable compiled, but MSI packaging failed with "Couldn't find a .ico icon". NSIS setup generation had started, but the overall build failed and artifact upload was skipped.
- Run #43 (49482898806): re-runs checks and Windows packaging with the Tauri bundle icon paths explicitly configured. Awaiting completion.
- The icon generation step creates platform assets from apps/desktop/src-tauri/icons/app-icon.svg.

A build is not a release until installer packaging, artifact upload, and a real install/launch smoke test all succeed.
