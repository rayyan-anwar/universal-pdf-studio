# Implementation status

## Implemented
- Web app remains a conventional website; circular FileDock is desktop-only.
- Desktop FileDock supports category selection and drag/drop onto category targets.
- Shared local file classification.
- PDF merge, split, extract selected pages, remove selected pages, rotate, page numbering and text watermark.
- Structural PDF rewrite/optimization; returns an output only if the resulting file is smaller. This is not equivalent to deep image/font recompression.
- JPG/PNG to PDF, JPEG image recompression, and local image OCR to text using Tesseract.js.
- Browser-native PDF preview.
- CI workflow checks dependency install, TypeScript, web production build and desktop frontend build.
- Windows native Tauri MSI/NSIS build job added; installer result not yet verified.

## Not yet implemented
- OCR of scanned PDF pages (image OCR is implemented; PDF rasterization and OCR layer are not).
- Advanced PDF compression with quality controls and robust size reduction.
- Office document conversion.
- Annotation editor, redaction, forms, compare and repair.
- Full automated fixture tests, accessibility/security audit and release signing.

## Verification
Previously successful CI run: `49451587013` verified the earlier PDF foundation. The expanded OCR/page-management code and native Windows installer workflow require a fresh successful run before release claims.
