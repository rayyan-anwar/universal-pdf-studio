# Implementation status

## Implemented
- Conventional web interface; desktop-only circular FileDock with category selection and drag/drop.
- Shared local file type detection.
- PDF merge, split, page extraction, page deletion, rotation, page numbering and text watermark.
- PDF structural rewrite that returns an output only when the rewritten file is smaller. This is not deep PDF image/font compression.
- JPG/PNG to PDF, image JPEG recompression, and local image OCR to text using Tesseract.js.
- Native browser PDF preview.
- GitHub Actions frontend checks and Windows native installer build job.

## Not yet implemented
- OCR of scanned PDF pages and searchable PDF output.
- Advanced PDF compression and image recompression within PDF pages.
- Office document conversion.
- Page drag-reordering UI, annotation editor, true redaction, form editing, compare and repair.
- Accessibility/security audit, signing and release process. PDF merge/split/extract/remove/rotate/number/watermark integrity self-tests have now been added to CI.

## Verification
The earlier foundation CI run `49451587013` passed frontend checks. Expanded implementation run `49452350655` exposed malformed processor source and failed both the core check and Windows bundle build. The processor has since been rewritten to fix the malformed branches. A fresh CI run is required to verify this correction; do not treat the previous failed run as a release pass.
