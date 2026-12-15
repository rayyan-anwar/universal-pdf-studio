# Implementation status

## Implemented
- Conventional web interface; circular FileDock exists only in the desktop app.
- Desktop FileDock supports category selection, file selection and drag/drop.
- Shared local file category detection.
- PDF merge, split, extract selected pages, remove selected pages, rotate, page numbering and text watermark.
- Structural PDF rewrite/optimization. It only returns an output when the rewritten PDF is smaller; it is not deep image/font compression.
- JPG/PNG to PDF, image JPEG recompression and local image-to-text OCR through Tesseract.js.
- Native browser PDF preview.
- PDF processor integrity tests for merge, split, extract, remove, rotate, page numbering and watermark.
- GitHub Actions verifies dependency installation, core typecheck, processor tests, web typecheck, Next.js production build and desktop frontend build.
- Windows native Tauri MSI/NSIS build is configured in CI. The first native build exposed a missing Windows icon; a source SVG and CI icon-generation step have now been added.

## Not yet implemented
- OCR of scanned PDF pages and searchable PDF output.
- Advanced PDF compression including recompressing embedded page images.
- Office document conversion.
- Drag-reorder UI, annotation editor, true redaction, form editing, compare and repair.
- Accessibility/security audit, release signing and end-user installer testing.

## Latest verification
GitHub Actions run `49452930364`: dependency install, core typecheck, PDF processor tests, web typecheck, web production build and desktop frontend build passed. The Windows native build failed because `icons/icon.ico` was missing. Commit `0db8b9e` adds automatic platform-icon generation from `icons/app-icon.svg`; this fix still needs a fresh Windows CI run before an installer can be called verified.
