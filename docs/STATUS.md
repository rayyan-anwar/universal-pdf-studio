# Implementation status

## Verified implemented
- Conventional web interface; circular FileDock is desktop-only.
- Desktop FileDock category selection, file selection and drag/drop.
- Native desktop PDF inspection is implemented in Rust with `lopdf`; the desktop UI invokes the Rust command to validate selected PDFs and report page count and file size. This is not yet the desktop editing engine.
- Shared local file detection for PDF, images, Word, spreadsheets, presentations, text, archives and other files.
- PDF merge, split (including multiple PDFs in one batch), extract selected pages, remove selected pages, reorder pages by a validated full sequence, rotate all or selected pages by custom 90° increments, page numbering, text watermark and standard PDF Info metadata cleanup.
- Structural PDF rewrite/optimization with a before/after size guard. This is not advanced embedded image/font compression.
- JPG/PNG to PDF, plus browser-decoded WebP/GIF/BMP/AVIF/TIFF conversion where the current browser supports decoding; JPEG recompression with quality control; image-to-text OCR using Tesseract.js.
- Browser PDF preview.
- PDF processor tests cover merge, single/batch split, extract, remove, reorder (including invalid-order rejection), all/selected-page rotation including custom positive/negative angles and invalid-angle rejection, metadata cleanup, page numbering, watermark, empty/malformed input rejection and a 64-page split regression.
- Invalid page numbers and duplicate selections are rejected rather than silently ignored; watermark input is capped at 120 characters. Metadata cleanup clears user-set title, author, subject and keywords from the PDF Info dictionary; the PDF library may add its own producer/creator/date fields. It does not remove XMP metadata or embedded file attachments.
- Multi-file outputs are packaged into a ZIP archive in both web and desktop apps, with duplicate filename handling and ZIP integrity tests.
- Rust native command tests reject empty and malformed PDF input; Windows CI runs `cargo test`.
- Web UI includes visible keyboard focus styles, 44px button targets, narrow-screen layout safeguards and reduced-motion handling. This is an initial accessibility improvement, not a completed WCAG audit.
- Image classification and image-to-PDF validation accept common image extensions even when the browser supplies no MIME type, including BMP and AVIF; OCR language input is restricted to English (`eng`) and Hindi (`hin`), and JPEG quality rejects non-finite values.

## Not implemented or not verified
- Scanned-PDF OCR and searchable PDF output. Image OCR currently uses Tesseract.js and may fetch worker/language assets from a CDN.
- Advanced PDF compression (embedded images/fonts), PDF-to-image export and Word/Excel/PowerPoint conversion.
- Visual drag-and-drop page-order editor is implemented in web and desktop, with Up/Down controls for keyboard-accessible reordering; rendered page-content thumbnails, annotations, signatures, form editing, true irreversible redaction, encryption/password operations, comparison and repair remain pending.
- Mixed-category queued batch workflows, complete accessibility audit, formal security review, offline OCR asset packaging, release signing, macOS packaging and clean-machine installer testing.
- Input safeguards now reject files over 100 MB, batches over 250 MB and PDFs over 500 pages before expensive processing. Password-protected PDFs receive a clear unsupported-operation message. These limits reduce, but do not eliminate, browser memory risk. An encrypted-PDF fixture is still pending.
- Windows installer artifact was successfully built and uploaded in CI run #98. A clean Windows machine install/launch smoke test and signed public release remain pending.

## Implementation language
- No Python runtime or Python processing scripts are used by this project.
- Web interface and browser-local processing remain TypeScript because they execute in the browser; native desktop PDF inspection is Rust. The full PDF processing engine is not yet Rust. Future native desktop processing should be added to the Rust backend rather than introducing Python.

## Verification
- GitHub Actions run #116: [successful workflow](https://github.com/rayyan-anwar/universal-pdf-studio/actions/runs/49795449838). Core tests, web production build, desktop frontend build, Rust tests and Windows Tauri packaging all passed. Run #117 is verifying the subsequent keyboard-reordering and image-validation fixes.
- GitHub Actions run #98: [successful workflow](https://github.com/rayyan-anwar/universal-pdf-studio/actions/runs/49549982142). Core tests/typechecks, web production build, desktop frontend build, Rust tests and Windows Tauri packaging all passed.
- Run #98 uploaded Windows artifact ID `16884312165`, size 5,279,611 bytes, SHA-256 `28bc79b20098d422d3d4ceb03cb751724073698e4978bd5820abdd373d88447b`. It expires 2027-03-15.
- Run #98 built commit `5a298546bc761342f8d0dbbfd9a67e09083630ce`. A later documentation-only commit clarified metadata cleanup scope.
- CI build success does not replace a real install/launch test on a clean Windows machine.
- The icon generation step creates platform assets from `apps/desktop/src-tauri/icons/app-icon.svg`.

A build is not a release until installer packaging, artifact upload, and a real install/launch smoke test all succeed.
