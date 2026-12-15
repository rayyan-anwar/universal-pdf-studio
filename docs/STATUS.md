# Implementation status

Milestone: foundation and first local-processing release slice committed to `main`.

- [x] pnpm workspace and shared package
- [x] Conventional web interface (no circular launcher)
- [x] Desktop interface with circular FileDock
- [x] File category detection and compatible operation listing
- [x] Drop files on desktop FileDock categories
- [x] PDF merge
- [x] PDF split into one PDF per page
- [x] Rotate all PDF pages
- [x] JPG/PNG to PDF
- [x] Shared local processing used by web and desktop
- [x] GitHub Actions install, shared-core typecheck, web typecheck, web production build and desktop Vite build
- [ ] PDF preview and selected page reorder/delete
- [ ] PDF compression with measured size reduction
- [ ] OCR and searchable PDF
- [ ] PDF-to-image and Office conversion
- [ ] Annotation/editor, watermark and page numbering
- [ ] Automated output-integrity tests
- [ ] Windows MSI/NSIS installer build and install test
- [ ] Accessibility, security and release audit

Latest GitHub Actions verification completed successfully: run `49451587013`. This verifies dependency installation, TypeScript checks, the Next.js production build and the desktop Vite frontend build. It does not verify a native Tauri installer, PDF output quality across real-world files, OCR, compression or the unimplemented tools.

Implemented operations process files in the local browser/WebView. No remote upload is performed by these operations. Unsupported tools are intentionally not advertised as available.
