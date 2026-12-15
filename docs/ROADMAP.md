# Development roadmap

## P0 Foundation
- [x] Separate conventional web workspace and desktop-only circular FileDock.
- [x] Shared file classification and processing package.
- [x] GitHub Actions workflow; latest dependency, typecheck and frontend build checks passed.
- [ ] Accessibility and responsive-device audit.

## P1 Core PDF
- [x] PDF merge.
- [x] PDF split into one file per page.
- [x] Rotate all pages.
- [ ] PDF parsing and visual preview.
- [ ] Extract selected page ranges, reorder and delete pages.
- [ ] Automated PDF output-integrity tests.

## P2 Compression and conversion
- [x] JPG/PNG to PDF.
- [ ] Image recompression with quality controls and measured size comparison.
- [ ] PDF compression with measured before/after size reduction.
- [ ] PDF pages to images.
- [ ] Office conversion engine evaluation and implementation.

## P3 Editing and security
- [ ] Annotation and overlay editor.
- [ ] Watermarks and page numbering.
- [ ] Encryption and authorized password operations.
- [ ] True irreversible redaction.

## P4 OCR and AI
- [ ] Hindi and English OCR evaluation.
- [ ] Searchable PDF generation.
- [ ] Optional AI with explicit consent.

## P5-P7
- [ ] Batch workflows, forms, comparison and repair.
- [ ] Privacy/security audit and cross-browser tests.
- [ ] Windows installer, macOS packaging and release.

A feature is complete only after implementation and output tests pass. Do not expose placeholder tools as working features.
