# Development roadmap

A feature is complete only after implementation and output tests pass. Do not expose placeholder tools as working features.

## P0 Foundation
- [x] Separate conventional web workspace and desktop-only circular FileDock.
- [x] Shared file classification and processing package.
- [x] CI for typechecks, processor tests and production frontend builds.
- [ ] Full accessibility, responsive-device and keyboard-navigation audit.
- [x] Initial keyboard focus, touch-target, narrow-screen, reduced-motion and keyboard page-reordering controls.
- [ ] Privacy/security review and release documentation (security baseline documented; formal review remains open).

## P1 Core PDF
- [x] PDF merge.
- [x] PDF split into one file per page.
- [x] Rotate all pages and selected pages by a validated custom quarter-turn angle (-270° to 270°).
- [x] Clear user-set PDF Info fields (title, author, subject and keywords).
- [x] Extract selected pages and remove selected pages.
- [x] Page numbering and text watermark.
- [x] Browser PDF preview.
- [x] Reorder pages by entering a complete page-number sequence (validated and tested).
- [x] Batch split multiple PDFs into individual page files with ZIP packaging.
- [x] Visual drag-and-drop page-order editor with keyboard-accessible Up/Down controls (page tiles; PDF content thumbnails remain pending).
- [x] Rendered PDF page thumbnails in web and desktop drag-reorder editors (first 100 pages; local rendering; graceful fallback for remaining pages or rendering errors).
- [x] Automated empty/malformed PDF and larger page-count regression coverage.
- [x] Enforce per-file (100 MB), batch (250 MB) and PDF page-count (500) safety limits; report password-protected PDFs clearly.
- [ ] Encrypted-PDF regression fixture and explicit encrypted-file handling.

## P2 Compression and conversion
- [x] JPG/PNG to PDF, plus browser-decodable WebP/GIF/BMP/AVIF/TIFF conversion where supported.
- [x] JPEG recompression with quality control.
- [x] Structural PDF rewrite with measured size guard (not deep image/font compression).
- [ ] Advanced PDF compression by recompressing embedded page images and fonts.
- [x] PDF pages to PNG image export using PDF.js rendering (browser runtime required).
- [ ] Office document conversion engine evaluation and implementation (LibreOffice is a candidate; native runtime size and licensing/deployment need evaluation).

## P3 Editing and security
- [x] Text watermark and page numbering.
- [x] Add a typed signature as page content (not a cryptographic signature).
- [ ] Annotation editor (PDF-native notes, highlights and shapes).
- [x] Fill existing AcroForm text fields (text fields only; other field types remain pending).
- [ ] Form field creation and editing beyond existing text fields.
- [ ] Encryption and authorized password operations.
- [ ] True irreversible redaction with verification.

## P4 OCR
- [x] Image OCR through Tesseract.js (English/Hindi language selection).
- [x] Scanned-PDF OCR to a separate text file (English/Hindi; requires PDF.js rendering and Tesseract language assets).
- [ ] Searchable PDF output with a verified text layer.
- [ ] Offline language/worker asset packaging and OCR progress/cancellation.

## P5-P7
- [x] Package multi-file processing results into a ZIP archive in both web and desktop apps, with duplicate-filename handling and archive integrity tests.
- [ ] Batch workflows for mixed file types and queued processing.
- [x] Compare PDF file size, page count, title and author in a text report (does not compare page contents).
- [ ] PDF repair and visual/content comparison tools.
- [ ] Cross-browser and cross-platform validation.
- [x] Open-source reuse audit and direct-dependency notice register.
- [ ] qpdf native-backend proof of concept (Apache-2.0; not yet bundled or wired into the app).
- [ ] Signed Windows installer, macOS packaging and release.
- [ ] End-user installer testing and accessibility/security audit.
