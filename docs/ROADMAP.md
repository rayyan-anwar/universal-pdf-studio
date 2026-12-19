# Development roadmap

A feature is complete only after implementation and output tests pass. Do not expose placeholder tools as working features.

## P0 Foundation
- [x] Separate conventional web workspace and desktop-only circular FileDock.
- [x] Shared file classification and processing package.
- [x] CI for typechecks, processor tests and production frontend builds.
- [ ] Manual WCAG 2.2 AA accessibility audit with screen readers, zoom, contrast and real-device keyboard-only testing.
- [x] Source-level accessibility pass: explicit file-picker labels, named page-order groups, FileDock expanded/pressed states, keyboard activation, visible focus, 44px targets, narrow-screen safeguards and reduced-motion handling.
- [x] Source-level privacy/security review and release documentation baseline; findings recorded in `docs/P0_AUDIT.md`.
- [ ] Independent security review, dependency-advisory triage and real-device network/privacy verification.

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
- [x] Visual drag-and-drop page-order editor with keyboard-accessible Up/Down controls and rendered PDF thumbnails.
- [x] Rendered PDF page thumbnails in web and desktop drag-reorder editors (first 100 pages; local rendering; graceful fallback for remaining pages or rendering errors).
- [x] Automated empty/malformed PDF and larger page-count regression coverage.
- [x] Enforce per-file (100 MB), batch (250 MB) and PDF page-count (500) safety limits; report password-protected PDFs clearly.
- [x] Encrypted-PDF regression fixture and explicit standard-trailer encryption detection before PDF-lib/PDF.js parsing; password workflows remain unsupported.

## P2 Compression and conversion
- [x] JPG/PNG to PDF, plus browser-decodable WebP/GIF/BMP/AVIF/TIFF conversion where supported.
- [x] JPEG recompression with quality control.
- [x] Structural PDF rewrite with measured size guard (not deep image/font compression).
- [x] Native desktop Rust stream rewrite/compression using lopdf; does not downsample embedded images or recompress image pixels.
- [ ] Advanced PDF compression by recompressing embedded page images and fonts.
- [x] PDF pages to PNG image export using PDF.js rendering (browser runtime required).
- [x] TXT, Markdown and CSV to paginated PDF conversion (plain text layout; not native spreadsheet formatting).
- [ ] Word, Excel and PowerPoint conversion engine evaluation and implementation (LibreOffice is a candidate; native runtime size and licensing/deployment need evaluation).

## P3 Editing and security
- [x] Text watermark and page numbering.
- [x] Add a typed signature as page content (not a cryptographic signature).
- [ ] Annotation editor (PDF-native notes, highlights and shapes).
- [x] Fill existing AcroForm text fields (text fields only; other field types remain pending).
- [x] Create and fill AcroForm text fields (new fields are placed on page 1; checkbox/radio/signature widgets and advanced layout remain unsupported).
- [ ] Encryption and authorized password operations.
- [ ] True irreversible redaction with verification.

## P4 OCR
- [x] Image OCR through Tesseract.js (English/Hindi language selection).
- [x] Scanned-PDF OCR to a separate text file (English/Hindi; requires PDF.js rendering and Tesseract language assets).
- [x] Searchable PDF export for English scanned documents: each rendered page is embedded with a low-opacity selectable OCR text layer. It is a raster-page rebuild, not a preservation of original vector/text content; verify recognition quality before relying on it.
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
