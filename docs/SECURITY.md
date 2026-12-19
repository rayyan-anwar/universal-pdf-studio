# Security and privacy baseline

## Data handling
- PDF and image operations in the web workspace execute in the browser. The application does not intentionally upload selected documents to an application server.
- Desktop PDF inspection and structural stream optimization pass selected bytes to local Tauri Rust commands. Most other editing operations still use the shared TypeScript/pdf-lib engine.
- Image OCR uses Tesseract.js. Its worker and language resources may be fetched from a CDN; therefore OCR is not currently guaranteed to work offline and should not be described as fully offline.
- Do not add telemetry, remote document processing, cloud storage or analytics that include document contents without explicit user consent and a documented privacy change.
- Treat filenames, extensions and MIME types as untrusted hints. Validate parser compatibility before processing.
- Keep secrets and API keys out of frontend bundles and source control.

## Parser and resource risks
- PDFs and images are untrusted input. A successful parse is not a security certification and does not make a file safe to open in another application.
- Browser PDF processing is constrained by available device memory. The application currently rejects individual inputs above 100 MB, combined batches above 250 MB, and PDFs above 500 pages before processing. These are guardrails, not a guarantee against memory exhaustion on low-memory devices.
- The processor must surface parser errors and must not silently return a partially processed document.
- Standard PDF trailer `/Encrypt` entries are detected before PDF-lib/PDF.js parsing and rejected with a clear message. Encrypted/password-protected PDFs are not a supported password workflow. Detection is a defensive preflight, not a complete cryptographic parser or guarantee for every malformed/variant file. Do not bypass access controls or claim password removal/decryption support.
- Never execute embedded PDF JavaScript, Office macros, scripts or archive contents.
- ZIP output filenames must be sanitized and collisions handled before writing entries.
- The web and desktop page-order editors provide drag-and-drop plus explicit Up/Down controls. File pickers and FileDock controls expose labels/state and keyboard focus. A manual keyboard/screen-reader/zoom/contrast audit remains outstanding.
- Revoke temporary object URLs after preview/download use and terminate OCR workers after processing.

## Feature-specific limitations
- Metadata cleanup clears user-set Title, Author, Subject and Keywords entries from the PDF Info dictionary only. It does not scrub XMP metadata, attachments, annotations, embedded files, document history or all producer/creator/date fields.
- Structural optimization rewrites the PDF and returns it only when the result is smaller. It is not image/font recompression.
- Image OCR recognizes text from image files. Scanned-PDF OCR renders pages with PDF.js and exports recognized text to TXT. English OCR can also rebuild a searchable PDF with a low-opacity text layer over rasterized pages; this does not preserve original vector/text content and OCR accuracy is not guaranteed. OCR worker and language assets may be fetched from a CDN.
- Redaction is not implemented. A visual overlay is not a safe substitute for irreversible removal of underlying content.
- Typed signatures are plain page text and provide no signer identity, certificate, timestamp, or cryptographic integrity.

## Source-level P0 review (2026-12-17)
- Reviewed the current PDF load paths, PDF.js rendering/OCR paths, Tauri capability declaration, file-picker controls, page-order controls and existing input limits.
- Added a standard-trailer `/Encrypt` preflight to PDF-lib and PDF.js load paths, with regression tests for the clear rejection behavior.
- Tauri capability file currently grants only `core:default`; no filesystem or shell plugin permissions are declared in the reviewed capability file. Recheck this if plugins or commands are added.
- No remote document-processing endpoint or telemetry was found in the reviewed processing flow. OCR worker/language resources may still be fetched remotely as already disclosed above.
- This was a source-level review, not a penetration test, dependency vulnerability scan, network capture, screen-reader audit or independent security assessment.

## Release security checklist
- Review dependency advisories and update dependencies deliberately.
- Test malformed, empty, encrypted and large documents on supported platforms; record unsupported cases.
- Verify local-only processing claims against actual network requests, especially OCR asset loading.
- Review Tauri capabilities, command exposure, CSP and external navigation before shipping.
- Test temporary file/object URL cleanup and failure paths.
- Run accessibility and keyboard navigation checks.
- Do not publish a signed/release-ready claim until signing, clean-machine installation and launch smoke tests pass.
